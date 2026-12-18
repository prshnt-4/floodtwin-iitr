import {
  getFloodDepth,
  getFloodSeverity,
  getFloodColor,
} from "../utils/flood.js";

function TerrainInfo({
  location,
  terrain,
  waterElevation,
  onClose,
}) {
  if (!location || !terrain) return null;

  const relativeHeight =
    location.elevation - terrain.referenceElevation;

  const floodDepth = getFloodDepth(
    location.elevation,
    waterElevation
  );

  const severity = getFloodSeverity(floodDepth);
  const floodColor = getFloodColor(floodDepth);

  const flooded = floodDepth !== null && floodDepth > 0;

  return (
    <div className="terrain-info">
      <div className="terrain-info-header">
        <h3>Terrain Information</h3>
        <button onClick={onClose} aria-label="Close">
          ×
        </button>
      </div>

      <div className="terrain-info-row">
        <span>Latitude</span>
        <strong>{location.latitude.toFixed(6)}°</strong>
      </div>

      <div className="terrain-info-row">
        <span>Longitude</span>
        <strong>{location.longitude.toFixed(6)}°</strong>
      </div>

      <div className="terrain-info-row">
        <span>Ground Elevation</span>
        <strong>{location.elevation.toFixed(2)} m</strong>
      </div>

      <div className="terrain-info-row">
        <span>Reference Elevation</span>
        <strong>
          {terrain.referenceElevation.toFixed(2)} m
        </strong>
      </div>

      <div className="terrain-info-row">
        <span>Relative Height</span>
        <strong>{relativeHeight.toFixed(2)} m</strong>
      </div>

      <div className="terrain-flood-section">
        <h4>Flood Assessment</h4>

        <div
          className="terrain-flood-status"
          style={{
            color: floodColor,
            borderColor: floodColor,
            backgroundColor: `${floodColor}15`,
          }}
        >
          <span
            className="flood-status-dot"
            style={{ backgroundColor: floodColor }}
          />

          {floodDepth === null
            ? "Unknown"
            : flooded
              ? "Inundated"
              : "Dry Location"}
        </div>

        <div className="terrain-info-row">
          <span>Water Elevation</span>
          <strong>
            {Number.isFinite(waterElevation)
              ? `${waterElevation.toFixed(2)} m`
              : "Unknown"}
          </strong>
        </div>

        <div className="terrain-depth-display">
          <span>Potential Flood Depth</span>

          <strong style={{ color: floodColor }}>
            {floodDepth === null
              ? "Unknown"
              : `${floodDepth.toFixed(2)} m`}
          </strong>
        </div>

        <div className="terrain-info-row">
          <span>Depth Severity</span>

          <strong style={{ color: floodColor }}>
            {severity}
          </strong>
        </div>
      </div>

      <div className="terrain-info-footer">
        Source: NASA SRTM DEM
        <br />
        Static inundation estimate
      </div>
    </div>
  );
}

export default TerrainInfo;