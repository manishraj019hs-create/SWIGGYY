"use client";

const MARQUEE_ITEMS = [
  "9 PM CAMPUS DROP",
  "MAIN GATE PICKUP",
  "SAVE TOGETHER",
  "650M FROM HOSTEL",
  "INDIVIDUAL PAYMENTS",
  "WALKSYNC ENABLED",
  "SMARTER CAMPUS DELIVERY",
];

export function CampusMarquee() {
  return (
    <section
      aria-label="CampusDrop highlights"
      className="cd-marquee-wrap relative w-full overflow-hidden border-y-2 border-[#231937] bg-[#FFCD40] py-3 text-[#231937]"
    >
      <div className="cd-marquee-track">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex shrink-0 items-center">
            {MARQUEE_ITEMS.map((text, idx) => (
              <div
                key={`${dup}-${idx}`}
                className="flex items-center gap-5 px-4"
              >
                <span className="font-poster text-xl tracking-wide sm:text-2xl">
                  {text}
                </span>
                <span
                  aria-hidden="true"
                  className="text-lg font-bold text-[#FF5937]"
                >
                  ✦
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
