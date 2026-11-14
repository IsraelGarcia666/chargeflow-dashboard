import { createFileRoute } from "@tanstack/react-router";

import { ChargeControls } from "@/components/dashboard/ChargeControls";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { EnergyFlow } from "@/components/dashboard/EnergyFlow";
import { MonthSummary, SessionHistory } from "@/components/dashboard/SessionHistory";
import { TariffSchedule } from "@/components/dashboard/TariffSchedule";
import { VehiclePanel } from "@/components/dashboard/VehiclePanel";
import { useChargingSim } from "@/hooks/use-charging-sim";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Voltarc — EV Charging & Home Energy Dashboard" },
      {
        name: "description",
        content:
          "Monitor your EV charging, solar production, home energy flow and off-peak charging costs in one cockpit-style dashboard.",
      },
      { property: "og:title", content: "Voltarc — EV Charging & Home Energy Dashboard" },
      {
        property: "og:description",
        content: "Live energy flow, smart charging schedules and charging costs for your EV.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const sim = useChargingSim();

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1440px] flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <DashboardHeader sim={sim} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 [&>*]:min-w-0">
        <div className="lg:col-span-8">
          <VehiclePanel sim={sim} />
        </div>
        <div className="lg:col-span-4">
          <ChargeControls sim={sim} />
        </div>

        <div className="lg:col-span-5">
          <EnergyFlow sim={sim} />
        </div>
        <div className="lg:col-span-7">
          <TariffSchedule sim={sim} />
        </div>

        <div className="lg:col-span-8">
          <SessionHistory />
        </div>
        <div className="lg:col-span-4">
          <MonthSummary />
        </div>
      </div>

      <footer className="hud-label pb-2 text-center">
        Simulated data · 1 second = 3 minutes
      </footer>
    </main>
  );
}
