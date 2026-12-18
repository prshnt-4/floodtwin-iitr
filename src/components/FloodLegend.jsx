function FloodLegend() {
  const levels = [
    {
      color: "#dc2626",
      label: "Severe",
      range: "> 2 m",
    },
    {
      color: "#7c3aed",
      label: "High",
      range: "> 1–2 m",
    },
    {
      color: "#2563eb",
      label: "Moderate",
      range: "> 0.3–1 m",
    },
    {
      color: "#38bdf8",
      label: "Low",
      range: "> 0–0.3 m",
    },
    {
      color: "#22c55e",
      label: "Dry",
      range: "0 m",
    },
  ];

  return (
    <div className="flood-legend">
      <h3>Flood Depth</h3>

      {levels.map((level) => (
        <div
          className="flood-legend-row"
          key={level.label}
        >
          <span
            className="flood-legend-color"
            style={{ backgroundColor: level.color }}
          />

          <span>{level.label}</span>

          <strong>{level.range}</strong>
        </div>
      ))}

      <p>Potential water depth above ground</p>
      <small>Static inundation model</small>
    </div>
  );
}

export default FloodLegend;