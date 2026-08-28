import React, { useState, useMemo } from "react";
import {
  AlertTriangle,
  ShieldAlert,
  Info,
  CheckCircle2,
  Filter,
  Eye,
  RefreshCw,
  Sparkles,
  ArrowRight,
  Wrench,
  Flame,
  Layers,
  Search,
  Check,
  RotateCcw,
} from "lucide-react";
import { AlertItem, AIRecommendation } from "../types";

interface AlertsViewProps {
  alerts: AlertItem[];
  onAcknowledgeAlert: (alertId: string) => void;
  onExplainDecision: (rec: AIRecommendation) => void;
}

export type AlertCategoryFilter = "all" | "high_priority" | "maintenance";

export const AlertsView: React.FC<AlertsViewProps> = ({
  alerts,
  onAcknowledgeAlert,
  onExplainDecision,
}) => {
  const [filterType, setFilterType] = useState<AlertCategoryFilter>("all");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [alertList, setAlertList] = useState<AlertItem[]>(alerts);

  // Helper to test if an alert is Maintenance
  const isMaintenanceAlert = (a: AlertItem) => {
    if (a.category === "Maintenance") return true;
    const text = `${a.title} ${a.problem} ${a.cause} ${a.affectedEntity} ${a.affectedResource || ""}`.toLowerCase();
    return (
      text.includes("maintenance") ||
      text.includes("crane") ||
      text.includes("inspection") ||
      text.includes("motor") ||
      text.includes("hydraulic") ||
      text.includes("fender") ||
      text.includes("substation") ||
      text.includes("repair") ||
      text.includes("calibration")
    );
  };

  // Helper to test if an alert is High Priority
  const isHighPriorityAlert = (a: AlertItem) => {
    return (
      a.priority === "High" ||
      a.severity === "critical" ||
      (a.severity === "warning" && !a.isResolved)
    );
  };

  // Dynamic counts for dropdown options
  const countAll = alertList.length;
  const countHighPriority = useMemo(
    () => alertList.filter(isHighPriorityAlert).length,
    [alertList]
  );
  const countMaintenance = useMemo(
    () => alertList.filter(isMaintenanceAlert).length,
    [alertList]
  );
  const countResolved = useMemo(
    () => alertList.filter((a) => a.isResolved).length,
    [alertList]
  );

  const filteredAlerts = useMemo(() => {
    return alertList.filter((a) => {
      // 1. Primary Filter Dropdown ('All', 'High Priority', 'Maintenance')
      if (filterType === "high_priority" && !isHighPriorityAlert(a)) {
        return false;
      }
      if (filterType === "maintenance" && !isMaintenanceAlert(a)) {
        return false;
      }

      // 2. Secondary Severity Filter
      if (severityFilter !== "all" && a.severity !== severityFilter) {
        return false;
      }

      // 3. Search Query Filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const haystack = `${a.title} ${a.problem} ${a.cause} ${a.affectedEntity} ${a.affectedResource || ""} ${a.recommendedAction}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [alertList, filterType, severityFilter, searchQuery]);

  const handleResolve = (id: string) => {
    setAlertList((prev) =>
      prev.map((a) => (a.id === id ? { ...a, isResolved: true } : a))
    );
    onAcknowledgeAlert(id);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Metric Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div
          onClick={() => setFilterType("all")}
          className={`bg-white border rounded-md p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)] cursor-pointer transition-all ${
            filterType === "all" ? "border-blue-500 ring-2 ring-blue-500/20" : "border-slate-200 hover:border-slate-300"
          }`}
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">All Alerts</span>
            <Layers className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{countAll}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Total System Events</div>
        </div>

        <div
          onClick={() => setFilterType("high_priority")}
          className={`bg-white border rounded-md p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)] cursor-pointer transition-all ${
            filterType === "high_priority" ? "border-rose-500 ring-2 ring-rose-500/20" : "border-slate-200 hover:border-slate-300"
          }`}
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">High Priority</span>
            <Flame className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-extrabold text-rose-600 mt-1">{countHighPriority}</div>
          <div className="text-[11px] text-rose-700 font-bold mt-0.5">Immediate Focus</div>
        </div>

        <div
          onClick={() => setFilterType("maintenance")}
          className={`bg-white border rounded-md p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)] cursor-pointer transition-all ${
            filterType === "maintenance" ? "border-amber-500 ring-2 ring-amber-500/20" : "border-slate-200 hover:border-slate-300"
          }`}
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Maintenance</span>
            <Wrench className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-extrabold text-amber-700 mt-1">{countMaintenance}</div>
          <div className="text-[11px] text-amber-700 font-bold mt-0.5">Equipment & Assets</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-md p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Mitigated</span>
            <CheckCircle2 className="w-4 h-4 text-green-600" />
          </div>
          <div className="text-2xl font-extrabold text-green-700 mt-1">{countResolved}</div>
          <div className="text-[11px] text-green-700 font-bold mt-0.5">Resolved in Shift</div>
        </div>
      </div>

      {/* 2. Header & Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded bg-rose-50 border border-rose-200 flex items-center justify-center">
              <ShieldAlert className="w-4 h-4 text-rose-600" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Operational Alerts & Anomaly Center</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time bottleneck detection, crane failures, and predictive congestion alarms
          </p>
        </div>

        {/* Filter Controls Row */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Main Filter Dropdown (All / High Priority / Maintenance) */}
          <div className="flex items-center space-x-1.5 bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 shadow-xs">
            <Filter className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
            <label htmlFor="alert-category-filter" className="text-xs font-bold text-slate-700 whitespace-nowrap">
              Filter:
            </label>
            <select
              id="alert-category-filter"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as AlertCategoryFilter)}
              className="bg-transparent text-xs font-bold text-slate-900 focus:outline-none cursor-pointer pr-1"
            >
              <option value="all">All Alerts ({countAll})</option>
              <option value="high_priority">High Priority ({countHighPriority})</option>
              <option value="maintenance">Maintenance ({countMaintenance})</option>
            </select>
          </div>

          {/* Severity Sub-Filter */}
          <div className="flex items-center space-x-1 bg-slate-100 p-0.5 rounded border border-slate-200 text-xs font-bold">
            <button
              onClick={() => setSeverityFilter("all")}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                severityFilter === "all" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Any Severity
            </button>
            <button
              onClick={() => setSeverityFilter("critical")}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                severityFilter === "critical" ? "bg-rose-50 text-rose-700 border border-rose-200 shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Critical
            </button>
            <button
              onClick={() => setSeverityFilter("warning")}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                severityFilter === "warning" ? "bg-amber-50 text-amber-700 border border-amber-200 shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Warning
            </button>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search resource or alert..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 w-44 sm:w-52"
            />
          </div>
        </div>
      </div>

      {/* 3. Alerts Cards List */}
      {filteredAlerts.length > 0 ? (
        <div className="space-y-3.5">
          {filteredAlerts.map((alert) => {
            const isMaint = isMaintenanceAlert(alert);
            const isHigh = isHighPriorityAlert(alert);

            let badgeColor = "bg-blue-50 text-blue-700 border-blue-200";
            let borderHighlight = "border-slate-200";
            let icon = <Info className="w-5 h-5 text-blue-600" />;

            if (alert.severity === "critical") {
              badgeColor = "bg-rose-50 text-rose-700 border-rose-200";
              borderHighlight = "border-rose-300";
              icon = <AlertTriangle className="w-5 h-5 text-rose-600" />;
            } else if (alert.severity === "warning") {
              badgeColor = "bg-amber-50 text-amber-700 border-amber-200";
              borderHighlight = "border-amber-300";
              icon = isMaint ? <Wrench className="w-5 h-5 text-amber-600" /> : <AlertTriangle className="w-5 h-5 text-amber-600" />;
            } else if (isMaint) {
              icon = <Wrench className="w-5 h-5 text-blue-600" />;
            }

            const dummyRec: AIRecommendation = {
              id: `REC-ALERT-${alert.id}`,
              category: isMaint ? "Crane Optimization" : "Dynamic Re-Optimization",
              title: `Mitigation Plan for ${alert.title}`,
              recommendation: alert.suggestedAction || alert.recommendedAction,
              reason: `Root cause analysis indicated: ${alert.problem}`,
              expectedImpact: {
                waitingTimeDiffHours: -1.8,
                turnaroundDiffHours: -3.2,
                costReductionPct: 7.4,
                throughputGainPct: 14.5,
                co2ReductionKg: 280,
              },
              confidence: "High",
              confidenceScore: 92,
              status: "Pending",
              timestamp: alert.timestamp,
            };

            return (
              <div
                key={alert.id}
                className={`bg-white border rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-3 transition-all ${
                  alert.isResolved ? "opacity-60 border-slate-200" : borderHighlight
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-start sm:items-center space-x-3">
                    <div className="p-2 rounded bg-slate-50 border border-slate-200 mt-0.5 sm:mt-0 flex-shrink-0">
                      {icon}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold text-sm text-slate-900">{alert.title}</span>
                        <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded border ${badgeColor}`}>
                          {alert.severity}
                        </span>

                        {isHigh && (
                          <span className="text-[9px] font-bold px-2 py-0.5 rounded border bg-rose-50 text-rose-700 border-rose-200 flex items-center space-x-0.5">
                            <Flame className="w-2.5 h-2.5" />
                            <span>High Priority</span>
                          </span>
                        )}

                        {isMaint && (
                          <span className="text-[9px] font-bold px-2 py-0.5 rounded border bg-amber-50 text-amber-700 border-amber-200 flex items-center space-x-0.5">
                            <Wrench className="w-2.5 h-2.5" />
                            <span>Maintenance</span>
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1">
                        Target Resource: <span className="font-mono text-slate-900 font-semibold">{alert.affectedResource || alert.affectedEntity}</span> • {alert.timestamp}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 flex-shrink-0 mt-2 sm:mt-0">
                    <button
                      onClick={() => onExplainDecision(dummyRec)}
                      className="px-3 py-1.5 rounded bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-slate-200 shadow-xs transition-colors flex items-center space-x-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-blue-600" />
                      <span>Explain AI Impact</span>
                    </button>

                    {!alert.isResolved ? (
                      <button
                        onClick={() => handleResolve(alert.id)}
                        className="px-4 py-1.5 rounded bg-[#0f172a] hover:bg-blue-600 text-white text-xs font-bold uppercase tracking-wider shadow-sm transition-colors flex items-center space-x-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Auto-Mitigate</span>
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-green-700 px-3 py-1 bg-green-50 rounded border border-green-200 flex items-center space-x-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Mitigated</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">
                  <div className="bg-slate-50 p-3 rounded border border-slate-200">
                    <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Identified Problem</span>
                    <p className="text-slate-700 leading-relaxed">{alert.problem}</p>
                  </div>

                  <div className="bg-slate-50 p-3 rounded border border-slate-200">
                    <span className="text-[10px] font-bold uppercase text-blue-700 block mb-1">AI Suggested Action</span>
                    <p className="text-slate-900 font-medium leading-relaxed">{alert.suggestedAction || alert.recommendedAction}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-white border border-slate-200 rounded-md p-12 text-center shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto text-slate-400">
            <Filter className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm">No Alerts Found in Selected Category</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            There are no operational alerts matching the current filter{" "}
            <span className="font-bold text-slate-700 font-mono uppercase">({filterType})</span>.
          </p>
          <button
            onClick={() => {
              setFilterType("all");
              setSeverityFilter("all");
              setSearchQuery("");
            }}
            className="mt-2 px-3.5 py-1.5 rounded bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold hover:bg-blue-100 transition-colors inline-flex items-center space-x-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All Filters</span>
          </button>
        </div>
      )}
    </div>
  );
};

