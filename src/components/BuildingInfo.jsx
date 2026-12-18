import { useMemo } from "react";
import {
  getBuildingHeight,
  getBuildingElevationData,
} from "../utils/buildings.js";
import {
  calculateBuildingFlood,
} from "../utils/buildingFlood.js";

function BuildingInfo({
  building,
  terrain,
  waterElevation,
  onClose,
}) {
  const elevationData = useMemo(
    () =>
      building && terrain
        ? getBuildingElevationData(building, terrain)
        : null,
    [building, terrain]
  );

  const flood = useMemo(
    () =>
      elevationData
        ? calculateBuildingFlood(
            elevationData.groundElevation,
            elevationData.buildingHeight,
            waterElevation
          )
        : null,
    [elevationData, waterElevation]
  );

  if (!building) return null;

  const properties = building.properties || {};

  const height = getBuildingHeight(properties);

  const hasHeight = parseFloat(properties.height) > 0;

  const hasLevels =
    parseFloat(properties["building:levels"]) > 0;

  const heightSource = hasHeight
    ? "OpenStreetMap height tag"
    : hasLevels
      ? "Estimated from floor count"
      : "Default estimated height";

  const rows = [
    ["Name", properties.name || "Unnamed Building"],
    ["OSM ID", properties["@id"] || building.id || "Unknown"],
    ["Building Type", properties.building || "Unknown"],
    ["Building Height", `${height.toFixed(2)} m`],
    ["Number of Floors", properties["building:levels"] || "Unknown"],
    ["Height Source", heightSource],
    [
      "Base Elevation",
      Number.isFinite(elevationData?.groundElevation)
        ? `${elevationData.groundElevation.toFixed(2)} m`
        : "Unknown",
    ],
    [
      "Roof Elevation",
      Number.isFinite(elevationData?.roofElevation)
        ? `${elevationData.roofElevation.toFixed(2)} m`
        : "Unknown",
    ],
  ];

  return (
    <div className="building-info-panel">
      <div className="building-info-header">
        <h3>Building Information</h3>

        <button onClick={onClose} aria-label="Close">
          ×
        </button>
      </div>

      <div className="building-info-content">
        {rows.map(([label, value]) => (
          <div className="building-info-row" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}

        <div className="building-flood-section">
          <h4>Building Flood Assessment</h4>

          {flood ? (
            <>
              <div
                className="building-flood-status"
                style={{
                  color: flood.color,
                  borderColor: flood.color,
                  backgroundColor: `${flood.color}15`,
                }}
              >
                <span
                  className="flood-status-dot"
                  style={{ backgroundColor: flood.color }}
                />

                {flood.status}
              </div>

              <div className="building-info-row">
                <span>Water Elevation</span>
                <strong>
                  {flood.waterElevation.toFixed(2)} m
                </strong>
              </div>

              <div className="building-depth-card">
                <span>Potential Flood Depth</span>

                <strong style={{ color: flood.color }}>
                  {flood.floodDepth.toFixed(2)} m
                </strong>
              </div>

              <div className="building-info-row">
                <span>Depth Severity</span>

                <strong style={{ color: flood.color }}>
                  {flood.severity}
                </strong>
              </div>

              <div className="building-info-row">
                <span>Submerged Height</span>

                <strong>
                  {flood.submergedHeight.toFixed(2)} m
                </strong>
              </div>

              <div className="building-info-row">
                <span>Height Above Water</span>

                <strong>
                  {flood.remainingHeight.toFixed(2)} m
                </strong>
              </div>

              <div className="building-submergence">
                <span>Vertical Submergence</span>

                <strong style={{ color: flood.color }}>
                  {flood.submergedPercentage.toFixed(2)}%
                </strong>

                <div className="building-progress-track">
                  <div
                    className="building-progress-fill"
                    style={{
                      width: `${flood.submergedPercentage}%`,
                      backgroundColor: flood.color,
                    }}
                  />
                </div>
              </div>
            </>
          ) : (
            <p>Flood assessment unavailable</p>
          )}
        </div>

        <div className="building-info-footer">
          Sources: OpenStreetMap and NASA SRTM DEM
          <br />
          Static building exposure estimate
        </div>
      </div>
    </div>
  );
}

export default BuildingInfo;