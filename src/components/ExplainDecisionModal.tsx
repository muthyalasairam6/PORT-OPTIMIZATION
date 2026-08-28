import React from "react";
import { X, Sparkles, CheckCircle2, TrendingDown, TrendingUp, ShieldCheck, HelpCircle } from "lucide-react";
import { AIRecommendation } from "../types";

interface ExplainDecisionModalProps {
  isOpen: boolean;
  onClose: () => void;
  recommendation: AIRecommendation | null;
}

export const ExplainDecisionModal: React.FC<ExplainDecisionModalProps> = ({
  isOpen,
  onClose,
  recommendation,
}) => {
  if (!isOpen || !recommendation) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-md w-full max-w-xl shadow-2xl text-slate-900 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded bg-blue-50 border border-blue-200 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-slate-900">Explainable AI (XAI) Decision Breakdown</h2>
              <p className="text-[11px] text-slate-500">Mathematical justification and constraint optimization weights</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 text-xs">
          {/* Section 1: Recommendation */}
          <div className="bg-slate-50 p-4 rounded border border-slate-200 space-y-1.5">
            <div className="text-[10px] uppercase font-bold text-blue-600 tracking-wider">
              1. Recommendation (Action Directive)
            </div>
            <div className="font-bold text-sm text-slate-900">{recommendation.title}</div>
            <p className="text-slate-600 leading-relaxed">{recommendation.recommendation}</p>
          </div>

          {/* Section 2: Why? */}
          <div className="bg-slate-50 p-4 rounded border border-slate-200 space-y-1.5">
            <div className="text-[10px] uppercase font-bold text-amber-700 tracking-wider">
              2. Rationale (Causal Influencing Factors)
            </div>
            <p className="text-slate-600 leading-relaxed">{recommendation.reason}</p>
          </div>

          {/* Section 3: Expected Impact */}
          <div className="bg-slate-50 p-4 rounded border border-slate-200 space-y-2">
            <div className="text-[10px] uppercase font-bold text-green-700 tracking-wider">
              3. Expected Impact (Estimated Differential)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
              <div className="bg-white p-2.5 rounded border border-slate-200">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Waiting Time</div>
                <div className="text-xs font-bold text-green-700 flex items-center mt-0.5">
                  <TrendingDown className="w-3 h-3 mr-1" />
                  <span>{recommendation.expectedImpact.waitingTimeDiffHours} Hours</span>
                </div>
              </div>

              <div className="bg-white p-2.5 rounded border border-slate-200">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Turnaround</div>
                <div className="text-xs font-bold text-green-700 flex items-center mt-0.5">
                  <TrendingDown className="w-3 h-3 mr-1" />
                  <span>{recommendation.expectedImpact.turnaroundDiffHours} Hours</span>
                </div>
              </div>

              <div className="bg-white p-2.5 rounded border border-slate-200">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Cost Impact</div>
                <div className="text-xs font-bold text-green-700 flex items-center mt-0.5">
                  <TrendingDown className="w-3 h-3 mr-1" />
                  <span>-{recommendation.expectedImpact.costReductionPct}%</span>
                </div>
              </div>

              <div className="bg-white p-2.5 rounded border border-slate-200">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Throughput</div>
                <div className="text-xs font-bold text-blue-600 flex items-center mt-0.5">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  <span>+{recommendation.expectedImpact.throughputGainPct}%</span>
                </div>
              </div>

              <div className="bg-white p-2.5 rounded border border-slate-200 col-span-2 sm:col-span-2">
                <div className="text-[10px] text-slate-400 font-bold uppercase">CO₂ Avoidance</div>
                <div className="text-xs font-bold text-teal-700 flex items-center mt-0.5">
                  <TrendingDown className="w-3 h-3 mr-1" />
                  <span>-{recommendation.expectedImpact.co2ReductionKg} kg CO₂</span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Confidence */}
          <div className="flex items-center justify-between px-4 py-3 bg-slate-50 rounded border border-slate-200">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <span className="text-slate-700 font-semibold">Model Confidence Score:</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-blue-700 font-mono text-sm">
                {recommendation.confidenceScore}% ({recommendation.confidence})
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded bg-[#0f172a] hover:bg-blue-600 text-xs font-bold uppercase tracking-wider text-white transition-colors cursor-pointer"
          >
            Acknowledge & Close
          </button>
        </div>
      </div>
    </div>
  );
};
