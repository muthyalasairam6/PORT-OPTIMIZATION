import React from "react";
import {
  Ship,
  Clock,
  Cpu,
  Boxes,
  Truck,
  TrendingDown,
  TrendingUp,
  Activity,
  DollarSign,
  Leaf,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  ChevronRight,
  Eye,
  CheckCircle2,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  LineChart,
  Line,
} from "recharts";
import {
  PortRecord,
  BerthInfo,
  CraneInfo,
  YardBlock,
  AIRecommendation,
  AlertItem,
} from "../types";

interface OverviewViewProps {
  records: PortRecord[];
  berths: BerthInfo[];
  cranes: CraneInfo[];
  yardBlocks: YardBlock[];
  recommendations: AIRecommendation[];
  alerts: AlertItem[];
  onExplainRecommendation: (rec: AIRecommendation) => void;
  onApplyRecommendation: (recId: string) => void;
  onNavigate: (section: any) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  records,
  berths,
  cranes,
  yardBlocks,
  recommendations,
  alerts,
  onExplainRecommendation,
  onApplyRecommendation,
  onNavigate,
}) => {
  // Compute summary stats dynamically from dataset
  const activeVessels = records.slice(0, 8);
  const avgTurnaround = +(
    records.reduce((acc, r) => acc + r.Handling_Time_Hours + r.Waiting_Time_Hours, 0) / records.length
  ).toFixed(1);
  const avgWaitingTime = +(
    records.reduce((acc, r) => acc + r.Waiting_Time_Hours, 0) / records.length
  ).toFixed(1);
  const avgCraneUtil = +(
    cranes.reduce((acc, c) => acc + c.utilizationPct, 0) / cranes.length
  ).toFixed(1);
  const avgYardUtil = +(
    yardBlocks.reduce((acc, y) => acc + y.utilizationPct, 0) / yardBlocks.length
  ).toFixed(1);
  const totalContainers = yardBlocks.reduce((acc, y) => acc + y.occupied, 0);
  const avgThroughput = +(
    records.reduce((acc, r) => acc + r.Throughput_TEU_per_Hour, 0) / records.length
  ).toFixed(1);

  // Hourly trend sample for charts
  const hourlyThroughputData = [
    { hour: "00:00", throughput: 110, waitTime: 4.8, cost: 62 },
    { hour: "04:00", throughput: 135, waitTime: 4.2, cost: 58 },
    { hour: "08:00", throughput: 185, waitTime: 6.4, cost: 74 },
    { hour: "12:00", throughput: 172, waitTime: 5.8, cost: 68 },
    { hour: "16:00", throughput: 195, waitTime: 6.9, cost: 78 },
    { hour: "20:00", throughput: 160, waitTime: 5.1, cost: 64 },
    { hour: "24:00", throughput: 140, waitTime: 4.5, cost: 60 },
  ];

  // Congestion forecast over next 6 periods
  const congestionForecast = [
    { period: "Shift 1 (08-12)", score: 68, level: "High" },
    { period: "Shift 2 (12-16)", score: 74, level: "High" },
    { period: "Shift 3 (16-20)", score: 82, level: "Critical" },
    { period: "Shift 4 (20-00)", score: 62, level: "Medium" },
    { period: "Shift 5 (00-04)", score: 45, level: "Medium" },
    { period: "Shift 6 (04-08)", score: 38, level: "Low" },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Top Welcome & Alert Notice */}
      {alerts.some((a) => !a.isResolved && a.severity === "critical") && (
        <div className="bg-rose-50 border border-rose-200 rounded-md p-4 flex items-center justify-between text-xs text-rose-800 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          <div className="flex items-center space-x-3">
            <ShieldAlert className="w-5 h-5 text-rose-600 flex-shrink-0" />
            <div>
              <span className="font-bold text-rose-900 uppercase tracking-wide mr-2">Operational Alert:</span>
              <span>{alerts.find((a) => !a.isResolved && a.severity === "critical")?.problem}</span>
            </div>
          </div>
          <button
            onClick={() => onNavigate("alerts")}
            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded font-bold text-xs shadow-sm transition-colors flex-shrink-0 ml-3 cursor-pointer"
          >
            Review Action
          </button>
        </div>
      )}

      {/* 1. KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Card 1: Active & Waiting Ships */}
        <div className="bg-white p-5 border border-slate-200 rounded-md shadow-[0_1px_3px_rgba(0,0,0,0.05)] flex flex-col justify-between">
          <div>
            <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Berth Occupancy</div>
            <div className="text-2xl font-bold text-slate-900">
              {berths.filter((b) => b.status === "Occupied").length}
              <span className="text-xs text-slate-400 font-normal ml-1">/ 6 Quays</span>
            </div>
          </div>
          <div className="text-blue-600 text-[10px] font-semibold mt-2 flex items-center">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mr-1.5" />
            <span>3 in Outer Anchorage</span>
          </div>
        </div>

        {/* Card 2: Avg Turnaround Time */}
        <div className="bg-white p-5 border border-slate-200 rounded-md shadow-[0_1px_3px_rgba(0,0,0,0.05)] flex flex-col justify-between">
          <div>
            <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Avg Turnaround</div>
            <div className="text-2xl font-bold text-slate-900">{avgTurnaround}h</div>
          </div>
          <div className="text-green-600 text-[10px] font-semibold mt-2 flex items-center">
            <TrendingDown className="w-3 h-3 mr-1" />
            <span>-8.2% vs baseline</span>
          </div>
        </div>

        {/* Card 3: Crane Utilisation */}
        <div className="bg-white p-5 border border-slate-200 rounded-md shadow-[0_1px_3px_rgba(0,0,0,0.05)] flex flex-col justify-between">
          <div>
            <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">STS Crane Util</div>
            <div className="text-2xl font-bold text-slate-900">{avgCraneUtil}%</div>
          </div>
          <div className="text-blue-600 text-[10px] font-semibold mt-2 flex items-center">
            <TrendingUp className="w-3 h-3 mr-1" />
            <span>31.4 Moves/Hour</span>
          </div>
        </div>

        {/* Card 4: Yard Utilisation */}
        <div className="bg-white p-5 border border-slate-200 rounded-md shadow-[0_1px_3px_rgba(0,0,0,0.05)] flex flex-col justify-between">
          <div>
            <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Yard Congestion</div>
            <div className="text-2xl font-bold text-slate-900">{avgYardUtil}%</div>
          </div>
          <div className="text-amber-600 text-[10px] font-semibold mt-2 flex items-center">
            <span>{totalContainers.toLocaleString()} TEUs Stacked</span>
          </div>
        </div>

        {/* Card 5: Fleet Throughput */}
        <div className="bg-white p-5 border border-slate-200 rounded-md shadow-[0_1px_3px_rgba(0,0,0,0.05)] flex flex-col justify-between">
          <div>
            <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Gross Throughput</div>
            <div className="text-2xl font-bold text-slate-900">
              {avgThroughput}
              <span className="text-xs text-slate-400 font-normal ml-1">TEU/h</span>
            </div>
          </div>
          <div className="text-green-600 text-[10px] font-semibold mt-2 flex items-center">
            <TrendingUp className="w-3 h-3 mr-1" />
            <span>+9.5% fleet velocity</span>
          </div>
        </div>

        {/* Card 6: Green Port CO2 Estimate */}
        <div className="bg-white p-5 border border-slate-200 rounded-md shadow-[0_1px_3px_rgba(0,0,0,0.05)] flex flex-col justify-between">
          <div>
            <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Carbon Footprint</div>
            <div className="text-2xl font-bold text-slate-900">
              12.4<span className="text-xs text-slate-400 font-normal ml-1">t/day</span>
            </div>
          </div>
          <div className="text-green-600 text-[10px] font-semibold mt-2 flex items-center">
            <TrendingDown className="w-3 h-3 mr-1" />
            <span>-6.8% idle reduction</span>
          </div>
        </div>
      </div>

      {/* 2. Main Row: Live Vessel Schedule (Left) + AI Recommendations (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Live Vessel Schedule */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-md flex flex-col overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">Live Vessel Schedule & Queue</h3>
              <p className="text-xs text-slate-500 mt-0.5">Real-time berthing and STS crane allocations</p>
            </div>
            <button
              onClick={() => onNavigate("ship-scheduling")}
              className="text-xs text-blue-600 hover:text-blue-800 font-bold flex items-center space-x-1 cursor-pointer"
            >
              <span>Full Schedule</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold uppercase text-slate-400 tracking-wider">
                  <th className="px-6 py-3.5">Vessel ID</th>
                  <th className="px-4 py-3.5">Type</th>
                  <th className="px-4 py-3.5">TEU</th>
                  <th className="px-4 py-3.5">Berth</th>
                  <th className="px-4 py-3.5">Cranes</th>
                  <th className="px-4 py-3.5">Wait</th>
                  <th className="px-6 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-slate-100">
                {activeVessels.map((v, i) => (
                  <tr key={v.Vessel_ID} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-6 py-3 font-mono font-medium text-blue-600">
                      {v.Vessel_ID}
                    </td>
                    <td className="px-4 py-3 text-slate-600 text-xs">{v.Vessel_Type}</td>
                    <td className="px-4 py-3 text-slate-700 text-xs font-semibold">{v.TEU.toLocaleString()}</td>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-slate-800">{v.Berth_ID}</td>
                    <td className="px-4 py-3 text-slate-600 text-xs">{v.Crane_Count} STS</td>
                    <td className="px-4 py-3 text-slate-600 text-xs font-mono">{v.Waiting_Time_Hours}h</td>
                    <td className="px-6 py-3">
                      <span
                        className={`inline-flex items-center space-x-1.5 text-xs font-medium px-2 py-0.5 rounded border ${
                          i === 0
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : i === 1
                            ? "bg-green-50 text-green-700 border-green-200"
                            : i === 2
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-slate-50 text-slate-700 border-slate-200"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            i === 0
                              ? "bg-blue-500"
                              : i === 1
                              ? "bg-green-500"
                              : i === 2
                              ? "bg-amber-500"
                              : "bg-slate-400"
                          }`}
                        />
                        <span>{i === 0 ? "Loading" : i === 1 ? "Berthing" : i === 2 ? "Waiting" : "Arriving"}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* AI Recommendations Panel */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-md p-6 flex flex-col justify-between shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">Operational Directives</h3>
                  <p className="text-[11px] text-slate-400">Heuristic LP & Machine Learning Guided</p>
                </div>
              </div>
              <span className="text-[10px] bg-blue-50 border border-blue-200 text-blue-700 px-2 py-0.5 rounded font-bold uppercase tracking-tight">
                {recommendations.filter((r) => r.status === "Pending").length} Actionable
              </span>
            </div>

            <div className="space-y-3.5">
              {recommendations.slice(0, 2).map((rec) => (
                <div
                  key={rec.id}
                  className="bg-slate-50/70 border border-slate-200 rounded-md p-4 space-y-2 hover:border-slate-300 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-blue-600">
                      {rec.category}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono font-medium">{rec.confidenceScore}% Confidence</span>
                  </div>

                  <div className="font-bold text-xs text-slate-900">{rec.title}</div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">{rec.recommendation}</p>

                  <div className="flex items-center justify-between pt-2.5 border-t border-slate-200/80 mt-2">
                    <div className="flex items-center space-x-3 text-[10px] text-emerald-700 font-semibold">
                      <span>Turnaround: {rec.expectedImpact.turnaroundDiffHours}h</span>
                      <span>Cost: -{rec.expectedImpact.costReductionPct}%</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => onExplainRecommendation(rec)}
                        className="px-2.5 py-1 rounded bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-bold transition-colors flex items-center space-x-1 cursor-pointer"
                      >
                        <Eye className="w-3 h-3 text-slate-500" />
                        <span>Explain</span>
                      </button>

                      {rec.status === "Pending" ? (
                        <button
                          onClick={() => onApplyRecommendation(rec.id)}
                          className="px-3 py-1 rounded bg-[#0f172a] hover:bg-blue-600 text-white text-[10px] font-bold uppercase tracking-wider transition-colors flex items-center space-x-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Apply</span>
                        </button>
                      ) : (
                        <span className="text-[10px] text-emerald-700 font-bold px-2 py-0.5 bg-green-50 border border-green-200 rounded">
                          Applied
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 mt-4 text-center border-t border-slate-100">
            <button
              onClick={() => onNavigate("ai-predictions")}
              className="text-xs text-blue-600 hover:text-blue-800 font-bold inline-flex items-center space-x-1 cursor-pointer"
            >
              <span>Explore AI Predictions & Feature Importance</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 3. Second Row: Congestion Forecast + Yard Heatmap + Crane Productivity */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Congestion Forecast Chart */}
        <div className="bg-white border border-slate-200 rounded-md p-5 flex flex-col shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Congestion Forecast</h4>
              <p className="text-[11px] text-slate-400">Terminal load prediction (24h)</p>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 font-bold uppercase tracking-tight">
              PEAK AT 18:00
            </span>
          </div>

          <div className="h-44 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={congestionForecast}>
                <XAxis dataKey="period" stroke="#94a3b8" fontSize={9} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={9} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#ffffff", borderColor: "#e2e8f0", fontSize: "11px", borderRadius: "6px", color: "#0f172a", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)" }}
                />
                <Bar dataKey="score" fill="#2563eb" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Yard Heatmap Overview */}
        <div className="bg-white border border-slate-200 rounded-md p-5 flex flex-col justify-between shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Yard Stacking Density</h4>
              <p className="text-[11px] text-slate-400">10 Blocks • Real-time capacity</p>
            </div>
            <button
              onClick={() => onNavigate("yard-optimisation")}
              className="text-xs text-blue-600 hover:text-blue-800 font-bold cursor-pointer"
            >
              Yard Map
            </button>
          </div>

          <div className="grid grid-cols-5 gap-1.5 py-2">
            {yardBlocks.map((b) => (
              <div
                key={b.id}
                className={`p-2 rounded text-center border transition-all ${
                  b.utilizationPct > 85
                    ? "bg-rose-50 border-rose-200 text-rose-700"
                    : b.utilizationPct > 70
                    ? "bg-amber-50 border-amber-200 text-amber-700"
                    : "bg-green-50 border-green-200 text-green-700"
                }`}
              >
                <div className="text-[10px] font-bold uppercase">{b.id}</div>
                <div className="text-xs font-extrabold">{b.utilizationPct}%</div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-500 pt-2 border-t border-slate-100">
            <span className="flex items-center"><span className="w-2 h-2 rounded bg-green-500 mr-1" /> &lt;70% Normal</span>
            <span className="flex items-center"><span className="w-2 h-2 rounded bg-amber-500 mr-1" /> 70-85% High</span>
            <span className="flex items-center"><span className="w-2 h-2 rounded bg-rose-500 mr-1" /> &gt;85% Critical</span>
          </div>
        </div>

        {/* Crane Fleet Status */}
        <div className="bg-white border border-slate-200 rounded-md p-5 flex flex-col justify-between shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">STS Crane Gantry Status</h4>
              <p className="text-[11px] text-slate-400">8 Cranes • Health & moves/h</p>
            </div>
            <button
              onClick={() => onNavigate("crane-optimisation")}
              className="text-xs text-blue-600 hover:text-blue-800 font-bold cursor-pointer"
            >
              Gantry View
            </button>
          </div>

          <div className="space-y-2 py-1">
            {cranes.slice(0, 4).map((c) => (
              <div key={c.id} className="flex items-center justify-between text-xs bg-slate-50 p-2.5 rounded border border-slate-200">
                <div className="flex items-center space-x-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      c.status === "Working"
                        ? "bg-blue-600"
                        : c.status === "Available"
                        ? "bg-green-500"
                        : "bg-amber-500"
                    }`}
                  />
                  <span className="font-bold text-slate-900">{c.id}</span>
                  <span className="text-slate-500 text-[11px]">({c.productivity} moves/h)</span>
                </div>
                <div className="text-[11px] font-semibold text-slate-600">
                  Health: <span className={c.healthScore < 80 ? "text-amber-600 font-bold" : "text-green-600 font-bold"}>{c.healthScore}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Third Row: Hourly Trends */}
      <div className="bg-white border border-slate-200 rounded-md p-6 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">24-Hour Terminal Performance Velocity</h3>
            <p className="text-xs text-slate-400">Throughput TEU/h vs Vessel Waiting Hours vs Operational Cost Score</p>
          </div>
          <div className="flex items-center space-x-4 text-xs font-semibold">
            <div className="flex items-center space-x-1.5 text-blue-600">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
              <span>Throughput TEU/h</span>
            </div>
            <div className="flex items-center space-x-1.5 text-amber-600">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span>Waiting Hours</span>
            </div>
          </div>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={hourlyThroughputData}>
              <defs>
                <linearGradient id="throughputGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="waitGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="hour" stroke="#94a3b8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip
                contentStyle={{ backgroundColor: "#ffffff", borderColor: "#e2e8f0", fontSize: "12px", borderRadius: "6px", color: "#0f172a", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)" }}
              />
              <Area type="monotone" dataKey="throughput" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#throughputGrad)" />
              <Area type="monotone" dataKey="waitTime" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#waitGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 5. Bottom: Executive Operational Summary */}
      <div className="bg-white border border-slate-200 rounded-md p-5 flex items-start space-x-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
        <div className="w-9 h-9 rounded bg-blue-50 border border-blue-200 flex items-center justify-center flex-shrink-0 mt-0.5">
          <Sparkles className="w-4 h-4 text-blue-600" />
        </div>
        <div className="space-y-1">
          <div className="font-bold text-xs text-slate-900 uppercase tracking-wide flex items-center space-x-2">
            <span>Terminal Executive Operations Brief</span>
            <span className="text-[10px] text-green-700 font-mono font-medium">● Updated Just Now</span>
          </div>
          <p className="leading-relaxed text-xs text-slate-600">
            3 vessels are currently queued in outer anchorage with estimated waiting times between 3.8h and 6.2h. Yard utilisation at Blocks YD-04 and YD-07 is approaching 88% capacity. Reallocating STS Crane CR-06 to Berth B02 and staggering Gate 3 truck appointments will reduce peak congestion by 18.5% and prevent demurrage penalties.
          </p>
        </div>
      </div>
    </div>
  );
};
