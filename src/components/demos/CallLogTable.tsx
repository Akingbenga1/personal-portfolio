"use client";

import { useCallback, useEffect, useState } from "react";

export type CallLogRow = {
  id: string;
  retell_call_id: string | null;
  status: string | null;
  caller_name: string | null;
  caller_phone: string | null;
  address_city: string | null;
  address_zip: string | null;
  loss_type: string | null;
  notes: string | null;
  transcript_summary: string | null;
  started_at: string | null;
  ended_at: string | null;
  created_at: string | null;
};

function statusStyles(status: string | null): string {
  switch ((status ?? "").toLowerCase()) {
    case "completed":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:ring-emerald-500/40";
    case "in_progress":
      return "bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-500/20 dark:text-sky-300 dark:ring-sky-500/40";
    case "failed":
    case "error":
      return "bg-red-50 text-red-700 ring-red-200 dark:bg-red-500/20 dark:text-red-300 dark:ring-red-500/40";
    default:
      return "bg-zinc-100 text-zinc-600 ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-600";
  }
}

function formatDate(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

type CallLogTableProps = {
  refreshKey?: number;
};

export default function CallLogTable({ refreshKey = 0 }: CallLogTableProps) {
  const [rows, setRows] = useState<CallLogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRows = useCallback(async (options?: { silent?: boolean }) => {
    const silent = options?.silent ?? false;
    if (!silent) {
      setLoading(true);
    }
    setError(null);

    try {
      const response = await fetch("/api/supabase/call-log");
      const data = (await response.json()) as {
        rows?: CallLogRow[];
        error?: string;
      };

      if (!response.ok) {
        setError(data.error ?? "Could not load call_log table.");
        setRows([]);
        return;
      }

      setRows(Array.isArray(data.rows) ? data.rows : []);
    } catch {
      setError("Network error while loading call_log table.");
      setRows([]);
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadRows();
  }, [loadRows, refreshKey]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      void loadRows({ silent: true });
    }, 15_000);

    return () => clearInterval(intervalId);
  }, [loadRows]);

  return (
    <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-gradient-to-br from-white via-white to-violet-50/40 shadow-sm dark:border-zinc-800 dark:from-zinc-900 dark:via-zinc-900 dark:to-violet-950/30">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 px-5 py-4 dark:border-zinc-800">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400">
            Live data
          </p>
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            Supabase Table
          </h3>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            call_log
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadRows()}
          disabled={loading}
          className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      <div className="overflow-x-auto">
        {loading && rows.length === 0 ? (
          <div className="flex items-center gap-3 px-5 py-10 text-sm text-zinc-500">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-violet-200 border-t-violet-600" />
            Loading rows from Supabase…
          </div>
        ) : error ? (
          <div className="px-5 py-8 text-sm text-red-600">{error}</div>
        ) : rows.length === 0 ? (
          <div className="px-5 py-8 text-sm text-zinc-500">No rows found.</div>
        ) : (
          <table className="min-w-full border-collapse text-left text-sm">
            <thead>
              <tr className="bg-zinc-50/80 text-xs uppercase tracking-wide text-zinc-500 dark:bg-zinc-950/80 dark:text-zinc-400">
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Caller</th>
                <th className="px-4 py-3 font-semibold">Location</th>
                <th className="px-4 py-3 font-semibold">Loss type</th>
                <th className="px-4 py-3 font-semibold">Summary</th>
                <th className="px-4 py-3 font-semibold">Started</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-t border-zinc-100 transition hover:bg-violet-50/40 dark:border-zinc-800 dark:hover:bg-violet-950/30"
                >
                  <td className="px-4 py-3 align-top">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${statusStyles(row.status)}`}
                    >
                      {row.status ?? "—"}
                    </span>
                  </td>
                  <td className="px-4 py-3 align-top text-zinc-700 dark:text-zinc-200">
                    <div className="text-sm font-medium dark:text-zinc-100">
                      {row.caller_name ?? "—"}
                    </div>
                    <div className="text-xs text-zinc-400 dark:text-zinc-500">
                      {row.caller_phone ?? ""}
                    </div>
                  </td>
                  <td className="px-4 py-3 align-top text-xs text-zinc-600 dark:text-zinc-300">
                    {[row.address_city, row.address_zip]
                      .filter(Boolean)
                      .join(", ") || "—"}
                  </td>
                  <td className="px-4 py-3 align-top capitalize text-zinc-700 dark:text-zinc-200">
                    {row.loss_type ?? "—"}
                  </td>
                  <td className="max-w-sm px-4 py-3 align-top text-zinc-800 dark:text-zinc-100">
                    <span className="line-clamp-2">
                      {row.transcript_summary || row.notes || "—"}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 align-top text-xs text-zinc-500 dark:text-zinc-400">
                    {formatDate(row.started_at ?? row.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
