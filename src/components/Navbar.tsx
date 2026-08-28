import React from "react";
import {
  Anchor,
  Bell,
  Sparkles,
  Shield,
  Activity,
  ChevronDown,
  RefreshCw,
  Compass,
} from "lucide-react";
import { PortName, UserRole, AlertItem } from "../types";

interface NavbarProps {
  currentPort: PortName;
  onPortChange?: (port: PortName) => void;
  onSelectPort?: (port: PortName) => void;
  userRole: UserRole;
  onRoleChange?: (role: UserRole) => void;
  onSelectRole?: (role: UserRole) => void;
  alerts?: AlertItem[];
  onOpenAlerts?: () => void;
  onOpenAiAssistant?: () => void;
  onOpenAssistant?: () => void;
  isDemoMode?: boolean;
  onToggleDemoMode?: () => void;
  onOpenReoptimization?: () => void;
  onTriggerReoptimization?: () => void;
  activeSection?: string;
  onNavigate?: (section: any) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPort,
  onPortChange,
  onSelectPort,
  userRole,
  onRoleChange,
  onSelectRole,
  alerts = [],
  onOpenAlerts,
  onOpenAiAssistant,
  onOpenAssistant,
  isDemoMode = false,
  onOpenReoptimization,
  onTriggerReoptimization,
  onNavigate,
}) => {
  const [showPortDropdown, setShowPortDropdown] = React.useState(false);
  const [showRoleDropdown, setShowRoleDropdown] = React.useState(false);
  const unreadAlerts = alerts.filter((a) => !a.isResolved);

  const handlePortSelect = (port: PortName) => {
    if (onPortChange) onPortChange(port);
    if (onSelectPort) onSelectPort(port);
    setShowPortDropdown(false);
  };

  const handleRoleSelect = (role: UserRole) => {
    if (onRoleChange) onRoleChange(role);
    if (onSelectRole) onSelectRole(role);
    setShowRoleDropdown(false);
  };

  const handleOpenAi = () => {
    if (onOpenAiAssistant) onOpenAiAssistant();
    else if (onOpenAssistant) onOpenAssistant();
  };

  const handleReoptimize = () => {
    if (onOpenReoptimization) onOpenReoptimization();
    else if (onTriggerReoptimization) onTriggerReoptimization();
  };

  const handleAlertsClick = () => {
    if (onOpenAlerts) onOpenAlerts();
    else if (onNavigate) onNavigate("alerts");
  };

  const ports: PortName[] = ["Visakhapatnam", "Gangavaram", "Krishnapatnam", "Machilipatnam"];
  const roles: UserRole[] = [
    "Operations Manager",
    "Port Operations Manager",
    "Crane/Yard Supervisor",
    "Port Management",
    "Data/ML Administrator",
  ];

  return (
    <header className="h-16 bg-white border-b border-slate-200 text-slate-900 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
      {/* Left: Brand & Breadcrumb / Port Selector */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold text-lg shadow-sm flex-shrink-0">
            <Anchor className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-slate-900 font-bold text-base tracking-tight">
                PortOpt AI
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                PRO HQ
              </span>
            </div>
            <div className="flex items-center space-x-1.5 text-xs text-slate-400 font-medium hidden sm:flex">
              <span>Terminal Network</span>
              <span className="text-slate-300">/</span>
              <span className="text-slate-700 font-semibold uppercase tracking-tight">{currentPort}</span>
            </div>
          </div>
        </div>

        <div className="h-6 w-px bg-slate-200 hidden md:block" />

        {/* Port Selector Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowPortDropdown(!showPortDropdown)}
            className="flex items-center space-x-2 px-3 py-1.5 rounded bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5 text-blue-600" />
            <span>{currentPort} Port</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {showPortDropdown && (
            <div className="absolute left-0 mt-1.5 w-52 rounded-md bg-white border border-slate-200 shadow-lg py-1 z-50 animate-in fade-in">
              <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                Active Port Facility
              </div>
              {ports.map((p) => (
                <button
                  key={p}
                  onClick={() => handlePortSelect(p)}
                  className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer ${
                    p === currentPort ? "text-blue-600 font-bold bg-blue-50/60" : "text-slate-700"
                  }`}
                >
                  <span>{p} Port</span>
                  {p === currentPort && <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Center: Status Indicator & Re-Optimise Action */}
      <div className="hidden md:flex items-center space-x-4">
        <div className="flex items-center space-x-2 px-3 py-1 rounded bg-slate-50 border border-slate-200 text-slate-600 text-xs font-medium">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="font-semibold text-slate-700">Live Telemetry Active</span>
        </div>

        {isDemoMode && (
          <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold">
            <Activity className="w-3 h-3 text-amber-600" />
            <span>Simulated Stream</span>
          </div>
        )}

        <button
          onClick={handleReoptimize}
          className="bg-[#0f172a] text-white px-4 py-1.5 rounded text-xs font-bold uppercase tracking-wide hover:bg-blue-600 transition-colors shadow-sm flex items-center space-x-1.5 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Re-Optimise Now</span>
        </button>
      </div>

      {/* Right: AI Assistant, Alerts, Role Switcher */}
      <div className="flex items-center space-x-3">
        <button
          onClick={handleOpenAi}
          className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold transition-colors shadow-sm cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span className="hidden sm:inline">AI Assistant</span>
        </button>

        <button
          onClick={handleAlertsClick}
          className="relative p-2 rounded bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 transition-colors cursor-pointer"
          title="Terminal Alert Center"
        >
          <Bell className="w-4 h-4" />
          {unreadAlerts.length > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
              {unreadAlerts.length}
            </span>
          )}
        </button>

        <div className="h-6 w-px bg-slate-200 hidden sm:block" />

        {/* Role Switcher */}
        <div className="relative">
          <button
            onClick={() => setShowRoleDropdown(!showRoleDropdown)}
            className="flex items-center space-x-2 px-3 py-1.5 rounded bg-white hover:bg-slate-50 border border-slate-200 text-xs text-slate-700 font-semibold transition-colors cursor-pointer"
          >
            <Shield className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden lg:inline font-medium text-slate-800">{userRole}</span>
            <ChevronDown className="w-3 h-3 text-slate-400 hidden sm:block" />
          </button>

          {showRoleDropdown && (
            <div className="absolute right-0 mt-1.5 w-56 rounded-md bg-white border border-slate-200 shadow-lg py-1 z-50 animate-in fade-in">
              <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                Switch Operational Role
              </div>
              {roles.map((r) => (
                <button
                  key={r}
                  onClick={() => handleRoleSelect(r)}
                  className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer ${
                    r === userRole ? "text-blue-600 font-bold bg-blue-50/60" : "text-slate-700"
                  }`}
                >
                  <span>{r}</span>
                  {r === userRole && <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

