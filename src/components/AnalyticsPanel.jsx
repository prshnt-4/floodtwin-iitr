import { useState } from "react";
import FloodStats from "./FloodStats";
import BuildingStats from "./BuildingStats";

function AnalyticsPanel({
  terrain,
  buildings,
  waterElevation,
}) {
  const [activeTab, setActiveTab] = useState("terrain");

  if (!terrain) return null;

  return (
    <div className="analytics-panel">
      <div className="analytics-panel-header">
        <h3>Flood Analytics</h3>

        <span className="stats-live-badge">
          LIVE
        </span>
      </div>

      <div className="analytics-tabs">
        <button
          className={
            activeTab === "terrain" ? "active" : ""
          }
          onClick={() => setActiveTab("terrain")}
        >
          Terrain
        </button>

        <button
          className={
            activeTab === "buildings" ? "active" : ""
          }
          onClick={() => setActiveTab("buildings")}
        >
          Buildings
        </button>
      </div>

      <div className="analytics-panel-content">
        {activeTab === "terrain" ? (
          <FloodStats
            terrain={terrain}
            waterElevation={waterElevation}
          />
        ) : (
          <BuildingStats
            buildings={buildings}
            terrain={terrain}
            waterElevation={waterElevation}
          />
        )}
      </div>
    </div>
  );
}

export default AnalyticsPanel;