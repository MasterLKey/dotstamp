"use client";

import { useEffect, useState } from "react";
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
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, Eye, Users } from "lucide-react";

interface AnalyticsData {
  code: { id: string; name: string; totalScans: number };
  totals: { total: number; unique: number };
  dailyScans: { date: string; count: number }[];
  deviceBreakdown: { deviceType: string; count: number }[];
  countryBreakdown: { country: string | null; countryCode: string | null; count: number }[];
  osBreakdown: { os: string | null; count: number }[];
}

const CHART_COLORS = ["#6366f1", "#8b5cf6", "#ec4899", "#f59e0b", "#10b981", "#3b82f6"];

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
    fetch(`/api/analytics/${qrId}?days=${days}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) throw new Error(d.error);
        setData(d);
        setError(null);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [qrId, days]);

  function handleCsvExport() {
    window.open(`/api/analytics/${qrId}?days=${days}&format=csv`, "_blank");
  }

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-semibold">{data.code.name}</h2>
          <p className="text-sm text-muted-foreground">{data.code.totalScans.toLocaleString()} total scans all time</p>
        </div>
        <div className="flex gap-2 items-center">
          {/* Period selector */}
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
          <Button size="sm" variant="outline" onClick={handleCsvExport} className="gap-1">
            <Download className="h-3.5 w-3.5" /> CSV
          </Button>
        </div>
      </div>

      {/* Stats tiles */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Eye className="h-4 w-4" /> Total Scans
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{data.totals.total.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-1">Last {days} days</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Users className="h-4 w-4" /> Unique Scans
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{data.totals.unique.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-1">By IP (anonymised)</p>
          </CardContent>
        </Card>
      </div>

      {/* Scans over time */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Scans Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={data.dailyScans} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="scanGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11 }}
                tickFormatter={(d) => new Date(d).toLocaleDateString("en-GB", { month: "short", day: "numeric" })}
              />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip
                labelFormatter={(l) => new Date(l).toLocaleDateString("en-GB", { weekday: "short", month: "long", day: "numeric" })}
                formatter={(v) => [typeof v === "number" ? v.toLocaleString() : v, "Scans"]}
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

      {/* Device + Country breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Device Type</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie
                  data={data.deviceBreakdown}
                  dataKey="count"
                  nameKey="deviceType"
                  cx="50%"
                  cy="50%"
                  outerRadius={60}
                  label={({ name, percent }) =>
                    `${name ?? ""} ${percent != null ? (percent * 100).toFixed(0) : 0}%`
                  }
                  labelLine={false}
                >
                  {data.deviceBreakdown.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => [typeof v === "number" ? v.toLocaleString() : v, "Scans"]} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Top Countries</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {data.countryBreakdown.slice(0, 6).map((c, i) => (
                <li key={i} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    {c.countryCode && (
                      <span className="text-base">{countryFlag(c.countryCode)}</span>
                    )}
                    <span>{c.country ?? "Unknown"}</span>
                  </span>
                  <Badge variant="secondary">{c.count.toLocaleString()}</Badge>
                </li>
              ))}
              {data.countryBreakdown.length === 0 && (
                <li className="text-sm text-muted-foreground">No geo data yet</li>
              )}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function countryFlag(code: string): string {
  return code
    .toUpperCase()
    .split("")
    .map((c) => String.fromCodePoint(0x1f1e6 + c.charCodeAt(0) - 65))
    .join("");
}
