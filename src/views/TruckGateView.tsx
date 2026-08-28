import React, { useState } from "react";
import {
  Truck,
  Sparkles,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  TrendingDown,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { TruckGateInfo } from "../types";

interface TruckGateViewProps {
  trucks: TruckGateInfo[];
}

export const TruckGateView: React.FC<TruckGateViewProps> = ({ trucks }) => {
  const [truckList, setTruckList] = useState<TruckGateInfo[]>(trucks);
  const [newContainerId, setNewContainerId] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("10:00 - 10:30");
  const [appointmentCreated, setAppointmentCreated] = useState(false);

  const recommendedWindows = [
    { window: "10:30 - 11:30", congestion: "Low (Score 22)", estQueueMin: 6, score: 96 },
    { window: "14:00 - 15:00", congestion: "Low (Score 28)", estQueueMin: 8, score: 92 },
    { window: "21:00 - 22:00", congestion: "Very Low (Score 15)", estQueueMin: 4, score: 98 },
  ];

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContainerId.trim()) return;

    const newTruck: TruckGateInfo = {
      id: `TG-${Date.now().toString().slice(-4)}`,
      gateNumber: 2,
      truckId: `AP-39-ZZ-${Math.floor(1000 + Math.random() * 9000)}`,
      containerId: newContainerId.toUpperCase(),
      appointmentTime: selectedSlot.split(" - ")[0],
      queueTimeMinutes: 5,
      status: "In Queue",
      dwellTimeTargetMinutes: 20,
    };

    setTruckList([newTruck, ...truckList]);
    setNewContainerId("");
    setAppointmentCreated(true);
    setTimeout(() => setAppointmentCreated(false), 4000);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Gate Flow KPI Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-md p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Incoming Trucks</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">42</div>
          <div className="text-[11px] text-blue-700 font-semibold mt-0.5">En Route to Gates</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-md p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">In Gate Queue</div>
          <div className="text-2xl font-bold text-amber-700 mt-1">
            {truckList.filter((t) => t.status === "In Queue").length}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Across 4 Gates</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-md p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Avg Gate Queue Time</div>
          <div className="text-2xl font-bold text-green-700 mt-1">14.2 min</div>
          <div className="text-[11px] text-green-700 font-semibold mt-0.5">↓ 22% vs peak hour</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-md p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Gate Utilisation</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">68.4%</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Smooth Flow</div>
        </div>
      </div>

      {/* 2. AI Arrival Window Recommender & Appointment Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* AI Best Window Recommender */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded bg-blue-50 border border-blue-200 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900">AI Arrival Window Recommender</h3>
                <p className="text-xs text-slate-500">Predicted low-congestion gate appointment slots</p>
              </div>
            </div>
            <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded font-bold">
              Congestion Avoidance
            </span>
          </div>

          <div className="space-y-3">
            {recommendedWindows.map((rw, i) => (
              <div
                key={i}
                onClick={() => setSelectedSlot(rw.window)}
                className={`p-3.5 rounded border flex items-center justify-between transition-all cursor-pointer ${
                  selectedSlot === rw.window
                    ? "bg-blue-50/60 border-blue-500 ring-1 ring-blue-500"
                    : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <div className="space-y-0.5">
                  <div className="font-bold text-xs text-slate-900 flex items-center space-x-2">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    <span>{rw.window}</span>
                  </div>
                  <div className="text-[11px] text-slate-500">{rw.congestion}</div>
                </div>

                <div className="text-right">
                  <div className="text-xs font-bold text-green-700">~{rw.estQueueMin} min queue</div>
                  <div className="text-[10px] text-slate-500 font-semibold">AI Fit: {rw.score}%</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Appointment Scheduler Box */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <h3 className="font-bold text-sm text-slate-900 flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-blue-600" />
              <span>Book Gate Appointment</span>
            </h3>
            <p className="text-xs text-slate-500">Schedule dynamic truck arrival window</p>
          </div>

          <form onSubmit={handleBook} className="space-y-3.5 text-xs">
            <div>
              <label className="text-slate-700 font-bold block mb-1">Container ID</label>
              <input
                type="text"
                placeholder="e.g. MSCU-992014"
                value={newContainerId}
                onChange={(e) => setNewContainerId(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="text-slate-700 font-bold block mb-1">Selected Arrival Slot</label>
              <input
                type="text"
                readOnly
                value={selectedSlot}
                className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-xs text-blue-700 font-bold"
              />
            </div>

            <button
              type="submit"
              disabled={!newContainerId.trim()}
              className="w-full py-2.5 rounded bg-[#0f172a] hover:bg-blue-600 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-all cursor-pointer"
            >
              Generate Gate Appointment Pass
            </button>

            {appointmentCreated && (
              <div className="bg-green-50 border border-green-200 text-green-700 p-2.5 rounded text-[11px] font-semibold flex items-center space-x-1.5 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
                <span>Appointment generated successfully! Priority queue QR issued.</span>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* 3. Live Truck Table */}
      <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-4">
        <h3 className="font-bold text-sm text-slate-900">Live Gate Queue & Processing Pipeline</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-[10px] uppercase font-bold text-slate-400 border-b border-slate-200">
                <th className="pb-2.5">Gate #</th>
                <th className="pb-2.5">Truck ID</th>
                <th className="pb-2.5">Container</th>
                <th className="pb-2.5">Appointment</th>
                <th className="pb-2.5">Queue Time</th>
                <th className="pb-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {truckList.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-2.5 font-bold text-blue-700">Gate {t.gateNumber}</td>
                  <td className="py-2.5 font-mono text-slate-900">{t.truckId}</td>
                  <td className="py-2.5 font-mono text-slate-700">{t.containerId}</td>
                  <td className="py-2.5 text-slate-500">{t.appointmentTime}</td>
                  <td className="py-2.5 font-mono text-amber-700 font-semibold">{t.queueTimeMinutes} min</td>
                  <td className="py-2.5">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                        t.status === "Processing"
                          ? "bg-blue-50 text-blue-700 border-blue-200"
                          : t.status === "Completed"
                          ? "bg-green-50 text-green-700 border-green-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}
                    >
                      {t.status}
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
