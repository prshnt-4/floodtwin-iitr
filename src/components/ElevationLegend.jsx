function ElevationLegend({ terrain }) {
  if (!terrain) return null;

  const { minElevation, maxElevation } = terrain;

  const range = maxElevation - minElevation;

  const levels = [
    { color: "#dc2626", value: maxElevation },
    { color: "#f97316", value: minElevation + range * 0.75 },
    { color: "#eab308", value: minElevation + range * 0.5 },
    { color: "#22c55e", value: minElevation + range * 0.25 },
    { color: "#2563eb", value: minElevation },
  ];

  return (
    <div className="elevation-legend">
      <h3>Terrain Elevation</h3>

      <div className="legend-content">
        <div className="legend-gradient" />

        <div className="legend-labels">
          {levels.map((level, index) => (
            <span key={index}>
              {level.value.toFixed(1)} m
            </span>
          ))}
        </div>
      </div>

      <p>Elevation above mean sea level</p>
      <small>Source: NASA SRTM</small>
    </div>
  );
}

export default ElevationLegend;