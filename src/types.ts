export type PortName = "Visakhapatnam" | "Gangavaram" | "Krishnapatnam" | "Machilipatnam";
export type VesselType = "Feeder" | "Panamax" | "Post-Panamax" | "ULCV";
export type WeatherCondition = "Normal" | "Rain" | "Heavy Rain" | "Storm";
export type CongestionLevel = "Low" | "Medium" | "High" | "Critical";
export type ContainerPriority = "CRITICAL" | "HIGH" | "NORMAL" | "LOW";
export type OperationalStatus = "Arriving" | "Waiting" | "Berthing" | "Loading" | "Unloading" | "Completed" | "Delayed";
export type UserRole =
  | "Operations Manager"
  | "Port Operations Manager"
  | "Berth Planner"
  | "Crane Supervisor"
  | "Yard Master"
  | "Gate Coordinator"
  | "Executive / Logistics Analyst"
  | "Crane/Yard Supervisor"
  | "Port Management"
  | "Data/ML Administrator";

export type NavigationSection =
  | "overview"
  | "live-operations"
  | "ship-scheduling"
  | "berth-optimisation"
  | "crane-optimisation"
  | "yard-optimisation"
  | "truck-gate"
  | "ai-predictions"
  | "what-if-simulator"
  | "digital-twin"
  | "kpi-analytics"
  | "alerts"
  | "settings-data";

export interface PortRecord {
  Record_ID?: string;
  Vessel_ID: string;
  Port: PortName;
  Port_Name?: string;
  Vessel_Type: VesselType;
  Arrival_Day: string;
  Arrival_Hour: number;
  TEU: number;
  Container_Count: number;
  Berth_ID: string;
  Berth_Length_m: number;
  Berth_Depth_m: number;
  Crane_Count: number;
  Crane_Productivity_moves_per_hour: number;
  Crane_Idle_Time_Hours: number;
  Equipment_Availability_pct: number;
  Yard_Capacity_Containers: number;
  Current_Yard_Containers: number;
  Yard_Utilization_pct: number;
  Yard_Utilization_Pct?: number;
  Yard_Distance_m: number;
  Post_Operation_Yard_Utilization_pct: number;
  Container_Dwell_Time_Hours: number;
  Weather_Condition: WeatherCondition;
  Congestion_Score: number;
  Congestion_Level: CongestionLevel;
  Waiting_Time_Hours: number;
  Handling_Time_Hours: number;
  Berth_Occupancy_Hours: number;
  Throughput_TEU_per_Hour: number;
  Operational_Cost_Score: number;
  Operating_Cost_Score?: number;
}

export interface BerthInfo {
  id: string;
  name: string;
  port: PortName;
  length_m: number;
  depth_m: number;
  status: "Available" | "Occupied" | "Maintenance" | "Reserved";
  currentVesselId?: string;
  occupancyPct: number;
  availableFromHour: number;
  maxVesselType: VesselType;
}

export interface CraneInfo {
  id: string;
  berthId: string;
  status: "Available" | "Working" | "Reduced efficiency" | "Breakdown";
  currentVesselId?: string;
  productivity: number; // moves/hr
  utilizationPct: number;
  idleTimeHours: number;
  healthScore: number; // 0-100%
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  operatingHours: number;
  lastInspectionDaysAgo: number;
}

export interface YardBlock {
  id: string;
  name: string;
  capacity: number;
  occupied: number;
  utilizationPct: number;
  distanceToBerthM: number;
  distanceToGateM: number;
  congestionLevel: CongestionLevel;
  blockType: "Import" | "Export" | "Reefer" | "Empty" | "Hazmat";
}

export interface TruckGateInfo {
  id: string;
  gateNumber: number;
  truckId: string;
  containerId: string;
  appointmentTime: string;
  queueTimeMinutes: number;
  status: "In Queue" | "Processing" | "Completed" | "Delayed";
  dwellTimeTargetMinutes: number;
}

export interface AIRecommendation {
  id: string;
  category: "Scheduling" | "Berth Allocation" | "Crane Optimization" | "Yard Placement" | "Disruption Recovery" | "Carbon Reduction" | "Dynamic Re-Optimization" | string;
  title: string;
  vesselId?: string;
  recommendation: string;
  reason: string;
  expectedImpact: {
    waitingTimeDiffHours: number;
    turnaroundDiffHours: number;
    costReductionPct: number;
    throughputGainPct: number;
    co2ReductionKg: number;
  };
  confidence: "High" | "Medium" | "Low";
  confidenceScore: number;
  status: "Pending" | "Applied" | "Dismissed";
  timestamp: string;
}

export interface AlertItem {
  id: string;
  severity: "critical" | "warning" | "info";
  priority?: "High" | "Medium" | "Low";
  category?: "Maintenance" | "Operations" | "Congestion" | "Safety" | "Weather" | string;
  title: string;
  problem: string;
  cause: string;
  impact: string;
  recommendedAction: string;
  suggestedAction?: string;
  expectedImprovement: string;
  timestamp: string;
  isResolved: boolean;
  affectedEntity: string;
  affectedResource?: string;
}

export interface MLModelMetrics {
  modelName: string;
  target: string;
  type: "regression" | "classification";
  mae?: number;
  rmse?: number;
  r2?: number;
  accuracy?: number;
  precision?: number;
  recall?: number;
  f1?: number;
  isTrained: boolean;
  trainedDate?: string;
  trainingSamples?: number;
  confusionMatrix?: number[][];
  featureImportances?: { feature: string; importance: number }[];
}

export interface WhatIfScenarioInput {
  craneCount: number;
  truckCount: number;
  yardCapacityPct: number;
  vesselArrivalSurgePct: number;
  weather: WeatherCondition;
  craneProductivityMovesPerHour: number;
  equipmentAvailabilityPct: number;
  berthAvailabilityPct: number;
}

export interface OptimizationWeights {
  speed: number; // 0-100
  cost: number; // 0-100
  throughput: number; // 0-100
  sustainability: number; // 0-100
  servicePriority: number; // 0-100
}

export type NavSection =
  | "overview"
  | "live-operations"
  | "ship-scheduling"
  | "berth-optimisation"
  | "crane-optimisation"
  | "yard-optimisation"
  | "truck-gate"
  | "ai-predictions"
  | "what-if"
  | "digital-twin"
  | "predictive-maintenance"
  | "sustainability"
  | "analytics"
  | "dataset-ml"
  | "alerts"
  | "settings";
