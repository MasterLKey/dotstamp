"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Download,
  Eye,
  Users,
  MapPin,
  Clock,
  Smartphone,
  Monitor,
  Tablet,
  HelpCircle,
  QrCode,
} from "lucide-react";

interface AnalyticsData {
  code: { id: string; name: string; totalScans: number };
  period: { days: number; since: string };
  totals: { total: number; unique: number };
  dailyScans: { date: string; count: number }[];
  deviceBreakdown: { deviceType: string; count: number }[];
  countryBreakdown: { country: string | null; countryCode: string | null; count: number }[];
  osBreakdown: { os: string | null; count: number }[];
  hourlyScans: { hour: number; count: number }[];
  browserBreakdown: { browser: string | null; count: number }[];
}

const CHART_COLORS = ["#6366f1", "#8b5cf6", "#ec4899", "#f59e0b", "#10b981", "#3b82f6", "#ef4444", "#14b8a6"];
const DEVICE_ICONS: Record<string, React.ReactNode> = {
  mobile: <Smartphone className="h-3.5 w-3.5" />,
  tablet: <Tablet className="h-3.5 w-3.5" />,
  desktop: <Monitor className="h-3.5 w-3.5" />,
  unknown: <HelpCircle className="h-3.5 w-3.5" />,
};

interface Props {
  qrId: string;
}

export function AnalyticsDashboard({ qrId }: Props) {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`/api/analytics/${qrId}?days=${days}`)
      .then((r) => r.json())
      .then((d: AnalyticsData & { error?: string }) => {
        if (d.error) throw new Error(d.error);
        setData(d);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [qrId, days]);

  // Fill in missing days in the time series so the chart looks continuous
  const filledDailyScans = useMemo(() => {
    if (!data?.dailyScans) return [];
    const map = new Map(data.dailyScans.map((d) => [d.date, d.count]));
    const result: { date: string; count: number }[] = [];
    const now = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      result.push({ date: key, count: map.get(key) ?? 0 });
    }
    return result;
  }, [data, days]);

  // Fill all 24 hours
  const filledHourly = useMemo(() => {
    if (!data?.hourlyScans) return [];
    const map = new Map(data.hourlyScans.map((h) => [h.hour, h.count]));
    return Array.from({ length: 24 }, (_, h) => ({
      hour: h,
      label: h === 0 ? "12am" : h < 12 ? `${h}am` : h === 12 ? "12pm" : `${h - 12}pm`,
      count: map.get(h) ?? 0,
    }));
  }, [data]);

  const topCountry = data?.countryBreakdown[0];
  const peakHour = filledHourly.length
    ? filledHourly.reduce((a, b) => (a.count >= b.count ? a : b))
    : null;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center">
        <p className="text-sm text-destructive">{error}</p>
      </div>
    );
  }

  if (!data) return null;

  const hasData = data.totals.total > 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-semibold">Analytics</h2>
          <p className="text-sm text-muted-foreground">
            {data.code.totalScans.toLocaleString()} total scans all time
          </p>
        </div>
        <div className="flex gap-2 items-center">
          {[7, 30, 90].map((d) => (
            <Button
              key={d}
              size="sm"
              variant={days === d ? "default" : "outline"}
              onClick={() => setDays(d)}
            >
              {d}d
            </Button>
          ))}
          <Button
            size="sm"
            variant="outline"
            onClick={() => window.open(`/api/analytics/${qrId}?days=${days}&format=csv`, "_blank")}
            className="gap-1.5"
          >
            <Download className="h-3.5 w-3.5" /> CSV
          </Button>
        </div>
      </div>

      {/* Empty state */}
      {!hasData ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed py-16 gap-3 text-muted-foreground">
          <QrCode className="h-10 w-10" />
          <div className="text-center">
            <p className="font-medium text-foreground">No scans yet</p>
            <p className="text-sm">Share your QR code — data will appear here within minutes of the first scan.</p>
          </div>
        </div>
      ) : (
        <>
          {/* Stat tiles */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={<Eye className="h-4 w-4" />}
              label="Total Scans"
              value={data.totals.total.toLocaleString()}
              sub={`Last ${days} days`}
            />
            <StatCard
              icon={<Users className="h-4 w-4" />}
              label="Unique Visitors"
              value={data.totals.unique.toLocaleString()}
              sub="By IP (anonymised)"
            />
            <StatCard
              icon={<MapPin className="h-4 w-4" />}
              label="Top Country"
              value={topCountry?.country ? `${countryFlag(topCountry.countryCode ?? "")} ${topCountry.country}` : "—"}
              sub={topCountry ? `${topCountry.count.toLocaleString()} scans` : "No geo data"}
            />
            <StatCard
              icon={<Clock className="h-4 w-4" />}
              label="Peak Hour"
              value={peakHour && peakHour.count > 0 ? peakHour.label : "—"}
              sub={peakHour && peakHour.count > 0 ? `${peakHour.count.toLocaleString()} scans` : "No data"}
            />
          </div>

          {/* Scans over time */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Scans Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={filledDailyScans} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="scanGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11 }}
                    tickFormatter={(d: string) =>
                      new Date(d).toLocaleDateString("en-GB", { month: "short", day: "numeric" })
                    }
                    interval={days <= 7 ? 0 : Math.floor(days / 7)}
                  />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip
                    labelFormatter={(l) =>
                      typeof l === "string" ? new Date(l).toLocaleDateString("en-GB", { weekday: "short", month: "long", day: "numeric" }) : String(l)
                    }
                    formatter={(v) => [typeof v === "number" ? v.toLocaleString() : String(v), "Scans"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="#6366f1"
                    strokeWidth={2}
                    fill="url(#scanGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Device + OS + Countries */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Device pie */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Device Type</CardTitle>
              </CardHeader>
              <CardContent>
                {data.deviceBreakdown.length === 0 ? (
                  <EmptyChart />
                ) : (
                  <>
                    <ResponsiveContainer width="100%" height={140}>
                      <PieChart>
                        <Pie
                          data={data.deviceBreakdown}
                          dataKey="count"
                          nameKey="deviceType"
                          cx="50%"
                          cy="50%"
                          outerRadius={55}
                          innerRadius={30}
                        >
                          {data.deviceBreakdown.map((_, i) => (
                            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(v) => [typeof v === "number" ? v.toLocaleString() : String(v), "Scans"]} />
                      </PieChart>
                    </ResponsiveContainer>
                    <ul className="space-y-1 mt-2">
                      {data.deviceBreakdown.map((d, i) => (
                        <li key={d.deviceType} className="flex items-center justify-between text-xs">
                          <span className="flex items-center gap-1.5">
                            <span className="inline-block w-2 h-2 rounded-full" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                            <span className="flex items-center gap-1 text-muted-foreground">
                              {DEVICE_ICONS[d.deviceType]} {d.deviceType}
                            </span>
                          </span>
                          <span className="font-medium">{d.count.toLocaleString()}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </CardContent>
            </Card>

            {/* OS bar */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Operating System</CardTitle>
              </CardHeader>
              <CardContent>
                {data.osBreakdown.length === 0 ? (
                  <EmptyChart />
                ) : (
                  <ul className="space-y-2">
                    {data.osBreakdown.slice(0, 6).map((o, i) => {
                      const total = data.osBreakdown.reduce((s, x) => s + x.count, 0);
                      const pct = total > 0 ? Math.round((o.count / total) * 100) : 0;
                      return (
                        <li key={i} className="space-y-0.5">
                          <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">{o.os ?? "Unknown"}</span>
                            <span className="font-medium">{pct}%</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${pct}%`, background: CHART_COLORS[i % CHART_COLORS.length] }}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </CardContent>
            </Card>

            {/* Top countries */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Top Countries</CardTitle>
              </CardHeader>
              <CardContent>
                {data.countryBreakdown.length === 0 ? (
                  <EmptyChart />
                ) : (
                  <ul className="space-y-2">
                    {data.countryBreakdown.slice(0, 6).map((c, i) => (
                      <li key={i} className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          {c.countryCode && (
                            <span className="text-sm">{countryFlag(c.countryCode)}</span>
                          )}
                          {c.country ?? "Unknown"}
                        </span>
                        <Badge variant="secondary" className="text-xs font-medium">
                          {c.count.toLocaleString()}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Hour of day chart */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Scans by Hour of Day</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={140}>
                <BarChart data={filledHourly} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 10 }}
                    interval={2}
                  />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip
                    formatter={(v) => [typeof v === "number" ? v.toLocaleString() : String(v), "Scans"]}
                    labelFormatter={(l) => `${String(l)} (UTC)`}
                  />
                  <Bar dataKey="count" fill="#6366f1" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
              <p className="text-xs text-muted-foreground mt-2 text-right">All times in UTC</p>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
          {icon} {label}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold leading-none">{value}</p>
        <p className="text-xs text-muted-foreground mt-1">{sub}</p>
      </CardContent>
    </Card>
  );
}

function EmptyChart() {
  return (
    <div className="h-24 flex items-center justify-center text-xs text-muted-foreground">
      No data for this period
    </div>
  );
}

function countryFlag(code: string): string {
  if (!code || code.length !== 2) return "";
  return code
    .toUpperCase()
    .split("")
    .map((c) => String.fromCodePoint(0x1f1e6 + c.charCodeAt(0) - 65))
    .join("");
}
