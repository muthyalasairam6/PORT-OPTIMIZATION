import React, { useState, useEffect } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Layers,
  Ship,
  Cpu,
  Boxes,
  Truck,
  TrendingDown,
  TrendingUp,
  Clock,
  Sparkles,
  MapPin,
} from "lucide-react";
import { BerthInfo, CraneInfo, YardBlock } from "../types";
import { BerthProximityMapD3, SimulatedShip } from "../components/BerthProximityMapD3";

interface DigitalTwinViewProps {
  berths: BerthInfo[];
  cranes: CraneInfo[];
  yardBlocks: YardBlock[];
}

export const DigitalTwinView: React.FC<DigitalTwinViewProps> = ({
  berths,
  cranes,
  yardBlocks,
}) => {
  const [currentHour, setCurrentHour] = useState(8);
  const [isPlaying, setIsPlaying] = useState(false);
  const [strategyMode, setStrategyMode] = useState<"optimised" | "current">("optimised");
  const [selectedShip, setSelectedShip] = useState<SimulatedShip | null>(null);

  useEffect(() => {
    let timer: any;
    if (isPlaying) {
      timer = setInterval(() => {
        setCurrentHour((prev) => (prev >= 23 ? 0 : prev + 1));
      }, 1200);
    }
    return () => clearInterval(timer);
  }, [isPlaying]);

  // Derived metrics dynamically as the timeline scrubber moves
  const hourFactor = Math.sin((currentHour / 24) * Math.PI * 2);
  const activeShipsCount = Math.min(6, Math.max(2, Math.round(4 + hourFactor * 2)));
  const waitQueueCount = strategyMode === "optimised" ? Math.max(1, Math.round(2 + hourFactor)) : Math.max(3, Math.round(5 + hourFactor * 2));
  const avgTurnaroundSim = strategyMode === "optimised" ? (13.4 + hourFactor * 1.5).toFixed(1) : (18.2 + hourFactor * 2.8).toFixed(1);
  const yardUtilSim = Math.min(94, Math.max(45, Math.round(70 + hourFactor * 15)));
  const costSim = strategyMode === "optimised" ? Math.round(44 + hourFactor * 8) : Math.round(68 + hourFactor * 14);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded bg-blue-50 border border-blue-200 flex items-center justify-center">
              <Layers className="w-4 h-4 text-blue-600" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Terminal Digital Twin & Simulation Playback</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            24-hour continuous operations simulation: quay berths, STS gantry cycles, and yard stacking
          </p>
        </div>

        {/* Strategy Switcher */}
        <div className="flex items-center bg-slate-100 p-1 rounded border border-slate-200">
          <button
            onClick={() => setStrategyMode("optimised")}
            className={`px-3 py-1.5 rounded text-xs font-bold transition-all cursor-pointer ${
              strategyMode === "optimised"
                ? "bg-[#0f172a] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Optimised AI Strategy
          </button>
          <button
            onClick={() => setStrategyMode("current")}
            className={`px-3 py-1.5 rounded text-xs font-bold transition-all cursor-pointer ${
              strategyMode === "current"
                ? "bg-white text-slate-900 shadow-xs border border-slate-200"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Unoptimised Baseline
          </button>
        </div>
      </div>

      {/* Timeline Controls & Scrubber */}
      <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-10 h-10 rounded bg-[#0f172a] hover:bg-blue-600 text-white flex items-center justify-center shadow-xs transition-colors cursor-pointer"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
            <button
              onClick={() => {
                setIsPlaying(false);
                setCurrentHour(0);
              }}
              className="p-2.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer border border-slate-200"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <div className="font-mono text-sm font-bold text-blue-700">
              {String(currentHour).padStart(2, "0")}:00 hrs
            </div>
          </div>

          <div className="flex items-center space-x-4 text-xs font-semibold">
            <div className="text-slate-600">
              Active Berths: <span className="text-blue-700 font-bold">{activeShipsCount} / 6</span>
            </div>
            <div className="text-slate-600">
              Anchorage Queue: <span className="text-amber-700 font-bold">{waitQueueCount} Ships</span>
            </div>
            <div className="text-slate-600">
              Cost Index: <span className="text-green-700 font-bold">{costSim} pts</span>
            </div>
          </div>
        </div>

        {/* Scrubber slider */}
        <input
          type="range"
          min={0}
          max={23}
          value={currentHour}
          onChange={(e) => setCurrentHour(Number(e.target.value))}
          className="w-full accent-blue-600"
        />

        <div className="flex justify-between text-[10px] text-slate-400 font-mono">
          <span>00:00 Night</span>
          <span>06:00 Morning</span>
          <span>12:00 Midday Peak</span>
          <span>18:00 Evening Shift</span>
          <span>23:00 Night</span>
        </div>
      </div>

      {/* D3-Based Interactive Map: Real-Time Ship Proximity to Berths */}
      <BerthProximityMapD3
        berths={berths}
        currentHour={currentHour}
        strategyMode={strategyMode}
        onSelectShip={setSelectedShip}
      />

      {/* Visual Terminal Layout Simulation Canvas */}
      <div className="bg-slate-50 border border-slate-200 rounded-md p-6 shadow-inner space-y-6">
        <div className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center justify-between">
          <span>Terminal Quay & Yard Spatial Layout Simulation</span>
          <span className="text-[11px] font-mono text-blue-700">Strategy: {strategyMode.toUpperCase()}</span>
        </div>

        {/* 1. Sea & Berthing Quay (Top) */}
        <div className="bg-white border border-slate-200 rounded p-4 space-y-3 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-900">
            <div className="flex items-center space-x-2">
              <Ship className="w-4 h-4 text-blue-600" />
              <span>Quay Berths (B01 - B06) & STS Cranes</span>
            </div>
            <span className="text-[11px] text-slate-500 font-mono">Water Depth: 16.0m</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {berths.map((b, i) => {
              const isOccupied = i < activeShipsCount;
              return (
                <div
                  key={b.id}
                  className={`p-3 rounded border transition-all text-center space-y-1.5 ${
                    isOccupied
                      ? "bg-blue-50/60 border-blue-200 text-slate-900"
                      : "bg-slate-50 border-slate-200 text-slate-500"
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900">{b.id}</div>
                  {isOccupied ? (
                    <>
                      <div className="text-[11px] font-bold text-blue-700 truncate">
                        VESSEL_{100 + i * 14}
                      </div>
                      <div className="text-[10px] text-slate-500">2 STS Cranes Active</div>
                    </>
                  ) : (
                    <div className="text-[11px] text-green-700 font-bold py-2">Available</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. Container Yard Stacking Grid (Middle) */}
        <div className="bg-white border border-slate-200 rounded p-4 space-y-3 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-900">
            <div className="flex items-center space-x-2">
              <Boxes className="w-4 h-4 text-amber-600" />
              <span>Container Yard Blocks (YD-01 - YD-10)</span>
            </div>
            <span className="text-[11px] text-slate-500 font-mono">Simulated Density: {yardUtilSim}%</span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {yardBlocks.map((b) => (
              <div
                key={b.id}
                className="bg-slate-50 p-2.5 rounded border border-slate-200 text-center space-y-1"
              >
                <div className="text-[10px] font-bold text-slate-700">{b.id}</div>
                <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full"
                    style={{ width: `${Math.min(95, yardUtilSim + (b.id === "YD-04" ? 12 : -6))}%` }}
                  />
                </div>
                <div className="text-[9px] text-slate-500 font-mono">
                  {Math.min(95, yardUtilSim + (b.id === "YD-04" ? 12 : -6))}%
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Gate Entrance (Bottom) */}
        <div className="bg-white border border-slate-200 rounded p-3 flex items-center justify-between text-xs shadow-xs">
          <div className="flex items-center space-x-2 text-slate-900 font-bold">
            <Truck className="w-4 h-4 text-blue-600" />
            <span>Terminal Gates 1 - 4 & Truck Inbound Queue</span>
          </div>
          <div className="text-slate-600 font-mono text-xs">
            Flow Rate: <span className="text-green-700 font-bold">38 Trucks/hr</span>
          </div>
        </div>
      </div>
    </div>
  );
};
