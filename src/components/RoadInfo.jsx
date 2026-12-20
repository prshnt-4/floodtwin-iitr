import { useMemo } from "react";

import {
  getRoadLength,
  prepareRoadSegments,
  calculateRoadFlood,
  getRoadFloodClassification,
} from "../utils/roadFlood.js";

function formatLength(value) {
  return Number.isFinite(value)
    ? `${value.toFixed(2)} m`
    : "Unknown";
}

function RoadInfo({
  road,
  terrain,
  waterElevation,
  onClose,
}) {
  const totalLength = useMemo(
    () => (road ? getRoadLength(road) : null),
    [road]
  );

  const segments = useMemo(
    () =>
      road && terrain
        ? prepareRoadSegments(road, terrain, 5)
        : [],
    [road, terrain]
  );

  const flood = useMemo(
    () =>
      segments.length > 0
        ? calculateRoadFlood(
            segments,
            waterElevation
          )
        : null,
    [segments, waterElevation]
  );

  if (!road) return null;

  const properties = road.properties || {};

  const hasAssessment =
    flood && flood.assessedLength > 0;

  const classification =
    getRoadFloodClassification(
      hasAssessment ? flood.maxDepth : null
    );

  const percentage =
    flood?.floodedPercentage;

  const status = !hasAssessment
    ? "Unknown"
    : flood.floodedLength === 0
      ? "Dry Assessed Segments"
      : flood.dryLength === 0
        ? "All Assessed Segments Flooded"
        : "Partially Flooded";

  const rows = [
    ["Name", properties.name || "Unnamed Road"],
    ["OSM ID", properties["@id"] || road.id || "Unknown"],
    ["Road Type", properties.highway || "Unknown"],
    ["Surface", properties.surface || "Unknown"],
    ["Lanes", properties.lanes || "Unknown"],
    ["Total Length", formatLength(totalLength)],
  ];

  const floodRows = [
    ["Assessed Length", formatLength(flood?.assessedLength)],
    ["Dry Length", formatLength(flood?.dryLength)],
    ["Flooded Length", formatLength(flood?.floodedLength)],
    ["Unknown Length", formatLength(flood?.unknownLength)],
    [
      "Maximum Flood Depth",
      formatLength(hasAssessment ? flood.maxDepth : null),
    ],
    [
      "Average Flood Depth",
      formatLength(hasAssessment ? flood.averageDepth : null),
    ],
    ["Maximum Depth Severity", classification.status],
  ];

  return (
    <div className="building-info-panel">
      <div className="building-info-header">
        <h3>Road Information</h3>

        <button
          onClick={onClose}
          aria-label="Close road information"
        >
          ×
        </button>
      </div>

      <div className="building-info-content">
        {rows.map(([label, value]) => (
          <div
            className="building-info-row"
            key={label}
          >
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}

        <div className="building-flood-section">
          <h4>Road Flood Assessment</h4>

          {flood ? (
            <>
              <div
                className="building-flood-status"
                style={{
                  color: classification.color,
                  borderColor: classification.color,
                  backgroundColor: `${classification.color}15`,
                }}
              >
                <span
                  className="flood-status-dot"
                  style={{
                    backgroundColor: classification.color,
                  }}
                />

                {status}
              </div>

              <div className="building-info-row">
                <span>Water Elevation</span>
                <strong>
                  {formatLength(waterElevation)}
                </strong>
              </div>

              <div className="building-depth-card">
                <span>Assessed Road Length Flooded</span>

                <strong
                  style={{
                    color: classification.color,
                  }}
                >
                  {Number.isFinite(percentage)
                    ? `${percentage.toFixed(2)}%`
                    : "Unknown"}
                </strong>
              </div>

              {floodRows.map(([label, value]) => (
                <div
                  className="building-info-row"
                  key={label}
                >
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}

              {Number.isFinite(percentage) && (
                <div className="building-submergence">
                  <span>Road Flood Exposure</span>

                  <strong
                    style={{
                      color: classification.color,
                    }}
                  >
                    {percentage.toFixed(2)}%
                  </strong>

                  <div className="building-progress-track">
                    <div
                      className="building-progress-fill"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: classification.color,
                      }}
                    />
                  </div>
                </div>
              )}
            </>
          ) : (
            <p>Flood assessment unavailable</p>
          )}
        </div>

        <div className="building-info-footer">
          Sources: OpenStreetMap and NASA SRTM DEM
          <br />
          Road sampling interval: up to 5 m
          <br />
          Static road flood exposure estimate
          <br />
          Not a road safety or passability assessment
        </div>
      </div>
    </div>
  );
}

export default RoadInfo;