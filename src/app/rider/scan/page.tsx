"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Camera,
  CheckCircle2,
  QrCode,
  ScanLine,
  ShieldAlert,
  CameraOff,
} from "lucide-react";
import { RiderShell } from "@/components/rider/RiderShell";
import { useCampusStore } from "@/store/useCampusStore";

export default function RiderScanPage() {
  const { batches, verifyRiderCollection, isMutating } = useCampusStore();
  const [manualCode, setManualCode] = useState("CD-PASS-7420");
  const [lastOutcome, setLastOutcome] = useState<{
    ok: boolean;
    result: string;
    message: string;
  } | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const activeBatch =
    batches.find((b) => b.status !== "COMPLETED") ?? batches[0] ?? null;

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  async function startCameraScanner() {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
    } catch {
      setCameraError(
        "Camera permission denied or unavailable on this device. Use manual code or Simulated Scan below."
      );
      setCameraActive(false);
    }
  }

  function stopCameraScanner() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  }

  async function handleVerify(
    code: string,
    method: "QR_SCAN" | "MANUAL_CODE" | "SIMULATED_SCAN"
  ) {
    const res = await verifyRiderCollection({
      tokenOrCode: code,
      batchId: activeBatch?.id,
      method,
      verifiedBy: activeBatch?.rider?.name ?? "Vikram Kumar",
    });
    setLastOutcome(res);
  }

  return (
    <RiderShell>
      <div className="space-y-6">
        <div>
          <span className="inline-block rounded-full bg-[#BDEB87] px-3 py-1 text-xs font-extrabold text-[#231937]">
            Atomic Single-Use Gate Verification
          </span>
          <h1 className="mt-2 font-poster text-3xl text-[#231937]">
            QR COLLECTION VERIFIER
          </h1>
          <p className="text-xs text-[#20172E]/70">
            Verifies pass token or order code against{" "}
            <strong className="text-[#231937]">
              {activeBatch?.batchCode ?? "active batch"}
            </strong>{" "}
            on the server.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Camera + Manual Code Entry */}
          <div className="cd-card rounded-[28px] p-5 sm:p-6 lg:col-span-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-support text-base font-extrabold text-[#231937]">
                1. Camera Scanner
              </h2>
              {cameraActive ? (
                <button
                  type="button"
                  onClick={stopCameraScanner}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#231937] px-4 py-1.5 text-xs font-bold text-white cursor-pointer"
                >
                  <CameraOff className="h-3.5 w-3.5" />
                  Stop Camera
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startCameraScanner}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#FF5937] px-4 py-1.5 text-xs font-bold text-white cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5" />
                  Enable Camera
                </button>
              )}
            </div>

            {cameraActive ? (
              <div className="relative overflow-hidden rounded-2xl bg-[#231937]">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="h-52 w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-6 rounded-2xl border-2 border-dashed border-[#FFCD40]" />
              </div>
            ) : (
              <div className="flex h-36 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#231937]/15 bg-[#FFF5DE]/60 p-4 text-center text-xs text-[#20172E]/65">
                <QrCode className="mb-2 h-8 w-8 text-[#231937]/40" />
                {cameraError ??
                  "Tap Enable Camera to scan a student QR pass, or enter the code below."}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleVerify(manualCode, "MANUAL_CODE");
              }}
              className="space-y-3 border-t border-[#231937]/10 pt-4"
            >
              <label className="block text-xs font-bold text-[#231937]">
                2. Manual Order / Buddy Pass Code Entry
                <input
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="CD-PASS-7420 or CD-7420"
                  className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#231937]/15 bg-[#FFF5DE]/60 px-3.5 py-2 font-numeric text-sm font-bold text-[#231937]"
                />
              </label>

              <button
                type="submit"
                disabled={isMutating}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#231937] px-5 py-3 text-sm font-bold text-[#FFCD40] cursor-pointer"
              >
                <ScanLine className="h-4 w-4" />
                Verify &amp; Mark Collected
              </button>
            </form>
          </div>

          {/* Right: Simulated Judge Scans + Verification Result */}
          <div className="space-y-5 lg:col-span-6">
            {lastOutcome && (
              <motion.div
                key={lastOutcome.message + lastOutcome.result}
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className={`rounded-[26px] border-2 p-5 shadow-lg ${
                  lastOutcome.ok
                    ? "border-[#231937] bg-[#BDEB87] text-[#231937]"
                    : "border-[#FF5937] bg-white text-[#231937]"
                }`}
              >
                <div className="flex items-start gap-3">
                  {lastOutcome.ok ? (
                    <CheckCircle2 className="h-7 w-7 shrink-0 text-[#231937]" />
                  ) : (
                    <ShieldAlert className="h-7 w-7 shrink-0 text-[#FF5937]" />
                  )}
                  <div>
                    <span className="font-numeric text-[11px] font-extrabold uppercase">
                      Result: {lastOutcome.result}
                    </span>
                    <p className="font-support text-sm font-extrabold">
                      {lastOutcome.message}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            <div className="cd-card rounded-[28px] p-5 sm:p-6 space-y-4">
              <h2 className="font-support text-base font-extrabold text-[#231937]">
                3. Simulated Gate Scans (Judge Demo)
              </h2>
              <p className="text-xs text-[#20172E]/70">
                One-click scan simulation for assigned batch orders and error states.
              </p>

              <div className="space-y-2">
                {(activeBatch?.orders ?? []).map((entry) => {
                  const ord = entry.order;
                  const token = ord.buddyPass?.token ?? ord.orderCode;
                  return (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-2 rounded-2xl bg-[#FFF5DE]/70 p-3"
                    >
                      <div className="text-xs">
                        <span className="font-numeric font-extrabold text-[#231937]">
                          {token}
                        </span>
                        <span className="ml-2 text-[#20172E]/65">
                          ({ord.orderCode} • {ord.status})
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() => handleVerify(token, "SIMULATED_SCAN")}
                        className="min-h-[38px] rounded-full bg-[#FF5937] px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
                      >
                        Simulate Scan
                      </button>
                    </div>
                  );
                })}

                <div className="pt-2 border-t border-[#231937]/10">
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => handleVerify("CD-INVALID-999", "SIMULATED_SCAN")}
                    className="min-h-[40px] w-full rounded-full border border-[#FF5937]/40 px-4 py-2 text-xs font-bold text-[#FF5937] hover:bg-[#FFF5DE] cursor-pointer"
                  >
                    Test Invalid Pass Error
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </RiderShell>
  );
}
