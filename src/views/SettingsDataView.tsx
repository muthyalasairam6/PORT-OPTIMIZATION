import React, { useState } from "react";
import {
  Database,
  RefreshCw,
  Download,
  FileSpreadsheet,
  CheckCircle2,
  Settings,
  ShieldCheck,
  Search,
  Sliders,
} from "lucide-react";
import { PortRecord, PortName } from "../types";
import { generateSyntheticPortDataset } from "../services/dataService";

interface SettingsDataViewProps {
  records: PortRecord[];
  currentPort: PortName;
  onUpdateDataset: (newRecords: PortRecord[]) => void;
}

export const SettingsDataView: React.FC<SettingsDataViewProps> = ({
  records,
  currentPort,
  onUpdateDataset,
}) => {
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  const handleRegenerate = () => {
    setIsRegenerating(true);
    setTimeout(() => {
      const fresh = generateSyntheticPortDataset(2000);
      onUpdateDataset(fresh);
      setIsRegenerating(false);
    }, 800);
  };

  const handleExportCSV = () => {
    const headers = [
      "Record_ID",
      "Vessel_ID",
      "Port_Name",
      "Vessel_Type",
      "TEU",
      "Container_Count",
      "Berth_ID",
      "Crane_Count",
      "Waiting_Time_Hours",
      "Handling_Time_Hours",
      "Yard_Utilization_Pct",
      "Weather_Condition",
      "Congestion_Level",
      "Congestion_Score",
      "Throughput_TEU_per_Hour",
      "Operating_Cost_Score",
    ];

    const rows = records.map((r) => [
      r.Record_ID,
      r.Vessel_ID,
      r.Port_Name,
      r.Vessel_Type,
      r.TEU,
      r.Container_Count,
      r.Berth_ID,
      r.Crane_Count,
      r.Waiting_Time_Hours,
      r.Handling_Time_Hours,
      r.Yard_Utilization_Pct,
      r.Weather_Condition,
      r.Congestion_Level,
      r.Congestion_Score,
      r.Throughput_TEU_per_Hour,
      r.Operating_Cost_Score,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `portopt_dataset_2000_records_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadSuccess("Dataset exported as CSV (2,000 rows)");
    setTimeout(() => setDownloadSuccess(null), 3000);
  };

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(records, null, 2));
    const link = document.createElement("a");
    link.setAttribute("href", dataStr);
    link.setAttribute("download", `portopt_dataset_${Date.now()}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadSuccess("Dataset exported as JSON");
    setTimeout(() => setDownloadSuccess(null), 3000);
  };

  const filteredRecords = records.filter(
    (r) =>
      r.Vessel_ID.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.Record_ID.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.Port_Name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded bg-blue-50 border border-blue-200 flex items-center justify-center">
              <Database className="w-4 h-4 text-blue-600" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Dataset Inspector & Terminal Configuration</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            2,000 synthetic operational records for Visakhapatnam, Jawaharlal Nehru, Mundra, and Chennai
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleExportCSV}
            className="px-3 py-2 rounded bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-slate-200 shadow-xs transition-colors flex items-center space-x-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handleExportJSON}
            className="px-3 py-2 rounded bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-slate-200 shadow-xs transition-colors flex items-center space-x-1.5 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            onClick={handleRegenerate}
            disabled={isRegenerating}
            className="px-4 py-2 rounded bg-[#0f172a] hover:bg-blue-600 text-white text-xs font-bold shadow-xs transition-colors flex items-center space-x-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRegenerating ? "animate-spin" : ""}`} />
            <span>{isRegenerating ? "Generating 2,000..." : "Regenerate Dataset"}</span>
          </button>
        </div>
      </div>

      {downloadSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded text-xs font-bold flex items-center space-x-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
          <span>{downloadSuccess}</span>
        </div>
      )}

      {/* Dataset Statistics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-md p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Rows</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{records.length.toLocaleString()}</div>
          <div className="text-[11px] text-blue-700 font-bold mt-0.5">Synthetic Standard</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-md p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Ports</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">4</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Indian Deepwater Hubs</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-md p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Avg TEU / Ship</div>
          <div className="text-2xl font-extrabold text-green-700 mt-1">
            {Math.round(records.reduce((a, b) => a + b.TEU, 0) / records.length).toLocaleString()}
          </div>
          <div className="text-[11px] text-green-700 font-bold mt-0.5">Container Scale</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-md p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Data Quality</div>
          <div className="text-2xl font-extrabold text-blue-700 mt-1">100%</div>
          <div className="text-[11px] text-blue-700 font-bold mt-0.5">Zero Missing Features</div>
        </div>
      </div>

      {/* Dataset Table Inspector */}
      <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <h3 className="font-bold text-sm text-slate-900">Dataset Browser (First 50 of 2,000 Records)</h3>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by Vessel, Record or Port..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 w-60"
            />
          </div>
        </div>

        <div className="overflow-x-auto max-h-96 custom-scrollbar">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-white z-10 border-b border-slate-200">
              <tr className="text-[10px] uppercase font-bold text-slate-400">
                <th className="pb-2.5">Record ID</th>
                <th className="pb-2.5">Port</th>
                <th className="pb-2.5">Vessel ID</th>
                <th className="pb-2.5">Type</th>
                <th className="pb-2.5">TEU</th>
                <th className="pb-2.5">Berth</th>
                <th className="pb-2.5">Cranes</th>
                <th className="pb-2.5">Wait (h)</th>
                <th className="pb-2.5">Handling (h)</th>
                <th className="pb-2.5">Congestion</th>
                <th className="pb-2.5">Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredRecords.slice(0, 50).map((r) => (
                <tr key={r.Record_ID} className="hover:bg-slate-50 transition-colors">
                  <td className="py-2 text-slate-500 font-mono text-[11px]">{r.Record_ID}</td>
                  <td className="py-2 font-semibold text-slate-900">{r.Port_Name}</td>
                  <td className="py-2 font-bold text-blue-700">{r.Vessel_ID}</td>
                  <td className="py-2 text-slate-700">{r.Vessel_Type}</td>
                  <td className="py-2 font-mono text-slate-600">{r.TEU.toLocaleString()}</td>
                  <td className="py-2 font-mono text-blue-700 font-semibold">{r.Berth_ID}</td>
                  <td className="py-2 text-slate-600">{r.Crane_Count}</td>
                  <td className="py-2 font-mono text-amber-700 font-bold">{r.Waiting_Time_Hours}</td>
                  <td className="py-2 font-mono text-slate-700">{r.Handling_Time_Hours}</td>
                  <td className="py-2">
                    <span
                      className={`text-[9px] font-bold px-2 py-0.5 rounded border ${
                        r.Congestion_Level === "Critical"
                          ? "bg-rose-50 text-rose-700 border-rose-200"
                          : r.Congestion_Level === "High"
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-green-50 text-green-700 border-green-200"
                      }`}
                    >
                      {r.Congestion_Level}
                    </span>
                  </td>
                  <td className="py-2 font-mono text-green-700 font-bold">{r.Operating_Cost_Score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
