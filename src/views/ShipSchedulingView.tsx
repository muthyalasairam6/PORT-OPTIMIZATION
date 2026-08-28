import React, { useState } from "react";
import {
  Ship,
  Sparkles,
  Clock,
  Cpu,
  Layers,
  ArrowRight,
  Eye,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Sliders,
  TrendingDown,
} from "lucide-react";
import { PortRecord, AIRecommendation } from "../types";
import { OptimizationEngine } from "../services/optimizationEngine";

interface ShipSchedulingViewProps {
  records: PortRecord[];
  optimizationEngine: OptimizationEngine;
  onExplainDecision: (rec: AIRecommendation) => void;
}

export const ShipSchedulingView: React.FC<ShipSchedulingViewProps> = ({
  records,
  optimizationEngine,
  onExplainDecision,
}) => {
  const [selectedVessels] = useState(records.slice(0, 10));
  const [activeTab, setActiveTab] = useState<"ai_sequence" | "current_plan">("ai_sequence");

  const optimizedSequence = optimizationEngine.optimizeShipSequence(selectedVessels);

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Controls */}
      <div className="bg-white border border-slate-200 rounded-md p-6 shadow-[0_1px_3px_rgba(0,0,0,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded bg-blue-50 border border-blue-200 flex items-center justify-center">
              <Ship className="w-4 h-4 text-blue-600" />
            </div>
            <h2 className="text-base font-bold text-slate-900">AI-Assisted Ship Scheduling Module</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Dynamic priority heuristic & multi-objective integer programming sequence
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex items-center bg-slate-100 p-1 rounded-md border border-slate-200">
          <button
            onClick={() => setActiveTab("ai_sequence")}
            className={`px-3 py-1.5 rounded text-xs font-bold transition-all cursor-pointer ${
              activeTab === "ai_sequence"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            AI Recommended Sequence
          </button>
          <button
            onClick={() => setActiveTab("current_plan")}
            className={`px-3 py-1.5 rounded text-xs font-bold transition-all cursor-pointer ${
              activeTab === "current_plan"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Current FIFO Schedule
          </button>
        </div>
      </div>

      {/* Recommended Sequence Cards */}
      <div className="space-y-3">
        {optimizedSequence.map((item) => {
          const v = item.vessel;
          const dummyRec: AIRecommendation = {
            id: `REC-SCHED-${v.Vessel_ID}`,
            category: "Scheduling",
            title: `Service Sequence Priority Rank #${item.sequenceRank}: ${v.Vessel_ID}`,
            vesselId: v.Vessel_ID,
            recommendation: `Schedule ${v.Vessel_ID} (${v.Vessel_Type}, ${v.TEU.toLocaleString()} TEU) at ${item.recommendedBerth} with ${item.recommendedCranes} STS Cranes.`,
            reason: item.decisionReason,
            expectedImpact: {
              waitingTimeDiffHours: -+(v.Waiting_Time_Hours - item.estimatedWaitHours).toFixed(1),
              turnaroundDiffHours: -+(v.Handling_Time_Hours - (item.estimatedTurnaroundHours - item.estimatedWaitHours - 1.2)).toFixed(1),
              costReductionPct: 9.4,
              throughputGainPct: 16.0,
              co2ReductionKg: 380,
            },
            confidence: "High",
            confidenceScore: item.confidenceScore,
            status: "Pending",
            timestamp: "Live",
          };

          return (
            <div
              key={v.Vessel_ID}
              className="bg-white border border-slate-200 rounded-md p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)] hover:border-slate-300 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              {/* Left: Sequence Rank & Vessel Info */}
              <div className="flex items-start sm:items-center space-x-4">
                <div className="w-10 h-10 rounded-md bg-[#0f172a] text-white flex items-center justify-center font-bold text-sm shadow-sm flex-shrink-0">
                  #{item.sequenceRank}
                </div>

                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-sm text-slate-900 font-mono">{v.Vessel_ID}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                        v.Vessel_Type === "ULCV"
                          ? "bg-rose-50 text-rose-700 border-rose-200"
                          : v.Vessel_Type === "Post-Panamax"
                          ? "bg-purple-50 text-purple-700 border-purple-200"
                          : "bg-blue-50 text-blue-700 border-blue-200"
                      }`}
                    >
                      {v.Vessel_Type}
                    </span>
                    <span className="text-xs text-slate-500">
                      {v.TEU.toLocaleString()} TEU ({v.Container_Count.toLocaleString()} Boxes)
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 mt-1 max-w-xl line-clamp-1">{item.decisionReason}</p>
                </div>
              </div>

              {/* Middle: Resource & Metric Allocation */}
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 bg-slate-50 p-2.5 rounded border border-slate-200 text-xs">
                <div>
                  <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Assigned Berth</div>
                  <div className="font-bold text-blue-600 font-mono">{item.recommendedBerth}</div>
                </div>

                <div>
                  <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Gantry Gang</div>
                  <div className="font-bold text-slate-800">{item.recommendedCranes} STS Cranes</div>
                </div>

                <div>
                  <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Est Turnaround</div>
                  <div className="font-bold text-green-700">{item.estimatedTurnaroundHours}h</div>
                </div>

                <div className="hidden sm:block">
                  <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">AI Confidence</div>
                  <div className="font-bold text-slate-700 font-mono">{item.confidenceScore}%</div>
                </div>
              </div>

              {/* Right: Explain Decision Action */}
              <div className="flex items-center space-x-2 flex-shrink-0">
                <button
                  onClick={() => onExplainDecision(dummyRec)}
                  className="px-3 py-1.5 rounded bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors flex items-center space-x-1.5 cursor-pointer border border-slate-200 shadow-sm"
                >
                  <Eye className="w-3.5 h-3.5 text-slate-500" />
                  <span>Explain Decision</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
