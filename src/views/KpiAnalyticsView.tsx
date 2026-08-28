import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
} from "recharts";
import {
  Activity,
  TrendingDown,
  TrendingUp,
  DollarSign,
  Leaf,
  Clock,
  Boxes,
  Cpu,
} from "lucide-react";
import { PortRecord } from "../types";

interface KpiAnalyticsViewProps {
  records: PortRecord[];
}

export const KpiAnalyticsView: React.FC<KpiAnalyticsViewProps> = ({ records }) => {
  // Turnaround distribution
  const vesselTypeStats = [
    { type: "ULCV", avgHandling: 29.4, avgWait: 6.2, count: 480, teu: 6960000 },
    { type: "Post-Panamax", avgHandling: 19.8, avgWait: 4.8, count: 720, teu: 5760000 },
    { type: "Panamax", avgHandling: 14.2, avgWait: 3.9, count: 540, teu: 2430000 },
    { type: "Feeder", avgHandling: 8.6, avgWait: 2.4, count: 260, teu: 390000 },
  ];

  const costBreakdownData = [
    { name: "Vessel Demurrage", value: 34, color: "#f43f5e" },
    { name: "STS Crane Electricity", value: 28, color: "#38bdf8" },
    { name: "Yard RTG Diesel", value: 22, color: "#fbbf24" },
    { name: "Gate Idling Labor", value: 16, color: "#10b981" },
  ];

  const emissionReductionTrend = [
    { month: "Jan", co2Tons: 420, optimizedTons: 380 },
    { month: "Feb", co2Tons: 440, optimizedTons: 390 },
    { month: "Mar", co2Tons: 410, optimizedTons: 360 },
    { month: "Apr", co2Tons: 460, optimizedTons: 400 },
    { month: "May", co2Tons: 430, optimizedTons: 370 },
    { month: "Jun", co2Tons: 390, optimizedTons: 340 },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded bg-blue-50 border border-blue-200 flex items-center justify-center">
              <Activity className="w-4 h-4 text-blue-600" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Operational KPI & Carbon Analytics</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Aggregated terminal telemetry across 2,000 vessel operations, emissions, and cost metrics
          </p>
        </div>
      </div>

      {/* Row 1: Handling & Waiting Time by Vessel Type */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h3 className="font-bold text-sm text-slate-900">Turnaround Breakdown by Vessel Class</h3>
              <p className="text-xs text-slate-500">Handling Service Hours vs Anchorage Waiting Hours</p>
            </div>
            <div className="flex items-center space-x-3 text-xs font-semibold">
              <div className="flex items-center space-x-1 text-blue-700">
                <span className="w-2.5 h-2.5 rounded bg-blue-600" />
                <span>Handling (h)</span>
              </div>
              <div className="flex items-center space-x-1 text-amber-700">
                <span className="w-2.5 h-2.5 rounded bg-amber-500" />
                <span>Waiting (h)</span>
              </div>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vesselTypeStats}>
                <XAxis dataKey="type" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#ffffff", borderColor: "#e2e8f0", fontSize: "12px", borderRadius: "6px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}
                />
                <Bar dataKey="avgHandling" fill="#2563eb" name="Handling Time (h)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="avgWait" fill="#f59e0b" name="Waiting Time (h)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Cost Drivers Breakdown Pie */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <h3 className="font-bold text-sm text-slate-900">Operating Cost Distribution</h3>
            <p className="text-xs text-slate-500">Demurrage, energy, and idling drivers</p>
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={costBreakdownData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={4}
                >
                  {costBreakdownData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: "#ffffff", borderColor: "#e2e8f0", fontSize: "11px", borderRadius: "6px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 text-xs">
            {costBreakdownData.map((d, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                  <span className="text-slate-600">{d.name}</span>
                </div>
                <span className="font-bold text-slate-900">{d.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Green Port CO2 Avoidance Trend */}
      <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h3 className="font-bold text-sm text-slate-900 flex items-center space-x-2">
              <Leaf className="w-4 h-4 text-green-600" />
              <span>Green Port Decarbonisation: Baseline vs AI Optimised CO₂ (Tons/Mo)</span>
            </h3>
            <p className="text-xs text-slate-500">Idle reduction, RTG pathing, and green berth sequencing savings</p>
          </div>
          <div className="flex items-center space-x-4 text-xs">
            <span className="text-rose-600 font-semibold">● Unoptimised Baseline</span>
            <span className="text-green-700 font-semibold">● PortOpt AI Schedule (-11.2%)</span>
          </div>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={emissionReductionTrend}>
              <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={11} domain={[300, 500]} />
              <Tooltip
                contentStyle={{ backgroundColor: "#ffffff", borderColor: "#e2e8f0", fontSize: "12px", borderRadius: "6px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}
              />
              <Area type="monotone" dataKey="co2Tons" stroke="#e11d48" fill="#e11d48" fillOpacity={0.12} name="Baseline CO₂" />
              <Area type="monotone" dataKey="optimizedTons" stroke="#16a34a" fill="#16a34a" fillOpacity={0.2} name="AI Optimised CO₂" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
