"use client";

import { Star, Clock, MapPin } from "lucide-react";
import { OperationsShell } from "@/components/operations/OperationsShell";
import { useCampusStore } from "@/store/useCampusStore";

export default function OperationsRestaurantsPage() {
  const { restaurants, orders } = useCampusStore();

  return (
    <OperationsShell>
      <div className="space-y-6">
        <div>
          <span className="inline-block rounded-full bg-[#BDEB87] px-3 py-1 text-xs font-extrabold text-[#231937]">
            Simulated Swiggy MCP Kitchen Partners
          </span>
          <h1 className="mt-2 font-poster text-3xl text-[#231937]">
            RESTAURANT PERFORMANCE
          </h1>
          <p className="text-xs text-[#20172E]/70">
            Deoghar partner kitchens supplying pooled BIT Mesra campus drops.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {restaurants.map((rest) => {
            const restOrders = orders.filter(
              (o) => o.primaryRestaurantId === rest.id
            );
            const gmv = restOrders.reduce((s, o) => s + o.itemsTotal, 0);

            return (
              <div key={rest.id} className="cd-card rounded-[26px] p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-support text-base font-extrabold text-[#231937]">
                      {rest.name}
                    </h2>
                    <p className="text-xs text-[#20172E]/65">{rest.cuisine}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FFCD40] px-2.5 py-0.5 font-numeric text-xs font-extrabold text-[#231937]">
                    <Star className="h-3 w-3 fill-[#231937]" />
                    {rest.rating}
                  </span>
                </div>

                <div className="flex flex-wrap gap-3 text-xs text-[#20172E]/75">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#FF5937]" />
                    {rest.distanceKm} km to gate
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-[#231937]" />
                    {rest.prepTimeMins}m prep
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#FFF5DE]/70 p-3 text-xs">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-[#20172E]/55">
                      Batch Orders
                    </span>
                    <p className="font-numeric text-lg font-extrabold text-[#231937]">
                      {restOrders.length}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-[#20172E]/55">
                      Pooled Food GMV
                    </span>
                    <p className="font-numeric text-lg font-extrabold text-[#FF5937]">
                      ₹{gmv}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#20172E]/60">
                  <span className="font-numeric">{rest.swiggyPartnerId}</span>
                  <span className="font-bold text-emerald-700">
                    {rest.isOpen ? "Accepting Batch" : "Closed"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </OperationsShell>
  );
}
