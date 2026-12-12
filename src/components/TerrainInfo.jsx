function TerrainInfo({ location, terrain, onClose }) {
  if (!location || !terrain) return null;

  const relativeHeight =
    location.elevation - terrain.referenceElevation;

  return (
    <div className="terrain-info">
      <div className="terrain-info-header">
        <h3>Terrain Information</h3>
        <button onClick={onClose}>×</button>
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
        <strong>{terrain.referenceElevation.toFixed(2)} m</strong>
      </div>

      <div className="terrain-info-row">
        <span>Relative Height</span>
        <strong>{relativeHeight.toFixed(2)} m</strong>
      </div>

      <div className="terrain-info-footer">
        Source: NASA SRTM DEM
      </div>
    </div>
  );
}

export default TerrainInfo;