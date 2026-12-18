import { useMemo } from "react";
import { calculateFloodStats } from "../utils/floodStats";

function FloodStats({ terrain, waterElevation }) {
  const stats = useMemo(
    () => calculateFloodStats(terrain, waterElevation),
    [terrain, waterElevation]
  );

  if (!stats) return null;

  const metrics = [
    {
      label: "Flooded Area",
      value: (stats.floodedArea / 1000000).toFixed(3),
      unit: "km²",
    },
    {
      label: "Dry Area",
      value: (stats.dryArea / 1000000).toFixed(3),
      unit: "km²",
    },
    {
      label: "Maximum Depth",
      value: stats.maxDepth.toFixed(2),
      unit: "m",
    },
    {
      label: "Average Flood Depth",
      value: stats.averageDepth.toFixed(2),
      unit: "m",
    },
    {
      label: "Flooded Cells",
      value: stats.floodedCells.toLocaleString("en-IN"),
      unit: "",
    },
    {
      label: "Estimated Water Volume",
      value: (stats.waterVolume / 1000000).toFixed(3),
      unit: "Mm³",
    },
  ];

  return (
    <div className="flood-stats">
      <div className="flood-stats-header">
        <h3>Flood Analytics</h3>
        <span className="stats-live-badge">LIVE</span>
      </div>

      <div className="flood-percentage">
        {stats.floodedPercentage.toFixed(2)}%
      </div>

      <p className="flood-percentage-label">
        Estimated DEM Area Inundated
      </p>

      <div className="flood-progress-track">
        <div
          className="flood-progress-fill"
          style={{
            width: `${stats.floodedPercentage}%`,
          }}
        />
      </div>

      <div className="flood-metrics-grid">
        {metrics.map((metric) => (
          <div className="flood-metric" key={metric.label}>
            <span>{metric.label}</span>

            <strong>
              {metric.value} <small>{metric.unit}</small>
            </strong>
          </div>
        ))}
      </div>

      <div className="flood-stats-footer">
        Total DEM area: {(stats.totalArea / 1000000).toFixed(3)} km²
        <br />
        Static inundation estimate
      </div>
    </div>
  );
}

export default FloodStats;