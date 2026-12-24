const chartDefinitions = [
  {
    id: "terrain",
    title: "Terrain Inundation",
    color: "#0284c7",
    getValue: (result) =>
      result.terrain.floodedPercentage,
  },
  {
    id: "buildings",
    title: "Building Exposure",
    color: "#f97316",
    getValue: (result) =>
      result.buildings.exposedPercentage,
  },
  {
    id: "roads",
    title: "Road Inundation",
    color: "#dc2626",
    getValue: (result) =>
      result.roads.floodedPercentage,
  },
];

function ComparisonChart({
  title,
  color,
  results,
  getValue,
}) {
  return (
    <div className="comparison-chart">
      <h4>{title}</h4>

      <div className="chart-scale">
        {[0, 25, 50, 75, 100].map((value) => (
          <span key={value}>{value}%</span>
        ))}
      </div>

      <div className="chart-bars">
        {results.map((result) => {
          const value = getValue(result);

          const valid =
            Number.isFinite(value) &&
            value >= 0 &&
            value <= 100;

          return (
            <div
              className="chart-row"
              key={result.id}
            >
              <div className="chart-row-header">
                <div className="chart-scenario-label">
                  <strong>{result.name}</strong>

                  <span>
                    {result.waterElevation.toFixed(2)} m
                  </span>
                </div>

                <strong>
                  {valid ? `${value.toFixed(2)}%` : "N/A"}
                </strong>
              </div>

              <div
                className="chart-track"
                role="img"
                aria-label={`${result.name}: ${
                  valid ? `${value.toFixed(2)} percent` : "unavailable"
                }`}
              >
                {valid && (
                  <div
                    className="chart-fill"
                    style={{
                      width: `${value}%`,
                      backgroundColor: color,
                    }}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ScenarioCharts({ results }) {
  if (results.length < 2) {
    return null;
  }

  return (
    <section className="scenario-charts">
      <div className="charts-header">
        <h3>Comparative Flood Analytics</h3>

        <p>
          Visual comparison of inundation and exposure
          across selected scenarios.
        </p>
      </div>

      <div className="comparison-charts-grid">
        {chartDefinitions.map((chart) => (
          <ComparisonChart
            key={chart.id}
            title={chart.title}
            color={chart.color}
            results={results}
            getValue={chart.getValue}
          />
        ))}
      </div>

      <div className="charts-note">
        Terrain percentages use valid DEM cells.
        Building percentages use assessed buildings.
        Road percentages use assessed road length.
      </div>
    </section>
  );
}

export default ScenarioCharts;
