import { PortRecord, PortName, VesselType, WeatherCondition, CongestionLevel } from "../types";

const PORTS: PortName[] = ["Visakhapatnam", "Gangavaram", "Krishnapatnam", "Machilipatnam"];
const VESSEL_TYPES: VesselType[] = ["Feeder", "Panamax", "Post-Panamax", "ULCV"];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const WEATHER_CONDITIONS: WeatherCondition[] = ["Normal", "Rain", "Heavy Rain", "Storm"];

// Seeded PRNG for reproducible synthetic dataset of 2,000 rows
function pseudoRandom(seed: number) {
  const x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

export function generateSyntheticDataset(count = 2000): PortRecord[] {
  const records: PortRecord[] = [];

  for (let i = 1; i <= count; i++) {
    const r1 = pseudoRandom(i * 13 + 7);
    const r2 = pseudoRandom(i * 17 + 11);
    const r3 = pseudoRandom(i * 19 + 23);
    const r4 = pseudoRandom(i * 29 + 31);
    const r5 = pseudoRandom(i * 37 + 41);
    const r6 = pseudoRandom(i * 43 + 47);
    const r7 = pseudoRandom(i * 53 + 59);
    const r8 = pseudoRandom(i * 61 + 67);

    const port = PORTS[Math.floor(r1 * PORTS.length)];
    const vesselType = VESSEL_TYPES[Math.floor(r2 * VESSEL_TYPES.length)];
    const arrivalDay = DAYS[Math.floor(r3 * DAYS.length)];
    const arrivalHour = Math.floor(r4 * 24);

    let teu = 1200;
    let berthLength = 240;
    let berthDepth = 13.0;
    let craneCount = 2;

    if (vesselType === "Feeder") {
      teu = Math.round(500 + r5 * 1700);
      berthLength = Math.round(220 + r6 * 40);
      berthDepth = +(12.5 + r7 * 1.5).toFixed(1);
      craneCount = Math.min(3, Math.max(1, Math.round(1 + r8 * 2)));
    } else if (vesselType === "Panamax") {
      teu = Math.round(3000 + r5 * 2200);
      berthLength = Math.round(290 + r6 * 50);
      berthDepth = +(14.0 + r7 * 1.5).toFixed(1);
      craneCount = Math.min(4, Math.max(2, Math.round(2 + r8 * 2)));
    } else if (vesselType === "Post-Panamax") {
      teu = Math.round(6500 + r5 * 3500);
      berthLength = Math.round(350 + r6 * 60);
      berthDepth = +(15.5 + r7 * 1.5).toFixed(1);
      craneCount = Math.min(5, Math.max(3, Math.round(3 + r8 * 2)));
    } else {
      // ULCV
      teu = Math.round(12000 + r5 * 6500);
      berthLength = Math.round(390 + r6 * 50);
      berthDepth = +(16.8 + r7 * 1.7).toFixed(1);
      craneCount = Math.min(6, Math.max(4, Math.round(4 + r8 * 2)));
    }

    const containerCount = Math.round(teu * (0.68 + r6 * 0.08));
    const berthId = `Berth_0${Math.floor(r7 * 6) + 1}`;
    const craneProductivity = +(24 + r3 * 14).toFixed(1); // 24 to 38 moves/hr
    const craneIdleTime = +(0.3 + r4 * 3.8).toFixed(1); // hours
    const equipmentAvailability = +(78 + r2 * 21).toFixed(1); // 78% to 99%

    const yardCapacity = Math.round(12000 + r1 * 13000);
    const yardUtilization = +(45 + r5 * 46).toFixed(1); // 45% to 91%
    const currentYardContainers = Math.round((yardUtilization / 100) * yardCapacity);
    const yardDistance = Math.round(180 + r8 * 920);

    // Weather condition distribution
    let weather: WeatherCondition = "Normal";
    if (r6 > 0.88) weather = "Storm";
    else if (r6 > 0.72) weather = "Heavy Rain";
    else if (r6 > 0.52) weather = "Rain";

    let weatherImpactMultiplier = 1.0;
    if (weather === "Rain") weatherImpactMultiplier = 1.18;
    else if (weather === "Heavy Rain") weatherImpactMultiplier = 1.45;
    else if (weather === "Storm") weatherImpactMultiplier = 1.85;

    // Congestion score
    const congestionScore = Math.min(
      98,
      Math.max(
        12,
        Math.round(
          yardUtilization * 0.45 +
            (100 - equipmentAvailability) * 0.35 +
            (weatherImpactMultiplier - 1) * 35 +
            (arrivalHour >= 8 && arrivalHour <= 18 ? 12 : 2) +
            (r7 - 0.5) * 10
        )
      )
    );

    let congestionLevel: CongestionLevel = "Low";
    if (congestionScore > 78) congestionLevel = "Critical";
    else if (congestionScore > 62) congestionLevel = "High";
    else if (congestionScore > 40) congestionLevel = "Medium";

    // Outcomes
    const rawMoves = containerCount / (craneCount * craneProductivity);
    const handlingTime = +(rawMoves * weatherImpactMultiplier).toFixed(2);
    const waitingTime = +(
      Math.max(0.6, (congestionScore / 100) * 11.5 * (vesselType === "ULCV" ? 1.4 : 1.0) + (r4 - 0.5) * 2.2)
    ).toFixed(2);
    const berthOccupancy = +(handlingTime + 1.4).toFixed(2);
    const throughputTeuPerHour = +(teu / Math.max(1, handlingTime)).toFixed(2);
    const postOpYardUtil = Math.min(96, +(yardUtilization + (r2 - 0.45) * 8).toFixed(1));
    const dwellTimeHours = Math.round(24 + (congestionScore / 100) * 68 + r3 * 18);

    const costScore = Math.min(
      99,
      Math.max(
        18,
        Math.round(
          waitingTime * 2.8 +
            handlingTime * 1.4 +
            craneIdleTime * 4.2 +
            (congestionScore * 0.3) +
            (r8 * 8)
        )
      )
    );

    const padId = String(i).padStart(4, "0");
    records.push({
      Vessel_ID: `VESSEL_${padId}`,
      Record_ID: `REC-${String(i).padStart(5, "0")}`,
      Port: port,
      Port_Name: port,
      Vessel_Type: vesselType,
      Arrival_Day: arrivalDay,
      Arrival_Hour: arrivalHour,
      TEU: teu,
      Container_Count: containerCount,
      Berth_ID: berthId,
      Berth_Length_m: berthLength,
      Berth_Depth_m: berthDepth,
      Crane_Count: craneCount,
      Crane_Productivity_moves_per_hour: craneProductivity,
      Crane_Idle_Time_Hours: craneIdleTime,
      Equipment_Availability_pct: equipmentAvailability,
      Yard_Capacity_Containers: yardCapacity,
      Current_Yard_Containers: currentYardContainers,
      Yard_Utilization_pct: yardUtilization,
      Yard_Utilization_Pct: yardUtilization,
      Yard_Distance_m: yardDistance,
      Post_Operation_Yard_Utilization_pct: postOpYardUtil,
      Container_Dwell_Time_Hours: dwellTimeHours,
      Weather_Condition: weather,
      Congestion_Score: congestionScore,
      Congestion_Level: congestionLevel,
      Waiting_Time_Hours: waitingTime,
      Handling_Time_Hours: handlingTime,
      Berth_Occupancy_Hours: berthOccupancy,
      Throughput_TEU_per_Hour: throughputTeuPerHour,
      Operational_Cost_Score: costScore,
      Operating_Cost_Score: costScore,
    });
  }

  return records;
}

export const INITIAL_DATASET = generateSyntheticDataset(2000);
export const generateSyntheticPortDataset = generateSyntheticDataset;

export function exportDatasetToCSV(records: PortRecord[]): string {
  if (records.length === 0) return "";
  const headers = Object.keys(records[0]).join(",");
  const rows = records.map((r) =>
    Object.values(r)
      .map((val) => (typeof val === "string" && val.includes(",") ? `"${val}"` : val))
      .join(",")
  );
  return [headers, ...rows].join("\n");
}
