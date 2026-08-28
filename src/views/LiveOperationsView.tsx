import React, { useState } from "react";
import {
  Ship,
  Search,
  Filter,
  Layers,
  Cpu,
  Truck,
  Boxes,
  Clock,
  ArrowUpDown,
  RefreshCw,
  Eye,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { PortRecord, BerthInfo, CraneInfo, YardBlock, TruckGateInfo, OperationalStatus, VesselType } from "../types";

interface LiveOperationsViewProps {
  records: PortRecord[];
  berths: BerthInfo[];
  cranes: CraneInfo[];
  yardBlocks: YardBlock[];
  trucks: TruckGateInfo[];
}

export const LiveOperationsView: React.FC<LiveOperationsViewProps> = ({
  records,
  berths,
  cranes,
  yardBlocks,
  trucks,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [vesselTypeFilter, setVesselTypeFilter] = useState<string>("all");

  const statuses: OperationalStatus[] = ["Arriving", "Waiting", "Berthing", "Loading", "Unloading", "Completed", "Delayed"];

  // Filter vessels
  const filteredVessels = records.filter((r) => {
    const matchesSearch =
      r.Vessel_ID.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.Berth_ID.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = vesselTypeFilter === "all" || r.Vessel_Type === vesselTypeFilter;
    return matchesSearch && matchesType;
  });

  const availableCranes = cranes.filter((c) => c.status === "Available").length;
  const busyCranes = cranes.filter((c) => c.status === "Working").length;
  const reducedCranes = cranes.filter((c) => c.status === "Reduced efficiency" || c.status === "Breakdown").length;

  const availableBerths = berths.filter((b) => b.status === "Available").length;
  const occupiedBerths = berths.filter((b) => b.status === "Occupied").length;

  const availableTrucks = trucks.filter((t) => t.status === "Completed" || t.status === "Processing").length;
  const waitingTrucks = trucks.filter((t) => t.status === "In Queue" || t.status === "Delayed").length;

  const totalYardCapacity = yardBlocks.reduce((a, b) => a + b.capacity, 0);
  const totalYardOccupied = yardBlocks.reduce((a, b) => a + b.occupied, 0);
  const yardRemaining = totalYardCapacity - totalYardOccupied;

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Live Resource Panel */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Cranes Resource Card */}
        <div className="bg-white border border-slate-200 rounded-md p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">STS Gantry Cranes</span>
            <Cpu className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-extrabold text-slate-900">{busyCranes}</span>
            <span className="text-xs text-slate-500">/ {cranes.length} Working</span>
          </div>
          <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100 font-semibold">
            <span className="text-green-700">{availableCranes} Available</span>
            <span className="text-amber-700">{reducedCranes} Warning / Idle</span>
          </div>
        </div>

        {/* Berths Resource Card */}
        <div className="bg-white border border-slate-200 rounded-md p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Quay Berths</span>
            <Layers className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-extrabold text-slate-900">{occupiedBerths}</span>
            <span className="text-xs text-slate-500">/ {berths.length} Occupied</span>
          </div>
          <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100 font-semibold">
            <span className="text-green-700">{availableBerths} Berths Available</span>
            <span className="text-slate-500">83.3% Occupancy</span>
          </div>
        </div>

        {/* Gate & Trucks Card */}
        <div className="bg-white border border-slate-200 rounded-md p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Gate Truck Flow</span>
            <Truck className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-extrabold text-slate-900">{waitingTrucks}</span>
            <span className="text-xs text-slate-500">In Gate Queue</span>
          </div>
          <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100 font-semibold">
            <span className="text-green-700">{availableTrucks} Active Gate Moves</span>
            <span className="text-slate-500">Avg 14.2 min</span>
          </div>
        </div>

        {/* Yard Capacity Card */}
        <div className="bg-white border border-slate-200 rounded-md p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Yard Free Capacity</span>
            <Boxes className="w-4 h-4 text-amber-600" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-extrabold text-slate-900">{yardRemaining.toLocaleString()}</span>
            <span className="text-xs text-slate-500">Slots Free</span>
          </div>
          <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100 font-semibold">
            <span className="text-slate-500">{totalYardOccupied.toLocaleString()} Occupied</span>
            <span className="text-blue-700 font-bold">{totalYardCapacity.toLocaleString()} Max</span>
          </div>
        </div>
      </div>

      {/* 2. Ship Queue Live Table */}
      <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <h3 className="font-bold text-sm text-slate-900 flex items-center space-x-2">
              <Ship className="w-4 h-4 text-blue-600" />
              <span>Live Terminal Vessel Monitoring Queue</span>
            </h3>
            <p className="text-xs text-slate-500">Active telemetry, ETA verification and predicted berth service duration</p>
          </div>

          {/* Filters & Search */}
          <div className="flex items-center space-x-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search Vessel or Berth..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 w-44 sm:w-56"
              />
            </div>

            <select
              value={vesselTypeFilter}
              onChange={(e) => setVesselTypeFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-blue-500 font-medium"
            >
              <option value="all">All Vessel Types</option>
              <option value="ULCV">ULCV (&gt;12k TEU)</option>
              <option value="Post-Panamax">Post-Panamax</option>
              <option value="Panamax">Panamax</option>
              <option value="Feeder">Feeder (&lt;3k TEU)</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-[10px] uppercase font-bold text-slate-400 border-b border-slate-200">
                <th className="pb-3">Vessel ID</th>
                <th className="pb-3">Type</th>
                <th className="pb-3">Arrival Day / Hr</th>
                <th className="pb-3">TEU</th>
                <th className="pb-3">Assigned Berth</th>
                <th className="pb-3">Assigned Cranes</th>
                <th className="pb-3">Predicted Wait</th>
                <th className="pb-3">Handling Est</th>
                <th className="pb-3">Congestion</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredVessels.slice(0, 12).map((v, i) => {
                const assignedStatus: OperationalStatus =
                  i === 0 ? "Loading" : i === 1 ? "Berthing" : i === 2 ? "Waiting" : i === 3 ? "Unloading" : "Arriving";

                return (
                  <tr key={v.Vessel_ID} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 font-bold text-slate-900 flex items-center space-x-2">
                      <span className="w-2 h-2 rounded-full bg-blue-600" />
                      <span>{v.Vessel_ID}</span>
                    </td>
                    <td className="py-3 text-slate-700">{v.Vessel_Type}</td>
                    <td className="py-3 text-slate-500">
                      {v.Arrival_Day}, {String(v.Arrival_Hour).padStart(2, "0")}:00
                    </td>
                    <td className="py-3 font-mono text-slate-800">{v.TEU.toLocaleString()}</td>
                    <td className="py-3 font-mono text-blue-700 font-bold">{v.Berth_ID}</td>
                    <td className="py-3 text-slate-600">{v.Crane_Count} STS Gantry</td>
                    <td className="py-3 font-mono text-amber-700 font-bold">{v.Waiting_Time_Hours}h</td>
                    <td className="py-3 font-mono text-slate-600">{v.Handling_Time_Hours}h</td>
                    <td className="py-3">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                          v.Congestion_Level === "Critical"
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : v.Congestion_Level === "High"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-green-50 text-green-700 border-green-200"
                        }`}
                      >
                        {v.Congestion_Level} ({v.Congestion_Score})
                      </span>
                    </td>
                    <td className="py-3">
                      <span
                        className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded border ${
                          assignedStatus === "Loading"
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : assignedStatus === "Berthing"
                            ? "bg-green-50 text-green-700 border-green-200"
                            : assignedStatus === "Waiting"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        {assignedStatus}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
