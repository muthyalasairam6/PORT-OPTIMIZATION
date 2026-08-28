import React, { useState } from "react";
import {
  Sliders,
  Sparkles,
  TrendingDown,
  TrendingUp,
  RefreshCw,
  Zap,
  Play,
  RotateCcw,
  Layers,
  Leaf,
  DollarSign,
  Clock,
  Cpu,
  Boxes,
  CloudLightning,
  Wind,
  AlertTriangle,
  Anchor,
  Gauge,
  CheckCircle2,
} from "lucide-react";
import { WeatherCondition } from "../types";
import { OptimizationEngine, SimulationScenario } from "../services/optimizationEngine";

interface WhatIfSimulatorViewProps {
  optimizationEngine: OptimizationEngine;
}

export const WhatIfSimulatorView: React.FC<WhatIfSimulatorViewProps> = ({ optimizationEngine }) => {
  const [scenario, setScenario] = useState<SimulationScenario>({
    activeCranes: 8,
    activeTrucks: 40,
    yardCapacityPct: 72,
    vesselArrivalSurgePct: 0,
    weather: "Normal",
    severeWeather: false,
    craneProductivity: 32,
    equipmentAvailabilityPct: 92,
  });

  const result = optimizationEngine.runWhatIfSimulation(scenario);

  const toggleSevereWeather = () => {
    setScenario((prev) => {
      const nextSevere = !prev.severeWeather;
      return {
        ...prev,
        severeWeather: nextSevere,
        // If enabling severe weather and weather was normal, adjust to storm condition
        weather: nextSevere && prev.weather === "Normal" ? "Storm" : prev.weather,
      };
    });
  };

  const applyPreset = (name: string) => {
    if (name === "surge") {
      setScenario({
        activeCranes: 8,
        activeTrucks: 55,
        yardCapacityPct: 88,
        vesselArrivalSurgePct: 35,
        weather: "Normal",
        severeWeather: false,
        craneProductivity: 34,
        equipmentAvailabilityPct: 95,
      });
    } else if (name === "monsoon") {
      setScenario({
        activeCranes: 6,
        activeTrucks: 25,
        yardCapacityPct: 82,
        vesselArrivalSurgePct: 10,
        weather: "Storm",
        severeWeather: true,
        craneProductivity: 24,
        equipmentAvailabilityPct: 80,
      });
    } else if (name === "crane_outage") {
      setScenario({
        activeCranes: 4,
        activeTrucks: 35,
        yardCapacityPct: 78,
        vesselArrivalSurgePct: 0,
        weather: "Normal",
        severeWeather: false,
        craneProductivity: 26,
        equipmentAvailabilityPct: 65,
      });
    } else if (name === "green_eco") {
      setScenario({
        activeCranes: 7,
        activeTrucks: 30,
        yardCapacityPct: 65,
        vesselArrivalSurgePct: -15,
        weather: "Normal",
        severeWeather: false,
        craneProductivity: 36,
        equipmentAvailabilityPct: 98,
      });
    }
  };

  const resetToDefault = () => {
    setScenario({
      activeCranes: 8,
      activeTrucks: 40,
      yardCapacityPct: 72,
      vesselArrivalSurgePct: 0,
      weather: "Normal",
      severeWeather: false,
      craneProductivity: 32,
      equipmentAvailabilityPct: 92,
    });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded bg-blue-50 border border-blue-200 flex items-center justify-center">
              <Sliders className="w-4 h-4 text-blue-600" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Scenario & "What-If" Operational Simulator</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Simulate operational shifts, weather disruptions, equipment breakdowns, and capacity surges
          </p>
        </div>

        <button
          onClick={resetToDefault}
          className="px-4 py-2 rounded bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-slate-200 shadow-xs transition-colors flex items-center space-x-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Defaults</span>
        </button>
      </div>

      {/* Severe Weather Interactive Banner / Toggle */}
      <div
        className={`border rounded-md p-4 transition-all ${
          scenario.severeWeather
            ? "bg-slate-900 border-rose-500/50 shadow-md text-white"
            : "bg-slate-50 border-slate-200 text-slate-900"
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center space-x-3.5">
            <div
              className={`p-2.5 rounded-md flex-shrink-0 ${
                scenario.severeWeather
                  ? "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                  : "bg-white text-slate-600 border border-slate-200"
              }`}
            >
              <CloudLightning className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-sm">Severe Weather Simulation Mode</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${
                    scenario.severeWeather
                      ? "bg-rose-500/30 text-rose-300 border-rose-400/40"
                      : "bg-slate-200 text-slate-600 border-slate-300"
                  }`}
                >
                  {scenario.severeWeather ? "Severe Weather Enabled" : "Clear Weather Standard"}
                </span>
              </div>
              <p
                className={`text-xs mt-1 leading-relaxed ${
                  scenario.severeWeather ? "text-slate-300" : "text-slate-500"
                }`}
              >
                Simulates tropical gale/cyclonic conditions with{" "}
                <span className={scenario.severeWeather ? "font-bold text-rose-300" : "font-bold text-slate-700"}>
                  -35% crane efficiency
                </span>{" "}
                due to trolley wind-stops and{" "}
                <span className={scenario.severeWeather ? "font-bold text-amber-300" : "font-bold text-slate-700"}>
                  +42% extended berth occupancy times
                </span>{" "}
                from mooring surge and safety dwell protocols.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3 flex-shrink-0 self-end md:self-center">
            <button
              onClick={toggleSevereWeather}
              className={`px-4 py-2 rounded-md font-bold text-xs shadow-sm transition-all cursor-pointer flex items-center space-x-2 ${
                scenario.severeWeather
                  ? "bg-rose-600 hover:bg-rose-500 text-white ring-2 ring-rose-400/30"
                  : "bg-[#0f172a] hover:bg-blue-600 text-white"
              }`}
            >
              <Wind className="w-3.5 h-3.5" />
              <span>{scenario.severeWeather ? "Deactivate Severe Weather" : "Simulate Severe Weather"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Preset Scenarios Buttons */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => applyPreset("surge")}
          className="px-3.5 py-1.5 rounded bg-white border border-slate-200 hover:border-blue-500 text-slate-800 text-xs font-bold shadow-xs transition-all cursor-pointer flex items-center space-x-1.5"
        >
          <Zap className="w-3.5 h-3.5 text-amber-500" />
          <span>Preset: +35% Peak Vessel Surge</span>
        </button>

        <button
          onClick={() => applyPreset("monsoon")}
          className={`px-3.5 py-1.5 rounded border text-xs font-bold shadow-xs transition-all cursor-pointer flex items-center space-x-1.5 ${
            scenario.severeWeather
              ? "bg-rose-50 border-rose-300 text-rose-800 ring-1 ring-rose-200"
              : "bg-white border-slate-200 hover:border-blue-500 text-slate-800"
          }`}
        >
          <CloudLightning className="w-3.5 h-3.5 text-rose-600" />
          <span>Preset: Severe Monsoon Storm (High Wind & Berth Surge)</span>
        </button>

        <button
          onClick={() => applyPreset("crane_outage")}
          className="px-3.5 py-1.5 rounded bg-white border border-slate-200 hover:border-blue-500 text-slate-800 text-xs font-bold shadow-xs transition-all cursor-pointer flex items-center space-x-1.5"
        >
          <Zap className="w-3.5 h-3.5 text-rose-600" />
          <span>Preset: Severe Crane Outage (50% Fleet)</span>
        </button>

        <button
          onClick={() => applyPreset("green_eco")}
          className="px-3.5 py-1.5 rounded bg-white border border-slate-200 hover:border-blue-500 text-slate-800 text-xs font-bold shadow-xs transition-all cursor-pointer flex items-center space-x-1.5"
        >
          <Leaf className="w-3.5 h-3.5 text-green-600" />
          <span>Preset: Green Eco-Port Target</span>
        </button>
      </div>

      {/* Interactive Controls Panel */}
      <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            SIMULATION SLIDERS & PARAMETERS
          </div>
          {scenario.severeWeather && (
            <div className="text-[11px] font-bold text-rose-600 flex items-center space-x-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Weather Derating Active (-35% Crane Efficiency)</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-xs">
          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span className="text-slate-500">Active STS Cranes</span>
              <span className="text-blue-700 font-bold">{scenario.activeCranes} Cranes</span>
            </div>
            <input
              type="range"
              min={2}
              max={12}
              value={scenario.activeCranes}
              onChange={(e) => setScenario({ ...scenario, activeCranes: Number(e.target.value) })}
              className="w-full accent-blue-600"
            />
          </div>

          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span className="text-slate-500">Active Gate Trucks</span>
              <span className="text-blue-700 font-bold">{scenario.activeTrucks} Trucks</span>
            </div>
            <input
              type="range"
              min={10}
              max={80}
              value={scenario.activeTrucks}
              onChange={(e) => setScenario({ ...scenario, activeTrucks: Number(e.target.value) })}
              className="w-full accent-blue-600"
            />
          </div>

          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span className="text-slate-500">Yard Capacity Density</span>
              <span className="text-amber-700 font-bold">{scenario.yardCapacityPct}%</span>
            </div>
            <input
              type="range"
              min={40}
              max={98}
              value={scenario.yardCapacityPct}
              onChange={(e) => setScenario({ ...scenario, yardCapacityPct: Number(e.target.value) })}
              className="w-full accent-amber-500"
            />
          </div>

          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span className="text-slate-500">Vessel Arrival Surge</span>
              <span className={scenario.vesselArrivalSurgePct > 0 ? "text-rose-600 font-bold" : "text-green-700 font-bold"}>
                {scenario.vesselArrivalSurgePct > 0 ? `+${scenario.vesselArrivalSurgePct}%` : `${scenario.vesselArrivalSurgePct}%`}
              </span>
            </div>
            <input
              type="range"
              min={-30}
              max={60}
              value={scenario.vesselArrivalSurgePct}
              onChange={(e) => setScenario({ ...scenario, vesselArrivalSurgePct: Number(e.target.value) })}
              className="w-full accent-blue-600"
            />
          </div>

          <div>
            <label className="text-slate-700 font-bold block mb-1">Simulated Weather</label>
            <select
              value={scenario.weather}
              onChange={(e) => setScenario({ ...scenario, weather: e.target.value as WeatherCondition })}
              className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-slate-900 focus:outline-none focus:border-blue-500"
            >
              <option value="Normal">Normal Clear</option>
              <option value="Rain">Light Rain</option>
              <option value="Heavy Rain">Heavy Monsoon</option>
              <option value="Storm">Gale / Tropical Cyclone</option>
            </select>
          </div>

          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span className="text-slate-500">Crane Productivity Base</span>
              <span className="text-slate-900 font-bold">
                {scenario.craneProductivity} moves/h
                {scenario.severeWeather && (
                  <span className="text-rose-600 font-bold ml-1">
                    (Eff: {(scenario.craneProductivity * 0.65).toFixed(1)})
                  </span>
                )}
              </span>
            </div>
            <input
              type="range"
              min={18}
              max={42}
              value={scenario.craneProductivity}
              onChange={(e) => setScenario({ ...scenario, craneProductivity: Number(e.target.value) })}
              className="w-full accent-green-600"
            />
          </div>

          <div>
            <div className="flex justify-between font-semibold mb-1">
              <span className="text-slate-500">Equipment Availability</span>
              <span className="text-slate-900 font-bold">{scenario.equipmentAvailabilityPct}%</span>
            </div>
            <input
              type="range"
              min={50}
              max={100}
              value={scenario.equipmentAvailabilityPct}
              onChange={(e) => setScenario({ ...scenario, equipmentAvailabilityPct: Number(e.target.value) })}
              className="w-full accent-blue-600"
            />
          </div>

          <div className="flex flex-col justify-end">
            <div className="flex items-center justify-between bg-slate-50 p-2 rounded border border-slate-200">
              <div>
                <span className="text-[11px] font-bold text-slate-700 block">Severe Weather Toggle</span>
                <span className="text-[10px] text-slate-500">
                  {scenario.severeWeather ? "Storm Protocol ON" : "Normal Conditions"}
                </span>
              </div>
              <button
                type="button"
                onClick={toggleSevereWeather}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                  scenario.severeWeather ? "bg-rose-600" : "bg-slate-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    scenario.severeWeather ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results Comparison Table */}
      <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-3 gap-2">
          <div>
            <h3 className="font-bold text-sm text-slate-900">Simulated Impact vs Baseline Operational Plan</h3>
            <p className="text-xs text-slate-500">Live operational delta generated from current simulation parameters</p>
          </div>
          <div className="flex items-center space-x-2">
            {scenario.severeWeather && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 flex items-center space-x-1">
                <CloudLightning className="w-3 h-3 text-rose-600" />
                <span>Severe Weather Active</span>
              </span>
            )}
            <span className="text-xs font-mono text-blue-700 font-semibold">Mathematical Model Converged</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-[10px] uppercase font-bold text-slate-400 border-b border-slate-200">
                <th className="pb-3">Operational Metric</th>
                <th className="pb-3">Baseline Plan</th>
                <th className="pb-3">Simulated Scenario</th>
                <th className="pb-3">Differential Change</th>
                <th className="pb-3">Assessment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {result.comparison.map((c, i) => (
                <tr key={i} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 font-bold text-slate-900">{c.metric}</td>
                  <td className="py-3 font-mono text-slate-500">{c.baseline}</td>
                  <td className="py-3 font-mono text-blue-700 font-bold">{c.simulated}</td>
                  <td className="py-3 font-mono">
                    <span
                      className={`font-bold flex items-center ${
                        c.isPositive ? "text-green-700" : "text-rose-600"
                      }`}
                    >
                      {c.isPositive ? <TrendingDown className="w-3 h-3 mr-1" /> : <TrendingUp className="w-3 h-3 mr-1" />}
                      {c.changePct > 0 ? `+${c.changePct}%` : `${c.changePct}%`}
                    </span>
                  </td>
                  <td className="py-3">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                        c.isPositive
                          ? "bg-green-50 text-green-700 border-green-200"
                          : "bg-rose-50 text-rose-700 border-rose-200"
                      }`}
                    >
                      {c.isPositive ? "Improved Flow" : "Disruption Risk"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
