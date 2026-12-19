'use client';

import { useEffect, useState } from 'react';

interface LogEntry {
  timestamp: string;
  ip: string;
  target: string;
  hostname: string;
  status: number;
  latencyMs: number;
  error?: string;
}

interface LogsResponse {
  count: number;
  logs: LogEntry[];
}

/** Status colour follows the HIFI palette — Lemon for healthy, warm for not. */
function statusColor(status: number): string {
  if (status >= 500) return 'text-danger';
  if (status >= 400) return 'text-warning';
  if (status >= 300) return 'text-text-tertiary';
  return 'text-accent-signal';
}

function formatTimestamp(ts: string): string {
  const d = new Date(ts);
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function truncateUrl(url: string, maxLen = 60): string {
  if (url.length <= maxLen) return url;
  return url.slice(0, maxLen - 3) + '...';
}

export default function ProxyLogsPage() {
  const [data, setData] = useState<LogsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchLogs = async () => {
    try {
      const res = await fetch('/api/proxy/logs');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json: LogsResponse = await res.json();
      setData(json);
      setError(null);
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    if (!autoRefresh) return;
    const interval = setInterval(fetchLogs, 5000);
    return () => clearInterval(interval);
  }, [autoRefresh]);

  return (
    <main className="mx-auto max-w-[1920px] px-5 py-12 sm:px-8 lg:px-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="editorial-label">Console</p>
          <h1 className="mt-3 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-normal leading-[1.12] text-text-primary">
            Proxy Request Logs
          </h1>
          <p className="mt-3 font-mono text-[11px] leading-[1.45] text-text-tertiary">
            Last {data?.count ?? 0} requests · In-memory buffer (max 200)
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`rounded-sm border px-3 py-1.5 font-mono text-[11px] leading-[1.45] transition-colors ${
              autoRefresh
                ? 'border-ink bg-ink text-ink-contrast'
                : 'border-border-subtle bg-transparent text-text-secondary'
            }`}
          >
            {autoRefresh ? '● Live' : '○ Paused'}
          </button>
          <button
            onClick={fetchLogs}
            className="rounded-sm border border-text-primary bg-transparent px-3 py-1.5 font-mono text-[11px] leading-[1.45] text-text-primary transition-colors hover:bg-bg-surface-2"
          >
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-sm border border-danger/40 bg-danger/[0.06] p-4 font-mono text-[13px] leading-[1.45] text-danger">
          Failed to fetch logs: {error}
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center font-mono text-[13px] text-text-tertiary">
          Loading logs…
        </div>
      ) : !data || data.logs.length === 0 ? (
        <div className="py-20 text-center font-mono text-[13px] text-text-tertiary">
          No proxy requests logged yet. Visit a project to generate traffic.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-sm border border-border-subtle">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border-subtle bg-bg-surface">
                <th className="px-4 py-3 font-mono text-[11px] leading-[1.45] tracking-normal text-text-tertiary">
                  Time
                </th>
                <th className="px-4 py-3 font-mono text-[11px] leading-[1.45] tracking-normal text-text-tertiary">
                  IP
                </th>
                <th className="px-4 py-3 font-mono text-[11px] leading-[1.45] tracking-normal text-text-tertiary">
                  Host
                </th>
                <th className="px-4 py-3 font-mono text-[11px] leading-[1.45] tracking-normal text-text-tertiary">
                  Status
                </th>
                <th className="px-4 py-3 font-mono text-[11px] leading-[1.45] tracking-normal text-text-tertiary">
                  Latency
                </th>
                <th className="px-4 py-3 font-mono text-[11px] leading-[1.45] tracking-normal text-text-tertiary">
                  Target
                </th>
              </tr>
            </thead>
            <tbody>
              {data.logs
                .slice()
                .reverse()
                .map((log, i) => (
                  <tr
                    key={`${log.timestamp}-${i}`}
                    className="border-b border-border-subtle last:border-0 hover:bg-bg-surface/60"
                  >
                    <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[11px] leading-[1.45] text-text-secondary">
                      {formatTimestamp(log.timestamp)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[11px] leading-[1.45] text-text-tertiary">
                      {log.ip}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-[13px] leading-[1.45] text-text-primary">
                      {log.hostname}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5">
                      <span
                        className={`font-mono text-[11px] leading-[1.45] ${statusColor(log.status)}`}
                      >
                        {log.status}
                        {log.error && (
                          <span className="ml-1.5 text-text-tertiary">
                            {log.error}
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[11px] leading-[1.45] text-text-secondary">
                      {log.latencyMs}ms
                    </td>
                    <td
                      className="max-w-xs truncate px-4 py-2.5 font-mono text-[11px] leading-[1.45] text-text-tertiary"
                      title={log.target}
                    >
                      {truncateUrl(log.target)}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
