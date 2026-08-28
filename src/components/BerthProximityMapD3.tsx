import React, { useEffect, useRef, useState, useMemo } from "react";
import * as d3 from "d3";
import {
  Ship,
  Navigation,
  Compass,
  Anchor,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Eye,
  Layers,
  Info,
  Shield,
  Activity,
  Maximize2,
} from "lucide-react";
import { BerthInfo, VesselType } from "../types";

export interface SimulatedShip {
  id: string;
  name: string;
  type: VesselType;
  teu: number;
  length_m: number;
  beam_m: number;
  draft_m: number;
  speed_knots: number;
  heading_deg: number;
  targetBerthId: string;
  status: "Berthed" | "Maneuvering" | "Inbound Channel" | "Outer Anchorage" | "Departing";
  // Coordinates in virtual harbor space [0..920, 0..460]
  x: number;
  y: number;
  destinationX: number;
  destinationY: number;
}

interface BerthProximityMapD3Props {
  berths: BerthInfo[];
  currentHour: number;
  strategyMode: "optimised" | "current";
  onSelectShip?: (ship: SimulatedShip | null) => void;
}

export const BerthProximityMapD3: React.FC<BerthProximityMapD3Props> = ({
  berths,
  currentHour,
  strategyMode,
  onSelectShip,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [selectedShipId, setSelectedShipId] = useState<string | null>(null);
  const [showProximityLines, setShowProximityLines] = useState(true);
  const [showSafetyRadii, setShowSafetyRadii] = useState(true);
  const [showFairway, setShowFairway] = useState(true);
  const [showSpeedVectors, setShowSpeedVectors] = useState(true);
  const [hoveredShip, setHoveredShip] = useState<SimulatedShip | null>(null);

  // Berth geometric positions in virtual map coordinate space [920 x 460]
  const berthPositions = useMemo(() => {
    return [
      { id: "B01", x: 130, y: 110, length: 340, angle: -10, name: "Quay 1 (ULCV North)" },
      { id: "B02", x: 230, y: 128, length: 360, angle: -10, name: "Quay 2 (ULCV South)" },
      { id: "B03", x: 330, y: 146, length: 310, angle: -10, name: "Quay 3 (Post-Panamax)" },
      { id: "B04", x: 430, y: 164, length: 280, angle: -10, name: "Quay 4 (Panamax)" },
      { id: "B05", x: 530, y: 182, length: 240, angle: -10, name: "Quay 5 (Feeder East)" },
      { id: "B06", x: 630, y: 200, length: 220, angle: -10, name: "Quay 6 (Feeder West)" },
    ];
  }, []);

  // Compute real-time simulated vessel fleet based on currentHour & strategyMode
  const vessels: SimulatedShip[] = useMemo(() => {
    const timeT = currentHour + 0.05;
    const isOpt = strategyMode === "optimised";

    // 8 distinct vessels in the port area approaching, berthed, or at anchorage
    const shipsData: SimulatedShip[] = [
      {
        id: "V-101",
        name: "CMA CGM ANTOINE",
        type: "ULCV",
        teu: 14200,
        length_m: 366,
        beam_m: 51,
        draft_m: 15.2,
        speed_knots: isOpt ? 0.0 : 0.0,
        heading_deg: 80,
        targetBerthId: "B01",
        status: "Berthed",
        x: 130,
        y: 110,
        destinationX: 130,
        destinationY: 110,
      },
      {
        id: "V-102",
        name: "MSC LA SPEZIA",
        type: "ULCV",
        teu: 13800,
        length_m: 365,
        beam_m: 48,
        draft_m: 14.8,
        speed_knots: isOpt ? 0.0 : 0.0,
        heading_deg: 80,
        targetBerthId: "B02",
        status: "Berthed",
        x: 230,
        y: 128,
        destinationX: 230,
        destinationY: 128,
      },
      {
        id: "V-103",
        name: "MAERSK TAURUS",
        type: "Post-Panamax",
        teu: 9600,
        length_m: 300,
        beam_m: 42,
        draft_m: 13.5,
        speed_knots: 4.2,
        heading_deg: 295,
        targetBerthId: "B03",
        status: "Maneuvering",
        // Position slowly approaches B03 through turning basin
        x: 330 + Math.cos((timeT * 0.3)) * 45 + (isOpt ? 10 : 35),
        y: 210 + Math.sin((timeT * 0.3)) * 30 + (isOpt ? 5 : 20),
        destinationX: 330,
        destinationY: 146,
      },
      {
        id: "V-104",
        name: "HAPAG LLOYD MUMBAI",
        type: "Panamax",
        teu: 4800,
        length_m: 260,
        beam_m: 32,
        draft_m: 11.8,
        speed_knots: 8.5,
        heading_deg: 305,
        targetBerthId: "B04",
        status: "Inbound Channel",
        // Moving along the fairway channel
        x: 580 - ((timeT * 12) % 180),
        y: 310 - ((timeT * 6) % 90),
        destinationX: 430,
        destinationY: 164,
      },
      {
        id: "V-105",
        name: "EVERGREEN FORTUNE",
        type: "Panamax",
        teu: 5200,
        length_m: 275,
        beam_m: 32,
        draft_m: 12.0,
        speed_knots: 0.2,
        heading_deg: 140,
        targetBerthId: "B04",
        status: "Outer Anchorage",
        // Anchored in outer anchorage zone
        x: 780 + Math.sin(timeT * 0.2) * 8,
        y: 120 + Math.cos(timeT * 0.2) * 6,
        destinationX: 430,
        destinationY: 164,
      },
      {
        id: "V-106",
        name: "WAN HAI 512",
        type: "Feeder",
        teu: 2600,
        length_m: 195,
        beam_m: 28,
        draft_m: 9.4,
        speed_knots: isOpt ? 0.0 : 0.0,
        heading_deg: 80,
        targetBerthId: "B05",
        status: "Berthed",
        x: 530,
        y: 182,
        destinationX: 530,
        destinationY: 182,
      },
      {
        id: "V-107",
        name: "PACIFIC TRADER",
        type: "Feeder",
        teu: 1850,
        length_m: 172,
        beam_m: 26,
        draft_m: 8.6,
        speed_knots: 6.8,
        heading_deg: 320,
        targetBerthId: "B06",
        status: "Inbound Channel",
        x: 720 - ((timeT * 9) % 140),
        y: 360 - ((timeT * 7) % 110),
        destinationX: 630,
        destinationY: 200,
      },
      {
        id: "V-108",
        name: "ONE ARCADIA",
        type: "Post-Panamax",
        teu: 8800,
        length_m: 294,
        beam_m: 40,
        draft_m: 13.0,
        speed_knots: 0.1,
        heading_deg: 160,
        targetBerthId: "B03",
        status: "Outer Anchorage",
        x: 820 + Math.sin(timeT * 0.15) * 5,
        y: 240 + Math.cos(timeT * 0.15) * 8,
        destinationX: 330,
        destinationY: 146,
      },
    ];

    return shipsData;
  }, [currentHour, strategyMode]);

  // Selected ship object
  const activeShip = useMemo(() => {
    return vessels.find((v) => v.id === selectedShipId) || hoveredShip || null;
  }, [vessels, selectedShipId, hoveredShip]);

  // D3 Rendering & Zoom Setup
  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    const width = 920;
    const height = 460;

    // Clean up previous elements inside zoomable group
    svg.selectAll(".map-content").remove();

    // Create main container group for zooming and panning
    const g = svg.append("g").attr("class", "map-content");

    // Configure D3 Zoom
    const zoomBehavior = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.8, 3.5])
      .translateExtent([
        [-100, -100],
        [width + 200, height + 200],
      ])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });

    svg.call(zoomBehavior);

    // 1. Water Background with subtle nautical grid & depth gradient
    const defs = svg.select("defs").empty() ? svg.append("defs") : svg.select("defs");

    // Sea depth gradient
    if (defs.select("#seaGradient").empty()) {
      const seaGrad = defs
        .append("linearGradient")
        .attr("id", "seaGradient")
        .attr("x1", "0%")
        .attr("y1", "0%")
        .attr("x2", "100%")
        .attr("y2", "100%");

      seaGrad.append("stop").attr("offset", "0%").attr("stop-color", "#f0f7ff");
      seaGrad.append("stop").attr("offset", "50%").attr("stop-color", "#e0f2fe");
      seaGrad.append("stop").attr("offset", "100%").attr("stop-color", "#bae6fd");
    }

    // Proximity line pulse animation marker
    if (defs.select("#proximityPulse").empty()) {
      defs
        .append("marker")
        .attr("id", "berthArrow")
        .attr("viewBox", "0 0 10 10")
        .attr("refX", 6)
        .attr("refY", 5)
        .attr("markerWidth", 6)
        .attr("markerHeight", 6)
        .attr("orient", "auto-start-reverse")
        .append("path")
        .attr("d", "M 0 1 L 8 5 L 0 9 z")
        .attr("fill", "#2563eb");
    }

    // Render Base Water Canvas
    g.append("rect")
      .attr("width", width)
      .attr("height", height)
      .attr("fill", "url(#seaGradient)")
      .attr("rx", 6);

    // 2. Nautical Depth Contours (Bathymetric Lines)
    const bathymetry = g.append("g").attr("class", "bathymetry");

    // 20m Depth Contour (Outer deep water)
    bathymetry
      .append("path")
      .attr(
        "d",
        "M 650 0 C 690 120, 710 260, 680 460 L 920 460 L 920 0 Z"
      )
      .attr("fill", "#93c5fd")
      .attr("fill-opacity", 0.25);

    // 16.5m Depth Contour (Navigational Basin)
    bathymetry
      .append("path")
      .attr(
        "d",
        "M 300 0 C 350 140, 480 320, 720 460 L 920 460 L 920 0 Z"
      )
      .attr("fill", "#bae6fd")
      .attr("fill-opacity", 0.35);

    // Depth label annotations
    bathymetry
      .append("text")
      .attr("x", 810)
      .attr("y", 40)
      .attr("fill", "#0369a1")
      .attr("font-size", "10px")
      .attr("font-weight", "600")
      .attr("font-family", "monospace")
      .text("20.0m Deepwater Anchorage");

    bathymetry
      .append("text")
      .attr("x", 480)
      .attr("y", 430)
      .attr("fill", "#0284c7")
      .attr("font-size", "10px")
      .attr("font-weight", "600")
      .attr("font-family", "monospace")
      .text("16.5m Approach Channel");

    // 3. Shoreline & Terminal Quay Landmass
    const landGroup = g.append("g").attr("class", "landmass");

    // Terminal Wharf & Land polygon
    landGroup
      .append("polygon")
      .attr("points", "0,0 720,0 720,60 680,210 50,90 0,80")
      .attr("fill", "#f8fafc")
      .attr("stroke", "#cbd5e1")
      .attr("stroke-width", 2);

    // Yard boundary hatching/grid lines
    landGroup
      .append("line")
      .attr("x1", 50)
      .attr("y1", 90)
      .attr("x2", 680)
      .attr("y2", 210)
      .attr("stroke", "#94a3b8")
      .attr("stroke-width", 4)
      .attr("stroke-linecap", "round");

    landGroup
      .append("text")
      .attr("x", 80)
      .attr("y", 45)
      .attr("fill", "#475569")
      .attr("font-size", "11px")
      .attr("font-weight", "700")
      .attr("letter-spacing", "0.08em")
      .text("TERMINAL QUAY APRON & GANTRY RUNWAY");

    // 4. Fairway & Navigational Channel (if enabled)
    if (showFairway) {
      const fairwayGroup = g.append("g").attr("class", "fairway");

      // Main Navigation Channel Path
      fairwayGroup
        .append("path")
        .attr(
          "d",
          "M 880 430 L 620 300 L 400 220 L 260 170"
        )
        .attr("fill", "none")
        .attr("stroke", "#38bdf8")
        .attr("stroke-width", 32)
        .attr("stroke-opacity", 0.35)
        .attr("stroke-linecap", "round");

      fairwayGroup
        .append("path")
        .attr(
          "d",
          "M 880 430 L 620 300 L 400 220 L 260 170"
        )
        .attr("fill", "none")
        .attr("stroke", "#0284c7")
        .attr("stroke-width", 1.5)
        .attr("stroke-dasharray", "6,6");

      // Turning Basin circle
      fairwayGroup
        .append("circle")
        .attr("cx", 360)
        .attr("cy", 210)
        .attr("r", 55)
        .attr("fill", "#38bdf8")
        .attr("fill-opacity", 0.15)
        .attr("stroke", "#0284c7")
        .attr("stroke-width", 1)
        .attr("stroke-dasharray", "4,4");

      fairwayGroup
        .append("text")
        .attr("x", 360)
        .attr("y", 213)
        .attr("text-anchor", "middle")
        .attr("fill", "#0369a1")
        .attr("font-size", "9px")
        .attr("font-weight", "600")
        .text("Turning Basin (Ø 480m)");

      // Outer Anchorage Boundary
      fairwayGroup
        .append("rect")
        .attr("x", 740)
        .attr("y", 80)
        .attr("width", 150)
        .attr("height", 200)
        .attr("fill", "#e0f2fe")
        .attr("fill-opacity", 0.3)
        .attr("stroke", "#0284c7")
        .attr("stroke-width", 1)
        .attr("stroke-dasharray", "5,5")
        .attr("rx", 6);

      fairwayGroup
        .append("text")
        .attr("x", 815)
        .attr("y", 98)
        .attr("text-anchor", "middle")
        .attr("fill", "#0369a1")
        .attr("font-size", "10px")
        .attr("font-weight", "700")
        .text("ANCHORAGE ZONE ALPHA");

      // Navigational Buoys (Port & Starboard)
      const buoys = [
        { x: 860, y: 410, color: "#16a34a", label: "G1" },
        { x: 900, y: 445, color: "#dc2626", label: "R2" },
        { x: 600, y: 280, color: "#16a34a", label: "G3" },
        { x: 640, y: 315, color: "#dc2626", label: "R4" },
        { x: 380, y: 195, color: "#16a34a", label: "G5" },
        { x: 415, y: 235, color: "#dc2626", label: "R6" },
      ];

      buoys.forEach((b) => {
        const buoyG = fairwayGroup.append("g").attr("transform", `translate(${b.x}, ${b.y})`);
        buoyG
          .append("circle")
          .attr("r", 4.5)
          .attr("fill", b.color)
          .attr("stroke", "#ffffff")
          .attr("stroke-width", 1.5)
          .attr("filter", "drop-shadow(0 1px 2px rgba(0,0,0,0.2))");

        buoyG
          .append("text")
          .attr("y", -6)
          .attr("text-anchor", "middle")
          .attr("fill", "#334155")
          .attr("font-size", "8px")
          .attr("font-weight", "bold")
          .text(b.label);
      });
    }

    // 5. Berths (B01 - B06) rendering along Quay line
    const berthsGroup = g.append("g").attr("class", "berths");

    berthPositions.forEach((b) => {
      const berthG = berthsGroup.append("g").attr("transform", `translate(${b.x}, ${b.y})`);

      // Quay fender box
      berthG
        .append("rect")
        .attr("x", -24)
        .attr("y", -14)
        .attr("width", 48)
        .attr("height", 28)
        .attr("fill", "#ffffff")
        .attr("stroke", "#0f172a")
        .attr("stroke-width", 1.5)
        .attr("rx", 3)
        .attr("filter", "drop-shadow(0 1px 3px rgba(0,0,0,0.08))");

      // Berth label
      berthG
        .append("text")
        .attr("y", 4)
        .attr("text-anchor", "middle")
        .attr("fill", "#0f172a")
        .attr("font-size", "10px")
        .attr("font-weight", "800")
        .text(b.id);

      // STS Crane icons sitting on quay
      berthG
        .append("circle")
        .attr("cx", -10)
        .attr("cy", -18)
        .attr("r", 3.5)
        .attr("fill", "#2563eb");

      berthG
        .append("circle")
        .attr("cx", 10)
        .attr("cy", -18)
        .attr("r", 3.5)
        .attr("fill", "#2563eb");
    });

    // 6. Proximity Vectors & Distance Lines (Connecting ships to their assigned berths)
    if (showProximityLines) {
      const proximityGroup = g.append("g").attr("class", "proximity-lines");

      vessels.forEach((v) => {
        const targetBerth = berthPositions.find((b) => b.id === v.targetBerthId);
        if (!targetBerth) return;

        const dx = targetBerth.x - v.x;
        const dy = targetBerth.y - v.y;
        const distancePx = Math.sqrt(dx * dx + dy * dy);
        const distanceNm = (distancePx * 0.012).toFixed(1);
        const distanceM = Math.round(distancePx * 22);

        const isSelected = selectedShipId === v.id;
        const isBerthed = v.status === "Berthed" || distancePx < 10;

        if (!isBerthed) {
          // Draw dashed proximity line
          proximityGroup
            .append("line")
            .attr("x1", v.x)
            .attr("y1", v.y)
            .attr("x2", targetBerth.x)
            .attr("y2", targetBerth.y)
            .attr("stroke", isSelected ? "#2563eb" : "#3b82f6")
            .attr("stroke-width", isSelected ? 2.5 : 1.5)
            .attr("stroke-dasharray", isSelected ? "4,3" : "5,4")
            .attr("stroke-opacity", isSelected ? 0.95 : 0.65)
            .attr("marker-end", isSelected ? "url(#berthArrow)" : undefined);

          // Proximity Distance Badge in midpoint
          const midX = (v.x + targetBerth.x) / 2;
          const midY = (v.y + targetBerth.y) / 2;

          const badgeG = proximityGroup
            .append("g")
            .attr("transform", `translate(${midX}, ${midY})`);

          badgeG
            .append("rect")
            .attr("x", -36)
            .attr("y", -9)
            .attr("width", 72)
            .attr("height", 18)
            .attr("fill", isSelected ? "#0f172a" : "#ffffff")
            .attr("stroke", isSelected ? "#2563eb" : "#93c5fd")
            .attr("stroke-width", 1)
            .attr("rx", 3)
            .attr("filter", "drop-shadow(0 1px 2px rgba(0,0,0,0.12))");

          badgeG
            .append("text")
            .attr("y", 3.5)
            .attr("text-anchor", "middle")
            .attr("fill", isSelected ? "#ffffff" : "#1e40af")
            .attr("font-size", "8.5px")
            .attr("font-weight", "700")
            .attr("font-family", "monospace")
            .text(`${distanceNm}nm (${distanceM}m)`);
        } else {
          // Berthed indicator ring
          proximityGroup
            .append("circle")
            .attr("cx", targetBerth.x)
            .attr("cy", targetBerth.y)
            .attr("r", 20)
            .attr("fill", "none")
            .attr("stroke", "#16a34a")
            .attr("stroke-width", 1.5)
            .attr("stroke-dasharray", "3,3");
        }
      });
    }

    // 7. Ships Fleet Rendering
    const shipsGroup = g.append("g").attr("class", "ships");

    vessels.forEach((v) => {
      const shipG = shipsGroup
        .append("g")
        .attr("class", `ship-node ship-${v.id}`)
        .attr("transform", `translate(${v.x}, ${v.y}) rotate(${v.heading_deg})`)
        .style("cursor", "pointer")
        .on("click", (e) => {
          e.stopPropagation();
          const newId = selectedShipId === v.id ? null : v.id;
          setSelectedShipId(newId);
          if (onSelectShip) onSelectShip(newId ? v : null);
        })
        .on("mouseenter", () => {
          setHoveredShip(v);
        })
        .on("mouseleave", () => {
          setHoveredShip(null);
        });

      const isSelected = selectedShipId === v.id;
      const isBerthed = v.status === "Berthed";

      // Safety Distance Ring (if enabled)
      if (showSafetyRadii && !isBerthed) {
        const safetyRadius = v.type === "ULCV" ? 34 : v.type === "Post-Panamax" ? 28 : 22;
        shipG
          .append("circle")
          .attr("r", safetyRadius)
          .attr("fill", isSelected ? "#3b82f6" : "#0284c7")
          .attr("fill-opacity", isSelected ? 0.15 : 0.08)
          .attr("stroke", isSelected ? "#2563eb" : "#38bdf8")
          .attr("stroke-width", 1)
          .attr("stroke-dasharray", "2,2");
      }

      // Speed & Heading Vector arrow
      if (showSpeedVectors && v.speed_knots > 0.5) {
        const vectorLength = Math.min(48, v.speed_knots * 5);
        shipG
          .append("line")
          .attr("x1", 0)
          .attr("y1", 0)
          .attr("x2", 0)
          .attr("y2", -vectorLength)
          .attr("stroke", "#e11d48")
          .attr("stroke-width", 1.5)
          .attr("stroke-dasharray", "3,2");

        shipG
          .append("circle")
          .attr("cx", 0)
          .attr("cy", -vectorLength)
          .attr("r", 2)
          .attr("fill", "#e11d48");
      }

      // Ship Hull Geometry based on type
      let shipLength = 32;
      let shipWidth = 12;
      let hullColor = "#1e293b";

      if (v.type === "ULCV") {
        shipLength = 46;
        shipWidth = 16;
        hullColor = "#0f172a";
      } else if (v.type === "Post-Panamax") {
        shipLength = 38;
        shipWidth = 14;
        hullColor = "#1e3a8a";
      } else if (v.type === "Panamax") {
        shipLength = 32;
        shipWidth = 12;
        hullColor = "#0369a1";
      } else {
        shipLength = 24;
        shipWidth = 10;
        hullColor = "#0f766e";
      }

      // Hull path with pointed bow and squared stern
      const halfL = shipLength / 2;
      const halfW = shipWidth / 2;
      const hullPath = `
        M 0,${-halfL}
        L ${halfW},${-halfL * 0.5}
        L ${halfW},${halfL}
        L ${-halfW},${halfL}
        L ${-halfW},${-halfL * 0.5}
        Z
      `;

      shipG
        .append("path")
        .attr("d", hullPath)
        .attr("fill", isSelected ? "#2563eb" : hullColor)
        .attr("stroke", isSelected ? "#ffffff" : "#cbd5e1")
        .attr("stroke-width", isSelected ? 2 : 1)
        .attr("filter", isSelected ? "drop-shadow(0 2px 6px rgba(37,99,235,0.4))" : "drop-shadow(0 1px 3px rgba(0,0,0,0.2))");

      // Container bays visual pattern inside hull
      shipG
        .append("rect")
        .attr("x", -halfW * 0.7)
        .attr("y", -halfL * 0.3)
        .attr("width", halfW * 1.4)
        .attr("height", halfL * 1.0)
        .attr("fill", isSelected ? "#1d4ed8" : "#334155")
        .attr("rx", 1);

      // Superstructure / Bridge
      shipG
        .append("rect")
        .attr("x", -halfW * 0.5)
        .attr("y", halfL * 0.5)
        .attr("width", halfW)
        .attr("height", halfL * 0.3)
        .attr("fill", "#ffffff")
        .attr("rx", 1);

      // Ship Name / ID label billboard (unrotated text above ship for easy reading)
      const labelG = g
        .append("g")
        .attr("transform", `translate(${v.x}, ${v.y - 20})`)
        .style("pointer-events", "none");

      labelG
        .append("rect")
        .attr("x", -32)
        .attr("y", -8)
        .attr("width", 64)
        .attr("height", 14)
        .attr("fill", isSelected ? "#0f172a" : "rgba(255, 255, 255, 0.92)")
        .attr("stroke", isSelected ? "#2563eb" : "#cbd5e1")
        .attr("stroke-width", 0.8)
        .attr("rx", 2);

      labelG
        .append("text")
        .attr("y", 2.5)
        .attr("text-anchor", "middle")
        .attr("fill", isSelected ? "#ffffff" : "#0f172a")
        .attr("font-size", "8px")
        .attr("font-weight", "700")
        .text(v.id);
    });

    // Reset Zoom handler when clicking blank canvas
    svg.on("click", () => {
      setSelectedShipId(null);
      if (onSelectShip) onSelectShip(null);
    });
  }, [
    vessels,
    berthPositions,
    selectedShipId,
    showProximityLines,
    showSafetyRadii,
    showFairway,
    showSpeedVectors,
    onSelectShip,
  ]);

  // Handle Zoom In / Out Buttons
  const handleZoom = (factor: number) => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.transition().duration(300).call(d3.zoom<SVGSVGElement, unknown>().scaleBy as any, factor);
  };

  const handleResetZoom = () => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.transition().duration(400).call(d3.zoom<SVGSVGElement, unknown>().transform as any, d3.zoomIdentity);
  };

  return (
    <div className="space-y-4">
      {/* Map Control Bar & Layer Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-md p-3.5 shadow-xs">
        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 rounded bg-blue-50 border border-blue-200 flex items-center justify-center">
            <Compass className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900">
              D3 Interactive Harbor & Berth Proximity Map
            </h4>
            <p className="text-[11px] text-slate-500">
              Real-time AIS vessel telemetry, nautical proximity vectors & approach fairway
            </p>
          </div>
        </div>

        {/* Layer Switches & Zoom Controls */}
        <div className="flex items-center flex-wrap gap-2">
          {/* Layer toggles */}
          <button
            onClick={() => setShowProximityLines(!showProximityLines)}
            className={`px-2.5 py-1 rounded text-xs font-bold transition-all cursor-pointer border flex items-center space-x-1.5 ${
              showProximityLines
                ? "bg-blue-50 border-blue-200 text-blue-700"
                : "bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-700"
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Proximity Vectors</span>
          </button>

          <button
            onClick={() => setShowFairway(!showFairway)}
            className={`px-2.5 py-1 rounded text-xs font-bold transition-all cursor-pointer border flex items-center space-x-1.5 ${
              showFairway
                ? "bg-blue-50 border-blue-200 text-blue-700"
                : "bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-700"
            }`}
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Fairway Channels</span>
          </button>

          <button
            onClick={() => setShowSafetyRadii(!showSafetyRadii)}
            className={`px-2.5 py-1 rounded text-xs font-bold transition-all cursor-pointer border flex items-center space-x-1.5 ${
              showSafetyRadii
                ? "bg-blue-50 border-blue-200 text-blue-700"
                : "bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-700"
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Safety Buffer</span>
          </button>

          {/* Zoom Buttons */}
          <div className="flex items-center space-x-1 bg-slate-100 p-0.5 rounded border border-slate-200">
            <button
              onClick={() => handleZoom(1.3)}
              title="Zoom In"
              className="p-1.5 rounded hover:bg-white text-slate-700 transition-colors cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleZoom(0.7)}
              title="Zoom Out"
              className="p-1.5 rounded hover:bg-white text-slate-700 transition-colors cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleResetZoom}
              title="Reset View"
              className="p-1.5 rounded hover:bg-white text-slate-700 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main SVG D3 Map Canvas & Telemetry HUD Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* SVG Map Container */}
        <div
          ref={containerRef}
          className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-md p-3 shadow-inner relative overflow-hidden flex flex-col justify-center items-center min-h-[380px]"
        >
          {/* Compass Rose in top-right */}
          <div className="absolute top-5 right-5 bg-white/90 backdrop-blur-xs border border-slate-200 rounded-md p-2 shadow-xs pointer-events-none flex items-center space-x-1.5 text-[10px] font-bold text-slate-700">
            <Navigation className="w-3.5 h-3.5 text-blue-600 rotate-45" />
            <span>NORTH 000°</span>
          </div>

          {/* Quick Legend Overlay */}
          <div className="absolute bottom-5 left-5 bg-white/95 backdrop-blur-xs border border-slate-200 rounded-md p-2.5 shadow-xs text-[10px] text-slate-600 space-y-1">
            <div className="font-bold text-slate-900 mb-1">Port Nautical Legend</div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0f172a]" />
              <span>ULCV Ship (14k TEU)</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1e3a8a]" />
              <span>Post-Panamax / Panamax</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-0.5 border-t border-dashed border-blue-600" />
              <span>Berth Proximity Vector</span>
            </div>
          </div>

          <svg
            ref={svgRef}
            viewBox="0 0 920 460"
            className="w-full h-auto max-h-[460px] rounded"
          />
        </div>

        {/* Telemetry & Proximity HUD Side Card */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-md p-5 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center space-x-2">
                <Ship className="w-4 h-4 text-blue-600" />
                <h3 className="font-bold text-sm text-slate-900">
                  {activeShip ? activeShip.name : "Select Vessel on Map"}
                </h3>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                  activeShip
                    ? activeShip.status === "Berthed"
                      ? "bg-green-50 text-green-700 border-green-200"
                      : activeShip.status === "Maneuvering"
                      ? "bg-blue-50 text-blue-700 border-blue-200"
                      : "bg-amber-50 text-amber-700 border-amber-200"
                    : "bg-slate-100 text-slate-600 border-slate-200"
                }`}
              >
                {activeShip ? activeShip.status : "Idle Telemetry"}
              </span>
            </div>

            {activeShip ? (
              <div className="space-y-3 mt-3 text-xs">
                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded border border-slate-200">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase">Vessel ID</span>
                    <p className="font-bold font-mono text-slate-900 mt-0.5">{activeShip.id}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase">Vessel Class</span>
                    <p className="font-bold text-blue-700 mt-0.5">{activeShip.type}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase">Cargo Capacity</span>
                    <p className="font-bold text-slate-900 mt-0.5">{activeShip.teu.toLocaleString()} TEU</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase">Speed & Heading</span>
                    <p className="font-bold text-slate-900 mt-0.5">
                      {activeShip.speed_knots} kts / {activeShip.heading_deg}°
                    </p>
                  </div>
                </div>

                {/* Proximity Details Box */}
                <div className="bg-blue-50/60 border border-blue-200 p-3 rounded space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-blue-900">
                    <span>Target Berth Assignment:</span>
                    <span className="font-mono bg-blue-600 text-white px-2 py-0.5 rounded text-[11px]">
                      {activeShip.targetBerthId}
                    </span>
                  </div>

                  {(() => {
                    const targetBerth = berthPositions.find((b) => b.id === activeShip.targetBerthId);
                    if (!targetBerth) return null;
                    const dx = targetBerth.x - activeShip.x;
                    const dy = targetBerth.y - activeShip.y;
                    const distPx = Math.sqrt(dx * dx + dy * dy);
                    const distNm = (distPx * 0.012).toFixed(2);
                    const distM = Math.round(distPx * 22);
                    const etaMin =
                      activeShip.speed_knots > 0
                        ? Math.round((parseFloat(distNm) / activeShip.speed_knots) * 60)
                        : 0;

                    return (
                      <div className="space-y-1.5 pt-1 text-[11px] text-slate-700">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Nautical Distance:</span>
                          <span className="font-bold font-mono text-slate-900">{distNm} NM ({distM} meters)</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Estimated Berthing ETA:</span>
                          <span className="font-bold text-green-700">
                            {activeShip.status === "Berthed"
                              ? "Moored at Berth"
                              : `${etaMin} Minutes`}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Quay Water Depth:</span>
                          <span className="font-bold text-slate-800">16.0m (Draft: {activeShip.draft_m}m)</span>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <div className="text-[11px] text-slate-500 leading-relaxed bg-slate-50 p-2.5 rounded border border-slate-200">
                  <span className="font-bold text-slate-700">AI Routing Directive: </span>
                  {activeShip.status === "Berthed"
                    ? "Active gantry crane cycles in progress. No berthing queue conflict."
                    : activeShip.status === "Maneuvering"
                    ? "Tug assistance activated. Maintain 4.0 knots max speed in turning basin."
                    : "Proceed along central fairway waypoint G3. Berth clearance expected on schedule."}
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <Ship className="w-8 h-8 mx-auto text-slate-300" />
                <p className="text-xs">Click or hover any vessel node to inspect real-time proximity telemetry.</p>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-200 text-[10px] text-slate-400 flex items-center justify-between font-mono">
            <span>D3 GIS Engine v7.9</span>
            <span>AIS Refresh: 1.2s</span>
          </div>
        </div>
      </div>
    </div>
  );
};
