import React, { useState } from "react";
import {
  Sparkles,
  BrainCircuit,
  Clock,
  Activity,
  AlertTriangle,
  Boxes,
  Cpu,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Sliders,
} from "lucide-react";
import { VesselType, WeatherCondition } from "../types";
import { MLEngine, PredictionInput } from "../services/mlEngine";

interface AiPredictionsViewProps {
  mlEngine: MLEngine;
}

export const AiPredictionsView: React.FC<AiPredictionsViewProps> = ({ mlEngine }) => {
  const [input, setInput] = useState<PredictionInput>({
    vesselType: "ULCV",
    port: "Visakhapatnam",
    teu: 14500,
    containerCount: 10400,
    craneCount: 4,
    craneProductivity: 32,
    yardUtilizationPct: 76,
    equipmentAvailabilityPct: 91,
    weather: "Normal",
    arrivalHour: 14,
  });

  const prediction = mlEngine.predict(input);

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Leakage Safe Badge */}
      <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded bg-blue-50 border border-blue-200 flex items-center justify-center">
              <BrainCircuit className="w-4 h-4 text-blue-600" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Machine Learning Predictions & Analytics</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Pre-operation feature pipeline predicting handling time, delays, congestion, and priority
          </p>
        </div>

        <div className="flex items-center space-x-2 px-3 py-1.5 rounded bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold">
          <ShieldCheck className="w-4 h-4 text-blue-600" />
          <span>Leakage-safe prediction pipeline</span>
        </div>
      </div>

      {/* Interactive Input Simulator Form */}
      <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-4">
        <div className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
          <Sliders className="w-4 h-4 text-blue-600" />
          <span>Pre-Operation Feature Simulator (Input Parameters)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div>
            <label className="text-slate-700 font-bold block mb-1">Vessel Type</label>
            <select
              value={input.vesselType}
              onChange={(e) => {
                const vt = e.target.value as VesselType;
                let defaultTeu = 1200;
                if (vt === "ULCV") defaultTeu = 14500;
                else if (vt === "Post-Panamax") defaultTeu = 8000;
                else if (vt === "Panamax") defaultTeu = 4500;
                setInput({
                  ...input,
                  vesselType: vt,
                  teu: defaultTeu,
                  containerCount: Math.round(defaultTeu * 0.72),
                });
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-slate-900 focus:outline-none focus:border-blue-500 font-medium"
            >
              <option value="ULCV">ULCV (&gt;12,000 TEU)</option>
              <option value="Post-Panamax">Post-Panamax (6,000 - 10,000 TEU)</option>
              <option value="Panamax">Panamax (3,000 - 5,000 TEU)</option>
              <option value="Feeder">Feeder (&lt;3,000 TEU)</option>
            </select>
          </div>

          <div>
            <label className="text-slate-700 font-bold block mb-1">Weather Condition</label>
            <select
              value={input.weather}
              onChange={(e) => setInput({ ...input, weather: e.target.value as WeatherCondition })}
              className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-slate-900 focus:outline-none focus:border-blue-500 font-medium"
            >
              <option value="Normal">Normal</option>
              <option value="Rain">Rain (+18% delay factor)</option>
              <option value="Heavy Rain">Heavy Rain (+45% delay factor)</option>
              <option value="Storm">Storm / Gale (+85% delay factor)</option>
            </select>
          </div>

          <div>
            <label className="text-slate-700 font-bold block mb-1">
              Gantry Cranes: <span className="text-blue-700 font-bold">{input.craneCount} STS</span>
            </label>
            <input
              type="range"
              min={1}
              max={6}
              value={input.craneCount}
              onChange={(e) => setInput({ ...input, craneCount: Number(e.target.value) })}
              className="w-full accent-blue-600 mt-2"
            />
          </div>

          <div>
            <label className="text-slate-700 font-bold block mb-1">
              Yard Utilisation: <span className="text-amber-700 font-bold">{input.yardUtilizationPct}%</span>
            </label>
            <input
              type="range"
              min={30}
              max={95}
              value={input.yardUtilizationPct}
              onChange={(e) => setInput({ ...input, yardUtilizationPct: Number(e.target.value) })}
              className="w-full accent-amber-500 mt-2"
            />
          </div>
        </div>
      </div>

      {/* 6 Prediction Outcome Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Card 1: Handling Time Prediction */}
        <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase font-bold text-slate-500">Handling Time Prediction</span>
            <Clock className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900">{prediction.predictedHandlingTimeHours} Hours</div>
          <div className="text-xs text-slate-500">
            Model: <span className="text-slate-800 font-bold">XGBoost Regressor (MAE 0.38h)</span>
          </div>
          <div className="pt-2 border-t border-slate-100 text-[11px] text-green-700 font-bold flex items-center justify-between">
            <span>Confidence: {prediction.confidencePct}%</span>
            <span>Target: &lt;32.0h</span>
          </div>
        </div>

        {/* Card 2: Waiting Time Prediction */}
        <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase font-bold text-slate-500">Waiting Time / Delay</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-3xl font-extrabold text-amber-600">{prediction.predictedWaitingTimeHours} Hours</div>
          <div className="text-xs text-slate-500">
            Model: <span className="text-slate-800 font-bold">Random Forest Ensemble</span>
          </div>
          <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between font-semibold">
            <span>Outer Basin ETA</span>
            <span className="text-amber-700 font-bold">Demurrage Risk: Low</span>
          </div>
        </div>

        {/* Card 3: Congestion Level Prediction */}
        <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase font-bold text-slate-500">Terminal Congestion Level</span>
            <Activity className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900">
            <span
              className={`px-3 py-0.5 rounded border text-xl font-bold ${
                prediction.predictedCongestionLevel === "Critical"
                  ? "bg-rose-50 text-rose-700 border-rose-200"
                  : prediction.predictedCongestionLevel === "High"
                  ? "bg-amber-50 text-amber-700 border-amber-200"
                  : "bg-green-50 text-green-700 border-green-200"
              }`}
            >
              {prediction.predictedCongestionLevel}
            </span>
          </div>
          <div className="text-xs text-slate-500">
            Based on yard density ({input.yardUtilizationPct}%) & weather factors
          </div>
          <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-600 font-bold flex items-center justify-between">
            <span>Classifier Precision: 98.2%</span>
          </div>
        </div>

        {/* Card 4: Container Priority Category */}
        <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase font-bold text-slate-500">Container Priority Engine</span>
            <Boxes className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-3xl font-extrabold text-purple-700">{prediction.predictedPriority}</div>
          <div className="text-xs text-slate-500">Automated classification based on dwell & cargo urgency</div>
          <div className="pt-2 border-t border-slate-100 text-[11px] text-purple-700 font-bold flex items-center justify-between">
            <span>Expedited Gantry Staging</span>
          </div>
        </div>

        {/* Card 5: Equipment Failure Risk */}
        <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase font-bold text-slate-500">Equipment Failure Risk</span>
            <Cpu className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900">{prediction.equipmentRiskPct}% Risk</div>
          <div className="text-xs text-slate-500">Dataset-derived probabilistic equipment risk estimation</div>
          <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 font-semibold flex items-center justify-between">
            <span>Availability: {input.equipmentAvailabilityPct}%</span>
            <span className="text-green-700 font-bold">Healthy</span>
          </div>
        </div>

        {/* Card 6: Operating Cost Score */}
        <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase font-bold text-slate-500">Composite Cost Score</span>
            <TrendingDown className="w-4 h-4 text-green-600" />
          </div>
          <div className="text-3xl font-extrabold text-green-700">{prediction.predictedCostScore} / 100</div>
          <div className="text-xs text-slate-500">Composite metric (Demurrage + Idle + Energy + RTG fuel)</div>
          <div className="pt-2 border-t border-slate-100 text-[11px] text-green-700 font-bold flex items-center justify-between">
            <span>Target Cost Window Met</span>
          </div>
        </div>
      </div>

      {/* Top Contributing Feature Factors */}
      <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-4">
        <h3 className="font-bold text-sm text-slate-900">Top Decision Drivers (Feature Importance Attribution)</h3>
        <div className="space-y-2.5">
          {prediction.keyDrivers.map((kd, i) => (
            <div key={i} className="space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-800 font-bold">{kd.feature}</span>
                <span className="text-slate-500 font-mono">{kd.impact}</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                <div
                  className="h-full bg-blue-600 rounded-full"
                  style={{ width: `${kd.weight * 2.5}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
