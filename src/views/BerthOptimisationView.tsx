import React, { useState } from "react";
import {
  Layers,
  Ship,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowRight,
  Maximize2,
  RefreshCw,
  Compass,
} from "lucide-react";
import { BerthInfo, PortRecord } from "../types";
import { OptimizationEngine } from "../services/optimizationEngine";

interface BerthOptimisationViewProps {
  berths: BerthInfo[];
  records: PortRecord[];
  optimizationEngine: OptimizationEngine;
}

export const BerthOptimisationView: React.FC<BerthOptimisationViewProps> = ({
  berths,
  records,
  optimizationEngine,
}) => {
  const [activeBerths, setActiveBerths] = useState<BerthInfo[]>(berths);
  const [allocationLog, setAllocationLog] = useState<string[]>([]);
  const [isAllocating, setIsAllocating] = useState(false);

  const handleAutoAllocate = () => {
    setIsAllocating(true);
    setTimeout(() => {
      const topVessels = records.slice(0, 6);
      const allocations = optimizationEngine.allocateBerths(topVessels, activeBerths);

      const updated = activeBerths.map((b) => {
        const match = allocations.find((a) => a.berthId === b.id);
        if (match) {
          return {
            ...b,
            status: "Occupied" as const,
            currentVesselId: match.vesselId,
            occupancyPct: Math.round(75 + Math.random() * 20),
          };
        }
        return b;
      });

      setActiveBerths(updated);
      setAllocationLog(
        allocations.map((a) => `Allocated ${a.vesselId} -> ${a.berthId} (${a.compatibilityScore}% fit score). ${a.reason}`)
      );
      setIsAllocating(false);
    }, 600);
  };

  const timelineHours = ["00:00", "04:00", "08:00", "12:00", "16:00", "20:00", "24:00"];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded bg-blue-50 border border-blue-200 flex items-center justify-center">
              <Layers className="w-4 h-4 text-blue-600" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Berth Allocation & Quay Timeline</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Visual Gantt timeline, draft & LOA compatibility checking and AI auto-allocation
          </p>
        </div>

        <button
          onClick={handleAutoAllocate}
          disabled={isAllocating}
          className="px-4 py-2 rounded bg-[#0f172a] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-all flex items-center space-x-2 cursor-pointer"
        >
          <Sparkles className={`w-4 h-4 ${isAllocating ? "animate-spin" : ""}`} />
          <span>{isAllocating ? "Calculating Fit..." : "Auto Allocate Berths"}</span>
        </button>
      </div>

      {/* Horizontal Gantt / Timeline Display */}
      <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-5">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-700">BERTH TIMELINE & GANTRY OCCUPANCY (24-HOUR WINDOW)</div>
          <div className="flex items-center space-x-4 text-xs font-semibold">
            <div className="flex items-center space-x-1.5 text-slate-600">
              <span className="w-2.5 h-2.5 rounded bg-green-500" />
              <span>Available</span>
            </div>
            <div className="flex items-center space-x-1.5 text-slate-600">
              <span className="w-2.5 h-2.5 rounded bg-blue-600" />
              <span>Occupied</span>
            </div>
          </div>
        </div>

        {/* Timeline Header Hours */}
        <div className="grid grid-cols-12 text-[10px] text-slate-400 font-mono pl-36 pr-4">
          {timelineHours.map((h, i) => (
            <div key={i} className="col-span-2 text-left">
              {h}
            </div>
          ))}
        </div>

        {/* Berth Rows */}
        <div className="space-y-3">
          {activeBerths.map((b) => (
            <div
              key={b.id}
              className="flex items-center space-x-4 bg-slate-50 p-3.5 rounded border border-slate-200 hover:border-slate-300 transition-all"
            >
              {/* Berth Metadata Column */}
              <div className="w-32 flex-shrink-0 space-y-0.5">
                <div className="font-bold text-xs text-slate-900">{b.id}</div>
                <div className="text-[10px] text-slate-500 font-mono">
                  {b.length_m}m LOA • {b.depth_m}m Draft
                </div>
                <div className="text-[9px] uppercase font-bold text-blue-700">Max: {b.maxVesselType}</div>
              </div>

              {/* Gantt Bar Visualization */}
              <div className="flex-1 h-10 bg-white rounded overflow-hidden border border-slate-200 relative flex items-center px-3">
                {b.status === "Occupied" ? (
                  <div
                    className="absolute left-0 top-0 bottom-0 bg-[#0f172a] rounded-r flex items-center px-3 text-white text-xs font-bold shadow-xs"
                    style={{ width: `${Math.max(40, b.occupancyPct)}%` }}
                  >
                    <Ship className="w-3.5 h-3.5 mr-2 flex-shrink-0 text-blue-400" />
                    <span className="truncate">{b.currentVesselId || "VESSEL_0012"} (Active Cargo Operation)</span>
                  </div>
                ) : (
                  <div className="text-xs text-green-700 font-semibold flex items-center">
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-green-600" />
                    <span>AVAILABLE FOR DISPATCH</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Allocation Log Stream */}
      {allocationLog.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded p-4 space-y-2 text-xs font-mono text-white">
          <div className="text-[10px] uppercase font-bold text-blue-400 flex items-center space-x-1.5">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>AI Auto-Allocation Results</span>
          </div>
          <div className="space-y-1 text-slate-300">
            {allocationLog.map((log, i) => (
              <div key={i} className="flex items-start space-x-1.5">
                <span className="text-green-400">✔</span>
                <span>{log}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
