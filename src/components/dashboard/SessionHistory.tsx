import { Download, FileUp, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { monthStats, monthsWithData, parseImport, toCSV, toJSON, type SessionEntry } from "@/lib/session-log";
import { fmtDuration, fmtEuro, fmtMonth } from "@/lib/format";
import type { SessionLog } from "@/hooks/use-session-log";

import { DataTag, HudPanel } from "./HudPanel";
import { SessionDialog } from "./SessionDialog";

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function fmtDate(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}

export function SessionHistory({ log }: { log: SessionLog }) {
  const [dialog, setDialog] = useState<{ open: boolean; entry: SessionEntry | null }>({
    open: false,
    entry: null,
  });
  const [toDelete, setToDelete] = useState<SessionEntry | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const stamp = () => new Date().toISOString().slice(0, 10);

  const onImport = async (file: File) => {
    const { entries, errors } = parseImport(await file.text());
    if (entries.length > 0) {
      log.addMany(entries);
      toast.success(`Imported ${entries.length} session${entries.length === 1 ? "" : "s"}`);
    }
    if (errors.length > 0) {
      toast.error(entries.length > 0 ? `${errors.length} row(s) skipped` : "Nothing imported", {
        description: errors.slice(0, 3).join(" "),
      });
    }
  };

  return (
    <HudPanel
      kicker={
        <>
          Log <DataTag kind="recorded" />
        </>
      }
      title="Charging sessions"
      className="h-full"
      action={
        <div className="flex flex-wrap gap-2">
          <Button variant="cockpit" size="sm" onClick={() => setDialog({ open: true, entry: null })}>
            <Plus />
            Add
          </Button>
          <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
            <FileUp />
            Import
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" disabled={log.entries.length === 0}>
                <Download />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onSelect={() => download(`voltreal-sessions-${stamp()}.csv`, toCSV(log.entries), "text/csv")}
              >
                Download CSV
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() =>
                  download(`voltreal-sessions-${stamp()}.json`, toJSON(log.entries), "application/json")
                }
              >
                Download JSON
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.json,text/csv,application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void onImport(f);
              e.target.value = "";
            }}
          />
        </div>
      }
    >
      {log.entries.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-md border border-dashed border-border px-4 py-10 text-center">
          <p className="font-medium text-foreground">No charging sessions recorded yet</p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Add a session by hand or import a CSV/JSON file. Simulated results are never saved here.
          </p>
        </div>
      ) : (
        <div className="-mx-5 overflow-x-auto sm:-mx-6">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                {["Date", "Duration", "Energy", "Solar", "Cost", ""].map((h, i) => (
                  <th
                    key={h || "actions"}
                    className={`hud-label px-3 pb-3 font-semibold first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6 ${i >= 2 ? "text-right" : ""}`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {log.entries.map((s) => (
                <tr key={s.id} className="border-b border-border/60 last:border-0 hover:bg-muted/40">
                  <td className="readout px-3 py-2.5 pl-5 text-foreground sm:pl-6">{fmtDate(s.date)}</td>
                  <td className="readout px-3 py-2.5 text-muted-foreground">{fmtDuration(s.durationMin / 60)}</td>
                  <td className="readout px-3 py-2.5 text-right text-foreground">{s.kWh.toFixed(1)} kWh</td>
                  <td className="readout px-3 py-2.5 text-right text-solar">
                    {s.solarKWh.toFixed(1)} kWh
                    <span className="ml-1 text-xs text-muted-foreground">
                      ({Math.round((s.solarKWh / s.kWh) * 100)}%)
                    </span>
                  </td>
                  <td className="readout px-3 py-2.5 text-right text-foreground">{fmtEuro(s.cost)}</td>
                  <td className="px-3 py-1.5 pr-5 text-right sm:pr-6">
                    <div className="inline-flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        aria-label={`Edit session on ${fmtDate(s.date)}`}
                        onClick={() => setDialog({ open: true, entry: s })}
                      >
                        <Pencil />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 hover:text-destructive"
                        aria-label={`Delete session on ${fmtDate(s.date)}`}
                        onClick={() => setToDelete(s)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <SessionDialog
        open={dialog.open}
        onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
        initial={dialog.entry}
        onSave={(d) => (dialog.entry ? log.edit(dialog.entry.id, d) : log.add(d))}
      />

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this session?</AlertDialogTitle>
            <AlertDialogDescription>
              {toDelete && `${fmtDate(toDelete.date)} · ${toDelete.kWh.toFixed(1)} kWh · ${fmtEuro(toDelete.cost)}. `}
              This can't be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (toDelete) log.remove(toDelete.id);
                setToDelete(null);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </HudPanel>
  );
}

export function MonthSummary({ log }: { log: SessionLog }) {
  const months = monthsWithData(log.entries);
  const [month, setMonth] = useState<string | undefined>(months[0]);
  useEffect(() => {
    if (!month || !months.includes(month)) setMonth(months[0]);
  }, [months, month]);

  const s = month ? monthStats(log.entries, month) : null;

  return (
    <HudPanel
      kicker="Monthly overview"
      title={month ? fmtMonth(month) : "Your month"}
      className="h-full"
      action={
        months.length > 1 && month ? (
          <Select value={month} onValueChange={setMonth}>
            <SelectTrigger className="h-8 w-[120px] text-xs" aria-label="Choose month">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {months.map((m) => (
                <SelectItem key={m} value={m}>
                  {fmtMonth(m)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : undefined
      }
    >
      {!s ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-md border border-dashed border-border px-4 py-10 text-center">
          <p className="font-medium text-foreground">No charging sessions recorded yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Monthly totals appear here once you record a session.
          </p>
        </div>
      ) : (
        <>
          <div>
            <p className="hud-label flex items-center gap-2">
              Charging cost <DataTag kind="recorded" />
            </p>
            <p className="readout text-4xl text-foreground">{fmtEuro(s.cost)}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              <span className="readout text-foreground">{fmtEuro(s.avgPerKWh, 3)}</span> average per kWh ·{" "}
              {s.sessions} session{s.sessions === 1 ? "" : "s"}
            </p>
          </div>

          <div className="mt-6">
            <div className="mb-2 flex justify-between text-xs">
              <span className="hud-label">Solar share</span>
              <span className="readout text-solar">{Math.round(s.solarPct)}%</span>
            </div>
            <div className="flex h-2 overflow-hidden rounded-full bg-muted">
              <span className="bg-solar" style={{ width: `${s.solarPct}%` }} />
              <span className="bg-grid/70" style={{ width: `${100 - s.solarPct}%` }} />
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-md border border-border bg-muted/40 px-3 py-2.5">
              <dt className="hud-label">Energy</dt>
              <dd className="readout mt-1 text-foreground">{s.kWh.toFixed(1)} kWh</dd>
              <dd className="readout text-xs text-muted-foreground">{s.solarKWh.toFixed(1)} kWh solar</dd>
            </div>
            <div className="rounded-md border border-brand/30 bg-brand/5 px-3 py-2.5">
              <dt className="hud-label flex items-center gap-1.5">
                Solar saved <DataTag kind="estimate" />
              </dt>
              <dd className="readout mt-1 text-brand">
                {s.estSolarSavings === null ? "—" : fmtEuro(s.estSolarSavings)}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-muted-foreground">
            Solar saved = your solar kWh × the average price you paid per grid kWh this month.
          </p>
        </>
      )}
    </HudPanel>
  );
}
