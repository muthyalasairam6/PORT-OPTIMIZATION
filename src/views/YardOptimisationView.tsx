import React, { useState } from "react";
import {
  Boxes,
  Sparkles,
  ArrowRight,
  TrendingDown,
  Compass,
  CheckCircle2,
  AlertCircle,
  Truck,
  MapPin,
  Layers,
} from "lucide-react";
import { YardBlock } from "../types";

interface YardOptimisationViewProps {
  yardBlocks: YardBlock[];
}

export const YardOptimisationView: React.FC<YardOptimisationViewProps> = ({ yardBlocks }) => {
  const [selectedBlock, setSelectedBlock] = useState<YardBlock>(yardBlocks[0]);
  const [containerType, setContainerType] = useState<"Import" | "Export" | "Reefer">("Import");
  const [placedStatus, setPlacedStatus] = useState(false);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded bg-blue-50 border border-blue-200 flex items-center justify-center">
              <Boxes className="w-4 h-4 text-blue-600" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Container Yard Grid & Stacking Heatmap</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time block density, RTG travel distance minimization, and AI placement recommendations
          </p>
        </div>

        <div className="flex items-center space-x-4 text-xs font-semibold text-slate-600">
          <span className="flex items-center"><span className="w-2.5 h-2.5 rounded bg-green-500 mr-1.5" /> &lt;70% Normal</span>
          <span className="flex items-center"><span className="w-2.5 h-2.5 rounded bg-amber-500 mr-1.5" /> 70-85% High</span>
          <span className="flex items-center"><span className="w-2.5 h-2.5 rounded bg-rose-500 mr-1.5" /> &gt;85% Critical</span>
        </div>
      </div>

      {/* AI Container Placement Recommendation Card */}
      <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center space-x-2.5">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <h3 className="font-bold text-sm text-slate-900">AI Container Stacking & Dispatch Recommendation</h3>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-700">
            Optimal Stacking Engine
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 text-xs">
          <div className="bg-slate-50 p-4 rounded border border-slate-200 space-y-2">
            <div className="font-bold text-slate-900">Recommended Block: YD-02 (Export A)</div>
            <div className="text-slate-600 space-y-1">
              <div>✔ <strong className="text-slate-900">Low Congestion:</strong> 42.1% utilization (1,390 free slots)</div>
              <div>✔ <strong className="text-slate-900">Near Destination Route:</strong> 280m to Quay Berth B02</div>
              <div>✔ <strong className="text-slate-900">Fast RTG Dispatch:</strong> Dual-lane straddle carrier access</div>
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded border border-slate-200 flex flex-col justify-between space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] text-slate-400 uppercase font-bold">Standard Route</div>
                <div className="text-sm font-bold text-rose-600 line-through">780 meters</div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
              <div>
                <div className="text-[10px] text-slate-400 uppercase font-bold">Optimised Route</div>
                <div className="text-sm font-bold text-green-700">280 meters</div>
              </div>
              <div className="text-right">
                <div className="text-[10px] text-slate-400 uppercase font-bold">Saved Transit</div>
                <div className="text-xs font-bold text-blue-700">-64.1%</div>
              </div>
            </div>

            <button
              onClick={() => setPlacedStatus(true)}
              className="w-full py-2 rounded bg-[#0f172a] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-colors flex items-center justify-center space-x-1 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{placedStatus ? "Container Routing Enforced" : "Enforce Stacking Route"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Yard Map 10-Block Heatmap Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {yardBlocks.map((b) => {
          let badgeColor = "bg-green-50 text-green-700 border-green-200";
          let borderHover = "hover:border-green-400";
          if (b.utilizationPct > 85) {
            badgeColor = "bg-rose-50 text-rose-700 border-rose-200";
            borderHover = "hover:border-rose-400";
          } else if (b.utilizationPct > 70) {
            badgeColor = "bg-amber-50 text-amber-700 border-amber-200";
            borderHover = "hover:border-amber-400";
          }

          const isSelected = selectedBlock.id === b.id;

          return (
            <div
              key={b.id}
              onClick={() => setSelectedBlock(b)}
              className={`bg-white border rounded-md p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)] transition-all cursor-pointer space-y-3 ${
                isSelected ? "border-blue-600 ring-2 ring-blue-500/30" : `border-slate-200 ${borderHover}`
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-900">{b.id}</span>
                <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded border ${badgeColor}`}>
                  {b.blockType}
                </span>
              </div>

              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Capacity:</span>
                  <span className="text-slate-800 font-mono">{b.capacity.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Occupied:</span>
                  <span className="text-slate-800 font-mono font-semibold">{b.occupied.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Free Space:</span>
                  <span className="text-green-700 font-mono font-semibold">
                    {(b.capacity - b.occupied).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Quay Distance:</span>
                  <span className="text-slate-800 font-mono">{b.distanceToBerthM}m</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Gate Distance:</span>
                  <span className="text-slate-800 font-mono">{b.distanceToGateM}m</span>
                </div>
              </div>

              {/* Utilisation Bar */}
              <div>
                <div className="flex justify-between text-[11px] font-bold mb-1">
                  <span className="text-slate-400">Density</span>
                  <span
                    className={
                      b.utilizationPct > 85 ? "text-rose-600" : b.utilizationPct > 70 ? "text-amber-600" : "text-green-600"
                    }
                  >
                    {b.utilizationPct}%
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      b.utilizationPct > 85 ? "bg-rose-500" : b.utilizationPct > 70 ? "bg-amber-500" : "bg-green-500"
                    }`}
                    style={{ width: `${b.utilizationPct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
