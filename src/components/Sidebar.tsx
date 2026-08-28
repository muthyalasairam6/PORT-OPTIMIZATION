import React from "react";
import {
  LayoutDashboard,
  Activity,
  Ship,
  Layers,
  Cpu,
  Boxes,
  Truck,
  Sparkles,
  SlidersHorizontal,
  Share2,
  BarChart3,
  Database,
  Bell,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { NavigationSection, UserRole } from "../types";

interface SidebarProps {
  activeSection: NavigationSection;
  onSelectSection: (section: NavigationSection) => void;
  userRole?: UserRole;
  alertCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  userRole = "Port Operations Manager",
  alertCount = 0,
}) => {
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  const navItems: {
    id: NavigationSection;
    label: string;
    icon: React.ElementType;
    badge?: string | number;
    badgeColor?: string;
    group: "Executive Suite" | "Operational Control" | "AI & Simulation" | "Data & Governance";
  }[] = [
    // Executive Suite
    { id: "overview", label: "Control Center", icon: LayoutDashboard, group: "Executive Suite" },
    { id: "live-operations", label: "Live Telemetry", icon: Activity, badge: "Live", badgeColor: "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30", group: "Executive Suite" },
    { id: "kpi-analytics", label: "Executive Analytics", icon: BarChart3, group: "Executive Suite" },

    // Operational Control
    { id: "ship-scheduling", label: "Ship Scheduling", icon: Ship, group: "Operational Control" },
    { id: "berth-optimisation", label: "Berth Allocation", icon: Layers, group: "Operational Control" },
    { id: "crane-optimisation", label: "Crane Gangs", icon: Cpu, group: "Operational Control" },
    { id: "yard-optimisation", label: "Yard Density", icon: Boxes, group: "Operational Control" },
    { id: "truck-gate", label: "Truck Gate OCR", icon: Truck, group: "Operational Control" },

    // AI & Simulation
    { id: "ai-predictions", label: "Predictive Analysis", icon: Sparkles, badge: "ML", badgeColor: "bg-blue-500/20 text-blue-300 border border-blue-500/30", group: "AI & Simulation" },
    { id: "what-if-simulator", label: "What-If Simulator", icon: SlidersHorizontal, group: "AI & Simulation" },
    { id: "digital-twin", label: "Digital Twin (24h)", icon: Share2, group: "AI & Simulation" },

    // Data & Governance
    { id: "alerts", label: "Anomaly Alerts", icon: Bell, badge: alertCount > 0 ? alertCount : undefined, badgeColor: "bg-rose-500 text-white", group: "Data & Governance" },
    { id: "settings-data", label: "Dataset Inspector", icon: Database, group: "Data & Governance" },
  ];

  const getInitials = (role: string) => {
    const parts = role.split(" ");
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return role.substring(0, 2).toUpperCase();
  };

  return (
    <aside
      className={`h-[calc(100vh-4rem)] bg-[#0f172a] text-slate-400 flex flex-col flex-shrink-0 z-20 select-none border-r border-slate-200 transition-all duration-300 ${
        isCollapsed ? "w-16" : "w-64"
      }`}
    >
      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-4 dark-scrollbar">
        {(["Executive Suite", "Operational Control", "AI & Simulation", "Data & Governance"] as const).map((groupName) => {
          const itemsInGroup = navItems.filter((item) => item.group === groupName);

          return (
            <div key={groupName} className="space-y-1">
              {!isCollapsed && (
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  {groupName}
                </div>
              )}

              {itemsInGroup.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => onSelectSection(item.id)}
                    className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-sm transition-colors cursor-pointer text-left ${
                      isActive
                        ? "bg-blue-600/10 text-blue-400 font-medium border-l-2 border-blue-500"
                        : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
                    } ${isCollapsed ? "justify-center px-0" : ""}`}
                    title={isCollapsed ? item.label : undefined}
                  >
                    <Icon
                      className={`w-4 h-4 flex-shrink-0 ${
                        isActive ? "text-blue-400" : "text-slate-400"
                      }`}
                    />

                    {!isCollapsed && (
                      <span className="flex-1 truncate">{item.label}</span>
                    )}

                    {!isCollapsed && item.badge !== undefined && (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          item.badgeColor || "bg-slate-800 text-slate-300"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* User Profile & Collapse Toggle Footer */}
      <div className="p-4 bg-slate-900/80 border-t border-slate-800 flex items-center justify-between">
        {!isCollapsed ? (
          <div className="flex items-center space-x-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 font-medium text-xs flex-shrink-0">
              {getInitials(userRole)}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">{userRole}</div>
              <div className="text-[10px] text-slate-500 truncate flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                <span>Port Terminal HQ</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 font-medium text-xs mx-auto">
            {getInitials(userRole)}
          </div>
        )}

        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={`p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer ${
            isCollapsed ? "hidden" : "ml-2"
          }`}
          title="Collapse sidebar"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {isCollapsed && (
        <div className="p-2 border-t border-slate-800/80 text-center">
          <button
            onClick={() => setIsCollapsed(false)}
            className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
            title="Expand sidebar"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </aside>
  );
};

