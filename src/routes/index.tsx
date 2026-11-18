import { createFileRoute } from "@tanstack/react-router";

import { DailySimulation } from "@/components/dashboard/DailySimulation";
import { BrandWordmark, DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { EnergyFlow } from "@/components/dashboard/EnergyFlow";
import { InputPanel } from "@/components/dashboard/InputPanel";
import { ResultsPanel } from "@/components/dashboard/ResultsPanel";
import { MonthSummary, SessionHistory } from "@/components/dashboard/SessionHistory";
import { TariffPanel } from "@/components/dashboard/TariffPanel";
import { VehiclePanel } from "@/components/dashboard/VehiclePanel";
import { useOptimizer } from "@/hooks/use-optimizer";
import { useSessionLog } from "@/hooks/use-session-log";

const TITLE = "VoltReal — Smart EV & Home Energy";
const DESCRIPTION =
  "Charge smarter. Save energy. Stay in control. Decide when to charge your EV using solar production, spot prices, taxes and day/night distribution fees.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "author", content: "Israel Garcia" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const opt = useOptimizer();
  const log = useSessionLog();

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1440px] flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <DashboardHeader opt={opt} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 [&>*]:min-w-0">
        <div className="lg:col-span-8">
          <VehiclePanel opt={opt} />
        </div>
        <div className="lg:col-span-4">
          <InputPanel opt={opt} />
        </div>

        <div className="lg:col-span-7">
          <ResultsPanel opt={opt} />
        </div>
        <div className="lg:col-span-5">
          <EnergyFlow opt={opt} />
        </div>

        <div className="lg:col-span-8">
          <DailySimulation opt={opt} />
        </div>
        <div className="lg:col-span-4">
          <TariffPanel opt={opt} />
        </div>

        <div className="lg:col-span-8">
          <SessionHistory log={log} />
        </div>
        <div className="lg:col-span-4">
          <MonthSummary log={log} />
        </div>
      </div>

      <footer className="mt-2 bg-slate-950/90 flex flex-col items-center gap-2 border-t border-border pt-5 pb-2 text-center text-xs text-muted-foreground">
        <p className="text-sm">
          <BrandWordmark className="text-sm" />
          <span className="ml-2 text-foreground">
            Charge smarter. Save energy. Stay in control.
          </span>
        </p>
        <p>
          Decision-support simulator · not a charger controller · all data stays in your browser
        </p>
        <p>
          Developed by{" "}
          <a
            href="https://www.israelgarciareal.dev/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline-offset-4 hover:underline"
          >
            Israel Garcia
          </a>
        </p>
      </footer>
    </main>
  );
}
