import React, { useState } from "react";
import {
  X,
  RefreshCw,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  TrendingDown,
  TrendingUp,
  Cpu,
  Clock,
  DollarSign,
  Leaf,
  Layers,
  Sparkles,
} from "lucide-react";
import { ReOptimizationDisruption, ReOptimizationResult } from "../services/optimizationEngine";
import { AIRecommendation } from "../types";

interface ReOptimizationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRunReoptimization: (disruption: ReOptimizationDisruption) => ReOptimizationResult;
  onApplyPlan: (result: ReOptimizationResult) => void;
}

export const ReOptimizationModal: React.FC<ReOptimizationModalProps> = ({
  isOpen,
  onClose,
  onRunReoptimization,
  onApplyPlan,
}) => {
  const [selectedDisruptionType, setSelectedDisruptionType] = useState<ReOptimizationDisruption["type"]>("crane_breakdown");
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<ReOptimizationResult | null>(null);

  if (!isOpen) return null;

  const disruptions: ReOptimizationDisruption[] = [
    {
      type: "crane_breakdown",
      title: "STS Crane CR-04 Electrical Trip & Gantry Failure",
      affectedId: "CR-04 (Berth 02)",
      severity: "High",
      description: "Hoisting motor trip halts container moves for Panamax VESSEL_0031. Immediate crane reassignment needed.",
    },
    {
      type: "heavy_storm",
      title: "Sudden Tropical Storm / 45-Knot Gale Warning",
      affectedId: "Outer Basin Berths",
      severity: "Critical",
      description: "Severe wind shear exceeds safe gantry threshold. Outer quay operations restricted; inland yard transfers prioritized.",
    },
    {
      type: "ship_delay",
      title: "ULCV VESSEL_0012 Channel ETA Delayed by 3.5 Hours",
      affectedId: "VESSEL_0012",
      severity: "Medium",
      description: "Tide window missed. Berth 01 reserved slot is empty; reallocate cranes to clear waiting Feeder vessels.",
    },
    {
      type: "yard_capacity_surge",
      title: "Yard Block YD-07 Exceeds 92% Capacity Threshold",
      affectedId: "YD-07 (Import C)",
      severity: "Critical",
      description: "Stacking limits reached. RTG haulers unable to drop containers without dual-handling moves.",
    },
  ];

  const handleSimulate = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const selected = disruptions.find((d) => d.type === selectedDisruptionType)!;
      const res = onRunReoptimization(selected);
      setResult(res);
      setIsProcessing(false);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-md w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl text-slate-900 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded bg-blue-50 border border-blue-200 flex items-center justify-center">
              <RefreshCw className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <h2 className="font-bold text-base text-slate-900">Dynamic Re-Optimisation Engine</h2>
              <p className="text-xs text-slate-500">Rapid event disruption simulation & automated resource re-allocation</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">
          {/* Step Sequence Flow Indicator */}
          <div className="bg-slate-50 p-3 rounded border border-slate-200">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 overflow-x-auto">
              <span className="text-rose-700 flex items-center space-x-1">
                <span>1. Disruption Detected</span>
              </span>
              <ArrowRight className="w-3 h-3 text-slate-400" />
              <span className="text-amber-700">2. Impact Analysis</span>
              <ArrowRight className="w-3 h-3 text-slate-400" />
              <span className="text-blue-700">3. Recalculate LP</span>
              <ArrowRight className="w-3 h-3 text-slate-400" />
              <span className="text-slate-800">4. Reallocate</span>
              <ArrowRight className="w-3 h-3 text-slate-400" />
              <span className="text-green-700">5. Apply Plan</span>
            </div>
          </div>

          {/* Disruption Selection */}
          <div>
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
              Select Trigger Disruption Event
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {disruptions.map((d) => (
                <button
                  key={d.type}
                  onClick={() => {
                    setSelectedDisruptionType(d.type);
                    setResult(null);
                  }}
                  className={`p-3.5 rounded text-left border transition-all cursor-pointer ${
                    selectedDisruptionType === d.type
                      ? "bg-blue-50/60 border-blue-500 shadow-sm ring-1 ring-blue-500"
                      : "bg-white border-slate-200 hover:bg-slate-50 text-slate-600"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs text-slate-900">{d.title}</span>
                    <span
                      className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded border ${
                        d.severity === "Critical"
                          ? "bg-rose-50 text-rose-700 border-rose-200"
                          : d.severity === "High"
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-blue-50 text-blue-700 border-blue-200"
                      }`}
                    >
                      {d.severity}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-2">{d.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Action Button */}
          {!result && (
            <div className="text-center pt-2">
              <button
                onClick={handleSimulate}
                disabled={isProcessing}
                className="px-6 py-2.5 rounded bg-[#0f172a] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-all flex items-center space-x-2 mx-auto cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${isProcessing ? "animate-spin" : ""}`} />
                <span>{isProcessing ? "Recalculating Multi-Objective Schedule..." : "RE-OPTIMISE NOW"}</span>
              </button>
            </div>
          )}

          {/* Results Comparison View */}
          {result && (
            <div className="space-y-4 animate-in fade-in duration-300">
              <div className="border border-slate-200 rounded overflow-hidden bg-white">
                <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center justify-between">
                  <span>BEFORE vs AFTER RE-OPTIMISATION COMPARISON</span>
                  <span className="text-green-700 font-mono text-[11px]">Solver Latency: 142ms</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-slate-100 p-3 gap-y-3">
                  <div className="px-2">
                    <div className="text-[10px] text-slate-400 uppercase font-bold">Avg Waiting Time</div>
                    <div className="flex items-baseline space-x-2 mt-1">
                      <span className="text-xs text-rose-600 line-through">{result.oldSchedule.avgWaitingTimeHours}h</span>
                      <span className="text-sm font-bold text-green-700">{result.newSchedule.avgWaitingTimeHours}h</span>
                    </div>
                    <div className="text-[10px] text-green-700 flex items-center font-medium mt-0.5">
                      <TrendingDown className="w-3 h-3 mr-0.5" />
                      <span>{-(result.oldSchedule.avgWaitingTimeHours - result.newSchedule.avgWaitingTimeHours).toFixed(1)}h improvement</span>
                    </div>
                  </div>

                  <div className="px-2">
                    <div className="text-[10px] text-slate-400 uppercase font-bold">Turnaround Time</div>
                    <div className="flex items-baseline space-x-2 mt-1">
                      <span className="text-xs text-rose-600 line-through">{result.oldSchedule.avgTurnaroundHours}h</span>
                      <span className="text-sm font-bold text-green-700">{result.newSchedule.avgTurnaroundHours}h</span>
                    </div>
                    <div className="text-[10px] text-green-700 flex items-center font-medium mt-0.5">
                      <TrendingDown className="w-3 h-3 mr-0.5" />
                      <span>{-(result.oldSchedule.avgTurnaroundHours - result.newSchedule.avgTurnaroundHours).toFixed(1)}h faster</span>
                    </div>
                  </div>

                  <div className="px-2">
                    <div className="text-[10px] text-slate-400 uppercase font-bold">Cost Score</div>
                    <div className="flex items-baseline space-x-2 mt-1">
                      <span className="text-xs text-rose-600 line-through">{result.oldSchedule.totalCostScore}</span>
                      <span className="text-sm font-bold text-green-700">{result.newSchedule.totalCostScore}</span>
                    </div>
                    <div className="text-[10px] text-green-700 flex items-center font-medium mt-0.5">
                      <TrendingDown className="w-3 h-3 mr-0.5" />
                      <span>-9.2% demurrage cut</span>
                    </div>
                  </div>

                  <div className="px-2">
                    <div className="text-[10px] text-slate-400 uppercase font-bold">Crane Utilisation</div>
                    <div className="flex items-baseline space-x-2 mt-1">
                      <span className="text-xs text-slate-400">{result.oldSchedule.craneUtilPct}%</span>
                      <span className="text-sm font-bold text-blue-600">{result.newSchedule.craneUtilPct}%</span>
                    </div>
                    <div className="text-[10px] text-blue-600 flex items-center font-medium mt-0.5">
                      <TrendingUp className="w-3 h-3 mr-0.5" />
                      <span>+5.1% efficiency</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Log */}
              <div className="bg-slate-900 p-3.5 rounded text-[11px] font-mono space-y-1 text-slate-300">
                <div className="text-[10px] text-slate-400 font-bold uppercase mb-1">Execution Event Log</div>
                {result.actionLog.map((log, i) => (
                  <div key={i} className="text-slate-300">
                    <span className="text-blue-400">›</span> {log}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded bg-white hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
          >
            Close
          </button>

          {result && (
            <button
              onClick={() => {
                onApplyPlan(result);
                onClose();
              }}
              className="px-5 py-2 rounded bg-green-600 hover:bg-green-700 text-white text-xs font-bold shadow-sm transition-all flex items-center space-x-1.5 cursor-pointer uppercase tracking-wider"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>APPLY OPTIMISED PLAN</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
