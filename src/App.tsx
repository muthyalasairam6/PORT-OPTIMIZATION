import React, { useState, useMemo } from "react";
import {
  PortName,
  UserRole,
  NavigationSection,
  PortRecord,
  BerthInfo,
  CraneInfo,
  YardBlock,
  TruckGateInfo,
  AlertItem,
  AIRecommendation,
} from "./types";
import { generateSyntheticPortDataset } from "./services/dataService";
import { MLEngine } from "./services/mlEngine";
import { OptimizationEngine, ReOptimizationDisruption, ReOptimizationResult } from "./services/optimizationEngine";
import {
  INITIAL_BERTHS,
  INITIAL_CRANES,
  INITIAL_YARD_BLOCKS,
  INITIAL_TRUCKS,
  INITIAL_ALERTS,
  INITIAL_RECOMMENDATIONS,
} from "./services/terminalState";

import { Navbar } from "./components/Navbar";
import { Sidebar } from "./components/Sidebar";
import { AiAssistantDrawer } from "./components/AiAssistantDrawer";
import { ReOptimizationModal } from "./components/ReOptimizationModal";
import { ExplainDecisionModal } from "./components/ExplainDecisionModal";

import { OverviewView } from "./views/OverviewView";
import { LiveOperationsView } from "./views/LiveOperationsView";
import { ShipSchedulingView } from "./views/ShipSchedulingView";
import { BerthOptimisationView } from "./views/BerthOptimisationView";
import { CraneOptimisationView } from "./views/CraneOptimisationView";
import { YardOptimisationView } from "./views/YardOptimisationView";
import { TruckGateView } from "./views/TruckGateView";
import { AiPredictionsView } from "./views/AiPredictionsView";
import { WhatIfSimulatorView } from "./views/WhatIfSimulatorView";
import { DigitalTwinView } from "./views/DigitalTwinView";
import { KpiAnalyticsView } from "./views/KpiAnalyticsView";
import { AlertsView } from "./views/AlertsView";
import { SettingsDataView } from "./views/SettingsDataView";

export function App() {
  // 1. Core State
  const [currentPort, setCurrentPort] = useState<PortName>("Visakhapatnam");
  const [userRole, setUserRole] = useState<UserRole>("Port Operations Manager");
  const [activeSection, setActiveSection] = useState<NavigationSection>("overview");

  // 2. Data State (Initialized with 2,000 synthetic records)
  const [allRecords, setAllRecords] = useState<PortRecord[]>(() => generateSyntheticPortDataset(2000));
  const [berths, setBerths] = useState<BerthInfo[]>(INITIAL_BERTHS);
  const [cranes, setCranes] = useState<CraneInfo[]>(INITIAL_CRANES);
  const [yardBlocks, setYardBlocks] = useState<YardBlock[]>(INITIAL_YARD_BLOCKS);
  const [trucks, setTrucks] = useState<TruckGateInfo[]>(INITIAL_TRUCKS);
  const [alerts, setAlerts] = useState<AlertItem[]>(INITIAL_ALERTS);
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>(INITIAL_RECOMMENDATIONS);

  // 3. Modals & Drawers
  const [isAiAssistantOpen, setIsAiAssistantOpen] = useState(false);
  const [isReoptimizationOpen, setIsReoptimizationOpen] = useState(false);
  const [isExplainOpen, setIsExplainOpen] = useState(false);
  const [selectedRecommendation, setSelectedRecommendation] = useState<AIRecommendation | null>(null);

  // 4. Engines
  const mlEngine = useMemo(() => new MLEngine(), []);
  const optimizationEngine = useMemo(() => new OptimizationEngine(), []);

  // Filter records by port
  const portRecords = useMemo(
    () => allRecords.filter((r) => r.Port_Name === currentPort),
    [allRecords, currentPort]
  );

  // Handlers
  const handleExplainRecommendation = (rec: AIRecommendation) => {
    setSelectedRecommendation(rec);
    setIsExplainOpen(true);
  };

  const handleApplyRecommendation = (recId: string) => {
    setRecommendations((prev) =>
      prev.map((r) => (r.id === recId ? { ...r, status: "Applied" as const } : r))
    );
  };

  const handleAcknowledgeAlert = (alertId: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, isResolved: true } : a))
    );
  };

  const handleRunReoptimization = (disruption: ReOptimizationDisruption): ReOptimizationResult => {
    return optimizationEngine.runDynamicReoptimization(disruption);
  };

  const handleApplyReoptimization = (result: ReOptimizationResult) => {
    // Add new recommendation reflecting applied plan
    const newRec: AIRecommendation = {
      id: `REC-REOPT-${Date.now()}`,
      category: "Dynamic Re-Optimization",
      title: `Applied Schedule for: ${result.disruption.title}`,
      recommendation: result.actionLog[0] || "Re-optimized berths and crane gangs applied.",
      reason: result.disruption.description,
      expectedImpact: {
        waitingTimeDiffHours: -+(result.oldSchedule.avgWaitingTimeHours - result.newSchedule.avgWaitingTimeHours).toFixed(1),
        turnaroundDiffHours: -+(result.oldSchedule.avgTurnaroundHours - result.newSchedule.avgTurnaroundHours).toFixed(1),
        costReductionPct: 9.2,
        throughputGainPct: 18.0,
        co2ReductionKg: 420,
      },
      confidence: "High",
      confidenceScore: 96,
      status: "Applied",
      timestamp: "Just now",
    };
    setRecommendations([newRec, ...recommendations]);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Navigation Bar */}
      <Navbar
        currentPort={currentPort}
        userRole={userRole}
        onPortChange={setCurrentPort}
        onRoleChange={setUserRole}
        onOpenAiAssistant={() => setIsAiAssistantOpen(true)}
        onOpenReoptimization={() => setIsReoptimizationOpen(true)}
        activeSection={activeSection}
        onNavigate={setActiveSection}
      />

      {/* Main Content Area: Sidebar + Active View */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Navigation Sidebar */}
        <Sidebar activeSection={activeSection} onSelectSection={setActiveSection} userRole={userRole} alertCount={alerts.filter(a => !a.isResolved).length} />

        {/* Dynamic Viewport */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 custom-scrollbar bg-[#f8fafc]">
          <div className="max-w-7xl mx-auto">
            {activeSection === "overview" && (
              <OverviewView
                records={portRecords}
                berths={berths}
                cranes={cranes}
                yardBlocks={yardBlocks}
                recommendations={recommendations}
                alerts={alerts}
                onExplainRecommendation={handleExplainRecommendation}
                onApplyRecommendation={handleApplyRecommendation}
                onNavigate={setActiveSection}
              />
            )}

            {activeSection === "live-operations" && (
              <LiveOperationsView
                records={portRecords}
                berths={berths}
                cranes={cranes}
                yardBlocks={yardBlocks}
                trucks={trucks}
              />
            )}

            {activeSection === "ship-scheduling" && (
              <ShipSchedulingView
                records={portRecords}
                optimizationEngine={optimizationEngine}
                onExplainDecision={handleExplainRecommendation}
              />
            )}

            {activeSection === "berth-optimisation" && (
              <BerthOptimisationView
                berths={berths}
                records={portRecords}
                optimizationEngine={optimizationEngine}
              />
            )}

            {activeSection === "crane-optimisation" && (
              <CraneOptimisationView
                cranes={cranes}
                onApplyRecommendation={handleApplyRecommendation}
                onExplainRecommendation={handleExplainRecommendation}
              />
            )}

            {activeSection === "yard-optimisation" && (
              <YardOptimisationView yardBlocks={yardBlocks} />
            )}

            {activeSection === "truck-gate" && <TruckGateView trucks={trucks} />}

            {activeSection === "ai-predictions" && <AiPredictionsView mlEngine={mlEngine} />}

            {activeSection === "what-if-simulator" && (
              <WhatIfSimulatorView optimizationEngine={optimizationEngine} />
            )}

            {activeSection === "digital-twin" && (
              <DigitalTwinView berths={berths} cranes={cranes} yardBlocks={yardBlocks} />
            )}

            {activeSection === "kpi-analytics" && <KpiAnalyticsView records={portRecords} />}

            {activeSection === "alerts" && (
              <AlertsView
                alerts={alerts}
                onAcknowledgeAlert={handleAcknowledgeAlert}
                onExplainDecision={handleExplainRecommendation}
              />
            )}

            {activeSection === "settings-data" && (
              <SettingsDataView
                records={allRecords}
                currentPort={currentPort}
                onUpdateDataset={setAllRecords}
              />
            )}
          </div>
        </main>
      </div>

      {/* AI Assistant Chat Drawer */}
      <AiAssistantDrawer
        isOpen={isAiAssistantOpen}
        onClose={() => setIsAiAssistantOpen(false)}
        currentPort={currentPort}
        userRole={userRole}
      />

      {/* Dynamic Re-Optimization Modal */}
      <ReOptimizationModal
        isOpen={isReoptimizationOpen}
        onClose={() => setIsReoptimizationOpen(false)}
        onRunReoptimization={handleRunReoptimization}
        onApplyPlan={handleApplyReoptimization}
      />

      {/* Explain Decision (XAI) Modal */}
      <ExplainDecisionModal
        isOpen={isExplainOpen}
        onClose={() => setIsExplainOpen(false)}
        recommendation={selectedRecommendation}
      />
    </div>
  );
}
export default App;
