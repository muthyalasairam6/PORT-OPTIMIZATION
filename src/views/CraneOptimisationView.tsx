import React, { useState } from "react";
import {
  Cpu,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Zap,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { CraneInfo, AIRecommendation } from "../types";

interface CraneOptimisationViewProps {
  cranes: CraneInfo[];
  onApplyRecommendation: (recId: string) => void;
  onExplainRecommendation: (rec: AIRecommendation) => void;
}

export const CraneOptimisationView: React.FC<CraneOptimisationViewProps> = ({
  cranes,
  onApplyRecommendation,
  onExplainRecommendation,
}) => {
  const [activeCranes, setActiveCranes] = useState<CraneInfo[]>(cranes);
  const [appliedRec, setAppliedRec] = useState(false);

  const craneRec: AIRecommendation = {
    id: "REC-CRANE-AI-01",
    category: "Crane Optimization",
    title: "Reassign 4 STS Cranes to VESSEL_0021 (Current: 3)",
    vesselId: "VESSEL_0021",
    recommendation: "Shift STS Crane CR-06 from idle Feeder Berth B05 to reinforce high-density discharge on VESSEL_0021 at Berth B02.",
    reason: "VESSEL_0021 has 3,240 pending moves. Operating with 4 cranes accelerates discharge rate to 138 moves/hr and eliminates gantry idling.",
    expectedImpact: {
      waitingTimeDiffHours: -2.1,
      turnaroundDiffHours: -4.8,
      costReductionPct: 8.2,
      throughputGainPct: 22.0,
      co2ReductionKg: 490,
    },
    confidence: "High",
    confidenceScore: 94,
    status: "Pending",
    timestamp: "Live AI Signal",
  };

  const handleApply = () => {
    setAppliedRec(true);
    onApplyRecommendation(craneRec.id);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* AI Recommendation Banner */}
      <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-blue-600 tracking-wider">AI Crane Allocation Recommendation</span>
              <h3 className="font-bold text-sm text-slate-900">{craneRec.title}</h3>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => onExplainRecommendation(craneRec)}
              className="px-3 py-1.5 rounded bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-slate-200 shadow-xs transition-colors cursor-pointer"
            >
              Compare Impact
            </button>
            <button
              onClick={handleApply}
              disabled={appliedRec}
              className="px-4 py-1.5 rounded bg-[#0f172a] hover:bg-blue-600 disabled:bg-green-700 text-white text-xs font-bold uppercase tracking-wider shadow-sm transition-colors flex items-center space-x-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{appliedRec ? "Recommendation Applied" : "Apply Recommendation"}</span>
            </button>
          </div>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">{craneRec.recommendation}</p>

        {/* Expected Impact Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 border-t border-slate-100 text-xs">
          <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
            <div className="text-[10px] text-slate-400 font-bold uppercase">Handling Time</div>
            <div className="text-xs font-bold text-green-700 flex items-center mt-0.5">
              <TrendingDown className="w-3 h-3 mr-1" />
              <span>-4.8 Hours</span>
            </div>
          </div>

          <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
            <div className="text-[10px] text-slate-400 font-bold uppercase">Waiting Time</div>
            <div className="text-xs font-bold text-green-700 flex items-center mt-0.5">
              <TrendingDown className="w-3 h-3 mr-1" />
              <span>-2.1 Hours</span>
            </div>
          </div>

          <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
            <div className="text-[10px] text-slate-400 font-bold uppercase">Crane Idle Time</div>
            <div className="text-xs font-bold text-blue-600 flex items-center mt-0.5">
              <TrendingUp className="w-3 h-3 mr-1" />
              <span>+0.4 Hours</span>
            </div>
          </div>

          <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
            <div className="text-[10px] text-slate-400 font-bold uppercase">Operating Cost</div>
            <div className="text-xs font-bold text-green-700 flex items-center mt-0.5">
              <TrendingDown className="w-3 h-3 mr-1" />
              <span>-8.2% Demurrage</span>
            </div>
          </div>
        </div>
      </div>

      {/* Crane Fleet Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {activeCranes.map((c) => {
          let statusBadgeClass = "bg-green-50 text-green-700 border-green-200";
          if (c.status === "Working") statusBadgeClass = "bg-blue-50 text-blue-700 border-blue-200";
          else if (c.status === "Reduced efficiency") statusBadgeClass = "bg-amber-50 text-amber-700 border-amber-200";
          else if (c.status === "Breakdown") statusBadgeClass = "bg-rose-50 text-rose-700 border-rose-200";

          return (
            <div
              key={c.id}
              className="bg-white border border-slate-200 rounded-md p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)] hover:border-slate-300 transition-all space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Cpu className="w-4 h-4 text-blue-600" />
                  <span className="font-bold text-sm text-slate-900">{c.id}</span>
                </div>
                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${statusBadgeClass}`}>
                  {c.status}
                </span>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Assigned Quay:</span>
                  <span className="text-slate-900 font-mono font-semibold">{c.berthId}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Current Vessel:</span>
                  <span className="text-blue-700 font-bold">{c.currentVesselId || "None (Idle)"}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Productivity:</span>
                  <span className="text-slate-800 font-semibold">{c.productivity} moves/hr</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Utilisation:</span>
                  <span className="text-slate-800 font-semibold">{c.utilizationPct}%</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Idle Time:</span>
                  <span className="text-slate-800 font-semibold">{c.idleTimeHours}h</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                <span className="text-slate-500">Equipment Health:</span>
                <span
                  className={`font-bold font-mono ${
                    c.healthScore > 85 ? "text-green-700" : c.healthScore > 75 ? "text-amber-700" : "text-rose-700"
                  }`}
                >
                  {c.healthScore}% ({c.riskLevel} Risk)
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
