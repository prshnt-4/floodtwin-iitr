import { useMemo } from "react";
import {
  prepareBuildingData,
  calculateBuildingStats,
} from "../utils/buildingStats.js";

const severityColors = {
  Dry: "#22c55e",
  Low: "#38bdf8",
  Moderate: "#2563eb",
  High: "#7c3aed",
  Severe: "#dc2626",
};

function BuildingStats({
  buildings,
  terrain,
  waterElevation,
}) {
  const buildingData = useMemo(
    () => prepareBuildingData(buildings, terrain),
    [buildings, terrain]
  );

  const stats = useMemo(
    () => calculateBuildingStats(buildingData, waterElevation),
    [buildingData, waterElevation]
  );

  if (!terrain || !stats) return null;

  const metrics = [
    {
      label: "Total Buildings",
      value: stats.totalBuildings,
    },
    {
      label: "Exposed Buildings",
      value: stats.exposedBuildings,
    },
    {
      label: "Dry Buildings",
      value: stats.dryBuildings,
    },
    {
      label: "Partially Submerged",
      value: stats.partiallySubmerged,
    },
    {
      label: "Fully Submerged",
      value: stats.fullySubmerged,
    },
    {
      label: "Unknown",
      value: stats.unknownBuildings,
    },
    {
      label: "Maximum Depth",
      value: `${stats.maxFloodDepth.toFixed(2)} m`,
    },
    {
      label: "Average Depth",
      value: `${stats.averageFloodDepth.toFixed(2)} m`,
    },
    {
      label: "Average Submergence",
      value: `${stats.averageSubmergence.toFixed(2)}%`,
    },
  ];

  return (
    <div className="building-stats-content">
      <div className="building-exposure-percentage">
        {stats.validBuildings > 0
          ? `${stats.exposedPercentage.toFixed(2)}%`
          : "N/A"}
      </div>

      <p className="building-exposure-label">
        Estimated Building Exposure
      </p>

      <div className="building-exposure-track">
        <div
          className="building-exposure-fill"
          style={{
            width: `${stats.exposedPercentage}%`,
          }}
        />
      </div>

      <div className="flood-metrics-grid">
        {metrics.map((metric) => (
          <div
            className="flood-metric"
            key={metric.label}
          >
            <span>{metric.label}</span>
            <strong>{metric.value}</strong>
          </div>
        ))}
      </div>

      <div className="severity-distribution">
        <h4>Severity Distribution</h4>

        {Object.entries(stats.severity).map(
          ([severity, count]) => {
            const percentage = stats.validBuildings
              ? (count / stats.validBuildings) * 100
              : 0;

            return (
              <div
                className="severity-stat"
                key={severity}
              >
                <div className="severity-stat-header">
                  <span>
                    <i
                      style={{
                        backgroundColor:
                          severityColors[severity],
                      }}
                    />

                    {severity}
                  </span>

                  <strong>
                    {count} ({percentage.toFixed(1)}%)
                  </strong>
                </div>

                <div className="severity-stat-track">
                  <div
                    className="severity-stat-fill"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor:
                        severityColors[severity],
                    }}
                  />
                </div>
              </div>
            );
          }
        )}
      </div>

      <div className="flood-stats-footer">
        Assessment coverage: {stats.validBuildings} of{" "}
        {stats.totalBuildings} building features
        <br />
        Static building exposure estimate
      </div>
    </div>
  );
}

export default BuildingStats;