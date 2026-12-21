import crypto from "node:crypto";
import { cookies } from "next/headers";

const SESSION_COOKIE = "cd_swiggy_mcp_session";
const PKCE_COOKIE = "cd_swiggy_mcp_pkce";
const CLIENT_COOKIE = "cd_swiggy_mcp_client";

const DEFAULT_ISSUER =
  process.env.SWIGGY_MCP_OAUTH_ISSUER ?? "https://mcp.swiggy.com/auth";
const DEFAULT_REDIRECT_URI =
  process.env.SWIGGY_MCP_REDIRECT_URI ??
  "http://localhost:3000/api/mcp/auth/callback";

function isSecureCookieContext(redirectUri?: string): boolean {
  const uri = redirectUri || process.env.SWIGGY_MCP_REDIRECT_URI || "";
  return uri.startsWith("https://");
}

export interface SwiggyOAuthSession {
  accessToken: string;
  refreshToken?: string;
  expiresAt: number; // epoch ms
  scope?: string;
  selectedAddressId?: string;
  selectedAddressLabel?: string;
}

interface PkceTransientState {
  state: string;
  codeVerifier: string;
  clientId: string;
  redirectUri: string;
  createdAt: number;
}

interface OAuthMetadata {
  authorization_endpoint: string;
  token_endpoint: string;
  registration_endpoint?: string;
}

// Ephemeral local fallback key if SWIGGY_MCP_TOKEN_SECRET is unset
const ephemeralSecret = crypto.randomBytes(32).toString("hex");

function getEncryptionKey(): Buffer {
  const secret = process.env.SWIGGY_MCP_TOKEN_SECRET || ephemeralSecret;
  return crypto.createHash("sha256").update(secret).digest();
}

function encryptJson(payload: unknown): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const raw = Buffer.from(JSON.stringify(payload), "utf8");
  const encrypted = Buffer.concat([cipher.update(raw), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString("base64url");
}

function decryptJson<T>(token: string | undefined): T | null {
  if (!token) return null;
  try {
    const buf = Buffer.from(token, "base64url");
    if (buf.length < 28) return null;
    const iv = buf.subarray(0, 12);
    const tag = buf.subarray(12, 28);
    const encrypted = buf.subarray(28);
    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      getEncryptionKey(),
      iv
    );
    decipher.setAuthTag(tag);
    const plain = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]).toString("utf8");
    return JSON.parse(plain) as T;
  } catch {
    return null;
  }
}

export async function fetchSwiggyOAuthMetadata(): Promise<OAuthMetadata> {
  const res = await fetch(
    "https://mcp.swiggy.com/.well-known/oauth-authorization-server",
    { signal: AbortSignal.timeout(8000), cache: "no-store" }
  );
  if (!res.ok) {
    return {
      authorization_endpoint: `${DEFAULT_ISSUER}/authorize`,
      token_endpoint: `${DEFAULT_ISSUER}/token`,
      registration_endpoint: `${DEFAULT_ISSUER}/register`,
    };
  }
  return (await res.json()) as OAuthMetadata;
}

async function getOrRegisterClientId(
  registrationEndpoint: string,
  redirectUri: string
): Promise<string> {
  const cookieStore = await cookies();
  const cached = decryptJson<{ clientId: string; redirectUri: string }>(
    cookieStore.get(CLIENT_COOKIE)?.value
  );
  if (cached && cached.redirectUri === redirectUri && cached.clientId) {
    return cached.clientId;
  }

  const res = await fetch(registrationEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_name: "CampusDrop Local Student Companion",
      redirect_uris: [redirectUri],
      grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"],
      token_endpoint_auth_method: "none",
      scope: "mcp:tools mcp:resources",
    }),
    signal: AbortSignal.timeout(10000),
  });

  if (!res.ok) {
    throw new Error(`Dynamic client registration failed (${res.status})`);
  }

  const data = (await res.json()) as { client_id?: string };
  if (!data.client_id) {
    throw new Error("Dynamic client registration did not return client_id");
  }

  cookieStore.set(
    CLIENT_COOKIE,
    encryptJson({ clientId: data.client_id, redirectUri }),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: isSecureCookieContext(redirectUri),
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    }
  );

  return data.client_id;
}

export async function beginSwiggyOAuthFlow(origin?: string) {
  const redirectUri =
    process.env.SWIGGY_MCP_REDIRECT_URI ||
    (origin ? `${origin}/api/mcp/auth/callback` : DEFAULT_REDIRECT_URI);

  const meta = await fetchSwiggyOAuthMetadata();
  const regEndpoint =
    meta.registration_endpoint ?? `${DEFAULT_ISSUER}/register`;
  const clientId = await getOrRegisterClientId(regEndpoint, redirectUri);

  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");
  const state = crypto.randomBytes(24).toString("base64url");

  const cookieStore = await cookies();
  cookieStore.set(
    PKCE_COOKIE,
    encryptJson({
      state,
      codeVerifier,
      clientId,
      redirectUri,
      createdAt: Date.now(),
    } satisfies PkceTransientState),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: isSecureCookieContext(redirectUri),
      path: "/",
      maxAge: 600,
    }
  );

  const authUrl = new URL(meta.authorization_endpoint);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("code_challenge", codeChallenge);
  authUrl.searchParams.set("code_challenge_method", "S256");
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("scope", "mcp:tools mcp:resources");

  return authUrl.toString();
}

export async function completeSwiggyOAuthCallback(code: string, state: string) {
  const cookieStore = await cookies();
  const pkce = decryptJson<PkceTransientState>(
    cookieStore.get(PKCE_COOKIE)?.value
  );

  cookieStore.delete(PKCE_COOKIE);

  if (!pkce || pkce.state !== state) {
    throw new Error("Invalid or expired OAuth PKCE state.");
  }

  const meta = await fetchSwiggyOAuthMetadata();
  const tokenRes = await fetch(meta.token_endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      grant_type: "authorization_code",
      code,
      code_verifier: pkce.codeVerifier,
      redirect_uri: pkce.redirectUri,
      client_id: pkce.clientId,
    }),
    signal: AbortSignal.timeout(10000),
  });

  if (!tokenRes.ok) {
    throw new Error(`Swiggy OAuth token exchange failed (${tokenRes.status})`);
  }

  const tokenData = (await tokenRes.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    scope?: string;
  };

  if (!tokenData.access_token) {
    throw new Error("OAuth response missing access_token.");
  }

  const session: SwiggyOAuthSession = {
    accessToken: tokenData.access_token,
    refreshToken: tokenData.refresh_token,
    expiresAt: Date.now() + (tokenData.expires_in ?? 432000) * 1000,
    scope: tokenData.scope,
  };

  cookieStore.set(SESSION_COOKIE, encryptJson(session), {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureCookieContext(pkce.redirectUri),
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return { authenticated: true };
}

export async function getSwiggyOAuthSession(): Promise<SwiggyOAuthSession | null> {
  const cookieStore = await cookies();
  return decryptJson<SwiggyOAuthSession>(
    cookieStore.get(SESSION_COOKIE)?.value
  );
}

export async function updateSwiggySelectedAddress(
  addressId: string,
  addressLabel?: string
) {
  const cookieStore = await cookies();
  const current = await getSwiggyOAuthSession();
  if (!current) return false;
  cookieStore.set(
    SESSION_COOKIE,
    encryptJson({
      ...current,
      selectedAddressId: addressId,
      selectedAddressLabel: addressLabel,
    } satisfies SwiggyOAuthSession),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: isSecureCookieContext(),
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    }
  );
  return true;
}

export async function refreshSwiggyOAuthSession(): Promise<SwiggyOAuthSession | null> {
  const cookieStore = await cookies();
  const current = await getSwiggyOAuthSession();
  if (!current?.refreshToken) return null;

  const meta = await fetchSwiggyOAuthMetadata();
  const res = await fetch(meta.token_endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      grant_type: "refresh_token",
      refresh_token: current.refreshToken,
    }),
    signal: AbortSignal.timeout(10000),
  });

  if (!res.ok) {
    cookieStore.delete(SESSION_COOKIE);
    return null;
  }

  const data = (await res.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    scope?: string;
  };

  if (!data.access_token) {
    cookieStore.delete(SESSION_COOKIE);
    return null;
  }

  const updated: SwiggyOAuthSession = {
    ...current,
    accessToken: data.access_token,
    refreshToken: data.refresh_token ?? current.refreshToken,
    expiresAt: Date.now() + (data.expires_in ?? 2592000) * 1000,
    scope: data.scope ?? current.scope,
  };

  cookieStore.set(SESSION_COOKIE, encryptJson(updated), {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureCookieContext(),
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return updated;
}

export async function getValidSwiggyAccessToken(): Promise<string | null> {
  const session = await getSwiggyOAuthSession();
  if (!session) return null;

  // Proactively refresh if <= 60s remain
  if (session.expiresAt - Date.now() <= 60_000) {
    const refreshed = await refreshSwiggyOAuthSession();
    return refreshed?.accessToken ?? null;
  }
  return session.accessToken;
}

export async function clearSwiggyOAuthSession() {
  const cookieStore = await cookies();
  const session = await getSwiggyOAuthSession();
  if (session?.accessToken) {
    try {
      await fetch(`${DEFAULT_ISSUER}/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${session.accessToken}` },
        signal: AbortSignal.timeout(5000),
      });
    } catch {
      // best-effort logout
    }
  }
  cookieStore.delete(SESSION_COOKIE);
  cookieStore.delete(PKCE_COOKIE);
}
