import { useMemo } from "react";

import {
  prepareRoadData,
  calculateRoadStats,
} from "../utils/roadStats.js";

const severityColors = {
  Dry: "#22c55e",
  Shallow: "#eab308",
  Moderate: "#f97316",
  Deep: "#dc2626",
  "Very Deep": "#7c3aed",
  Unknown: "#94a3b8",
};

function formatLength(length) {
  return `${(length / 1000).toFixed(3)} km`;
}

function RoadStats({
  roads,
  terrain,
  waterElevation,
}) {
  const roadData = useMemo(
    () => prepareRoadData(roads, terrain),
    [roads, terrain]
  );

  const stats = useMemo(
    () => calculateRoadStats(roadData, waterElevation),
    [roadData, waterElevation]
  );

  if (!terrain || !stats) return null;

  const metrics = [
    {
      label: "Road Features",
      value: stats.totalRoads,
    },
    {
      label: "Road Segments",
      value: stats.totalSegments.toLocaleString(),
    },
    {
      label: "Total Road Length",
      value: formatLength(stats.totalLength),
    },
    {
      label: "Flooded Length",
      value: formatLength(stats.floodedLength),
    },
    {
      label: "Dry Length",
      value: formatLength(stats.dryLength),
    },
    {
      label: "Unknown Length",
      value: formatLength(stats.unknownLength),
    },
    {
      label: "Maximum Depth",
      value: `${stats.maxFloodDepth.toFixed(2)} m`,
    },
    {
      label: "Average Flood Depth",
      value: `${stats.averageFloodDepth.toFixed(2)} m`,
    },
    {
      label: "Assessment Coverage",
      value: Number.isFinite(stats.coveragePercentage)
        ? `${stats.coveragePercentage.toFixed(2)}%`
        : "N/A",
    },
  ];

  return (
    <div className="road-stats-content">
      <div className="road-exposure-percentage">
        {Number.isFinite(stats.floodedPercentage)
          ? `${stats.floodedPercentage.toFixed(2)}%`
          : "N/A"}
      </div>

      <p className="building-exposure-label">
        Assessed Road Length Flooded
      </p>

      <div className="building-exposure-track">
        <div
          className="road-exposure-fill"
          style={{
            width: `${stats.floodedPercentage ?? 0}%`,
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
        <h4>Road Depth Distribution</h4>

        {Object.entries(stats.severity).map(
          ([status, length]) => {
            const percentage = stats.totalLength > 0
              ? (length / stats.totalLength) * 100
              : 0;

            return (
              <div
                className="severity-stat"
                key={status}
              >
                <div className="severity-stat-header">
                  <span>
                    <i
                      style={{
                        backgroundColor:
                          severityColors[status],
                      }}
                    />

                    {status}
                  </span>

                  <strong>
                    {formatLength(length)} (
                    {percentage.toFixed(1)}%)
                  </strong>
                </div>

                <div className="severity-stat-track">
                  <div
                    className="severity-stat-fill"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor:
                        severityColors[status],
                    }}
                  />
                </div>
              </div>
            );
          }
        )}
      </div>

      <div className="flood-stats-footer">
        Road sampling interval: up to 5 m
        <br />
        Static elevation-based road flood assessment
        <br />
        Depth classification does not indicate road safety
      </div>
    </div>
  );
}

export default RoadStats;