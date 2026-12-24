import { useMemo, useState } from "react";
import ScenarioDifference from "./ScenarioDifference";
import ScenarioCharts from "./ScenarioCharts";

import {
  prepareScenarioData,
  compareScenarios,
} from "../utils/scenarioStats.js";

const metrics = [
  {
    section: "Simulation",
    label: "Water Elevation",
    getValue: (result) => result.waterElevation,
    unit: "m",
    decimals: 2,
  },
  {
    section: "Terrain",
    label: "Terrain Inundation",
    getValue: (result) => result.terrain.floodedPercentage,
    unit: "%",
    decimals: 2,
  },
  {
    section: "Terrain",
    label: "Flooded Area",
    getValue: (result) => result.terrain.floodedArea / 1e6,
    unit: "km²",
    decimals: 3,
  },
  {
    section: "Terrain",
    label: "Maximum Depth",
    getValue: (result) => result.terrain.maxDepth,
    unit: "m",
    decimals: 2,
  },
  {
    section: "Terrain",
    label: "Average Flood Depth",
    getValue: (result) => result.terrain.averageDepth,
    unit: "m",
    decimals: 2,
  },
  {
    section: "Terrain",
    label: "Estimated Water Volume",
    getValue: (result) => result.terrain.waterVolume / 1e6,
    unit: "million m³",
    decimals: 3,
  },
  {
    section: "Buildings",
    label: "Exposed Buildings",
    getValue: (result) => result.buildings.exposedBuildings,
    unit: "",
    decimals: 0,
  },
  {
    section: "Buildings",
    label: "Building Exposure",
    getValue: (result) => result.buildings.exposedPercentage,
    unit: "%",
    decimals: 2,
  },
  {
    section: "Buildings",
    label: "Partially Submerged",
    getValue: (result) => result.buildings.partiallySubmerged,
    unit: "",
    decimals: 0,
  },
  {
    section: "Buildings",
    label: "Fully Submerged",
    getValue: (result) => result.buildings.fullySubmerged,
    unit: "",
    decimals: 0,
  },
  {
    section: "Buildings",
    label: "Unknown Buildings",
    getValue: (result) => result.buildings.unknownBuildings,
    unit: "",
    decimals: 0,
  },
  {
    section: "Roads",
    label: "Flooded Road Length",
    getValue: (result) => result.roads.floodedLength / 1000,
    unit: "km",
    decimals: 3,
  },
  {
    section: "Roads",
    label: "Dry Road Length",
    getValue: (result) => result.roads.dryLength / 1000,
    unit: "km",
    decimals: 3,
  },
  {
    section: "Roads",
    label: "Road Inundation",
    getValue: (result) => result.roads.floodedPercentage,
    unit: "%",
    decimals: 2,
  },
  {
    section: "Roads",
    label: "Assessment Coverage",
    getValue: (result) => result.roads.coveragePercentage,
    unit: "%",
    decimals: 2,
  },
  {
    section: "Roads",
    label: "Maximum Road Flood Depth",
    getValue: (result) => result.roads.maxFloodDepth,
    unit: "m",
    decimals: 2,
  },
  {
    section: "Roads",
    label: "Average Road Flood Depth",
    getValue: (result) => result.roads.averageFloodDepth,
    unit: "m",
    decimals: 2,
  },
];

function formatValue(value, unit, decimals) {
  if (!Number.isFinite(value)) {
    return "N/A";
  }

  const formatted = value.toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return unit ? `${formatted} ${unit}` : formatted;
}

function ScenarioComparison({
  scenarios,
  terrain,
  buildings,
  roads,
  onClose,
}) {
  const [selectedIds, setSelectedIds] = useState([]);

  const preparedData = useMemo(
    () => prepareScenarioData(terrain, buildings, roads),
    [terrain, buildings, roads]
  );

  const selectedScenarios = useMemo(
    () =>
      scenarios.filter((scenario) =>
        selectedIds.includes(scenario.id)
      ),
    [scenarios, selectedIds]
  );

  const results = useMemo(
    () => compareScenarios(selectedScenarios, preparedData),
    [selectedScenarios, preparedData]
  );

  function toggleScenario(id) {
    setSelectedIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  }

  function selectAll() {
    setSelectedIds(
      scenarios.map((scenario) => scenario.id)
    );
  }

  function clearSelection() {
    setSelectedIds([]);
  }

  const sections = [
    "Simulation",
    "Terrain",
    "Buildings",
    "Roads",
  ];

  return (
    <div className="comparison-overlay">
      <div
        className="comparison-dashboard"
        role="dialog"
        aria-modal="true"
        aria-labelledby="comparison-title"
      >
        <div className="comparison-header">
          <div>
            <h2 id="comparison-title">
              Flood Scenario Comparison
            </h2>

            <p>
              Compare potential inundation across saved scenarios
            </p>
          </div>

          <button
            className="comparison-close"
            onClick={onClose}
            aria-label="Close comparison"
          >
            ×
          </button>
        </div>

        <div className="comparison-selection">
          <div className="comparison-selection-header">
            <h3>Select Scenarios</h3>

            <div className="comparison-selection-actions">
              <button onClick={selectAll}>
                Select All
              </button>

              <button onClick={clearSelection}>
                Clear Selection
              </button>
            </div>
          </div>

          <div className="comparison-scenario-list">
            {scenarios.map((scenario) => (
              <label
                key={scenario.id}
                className={`comparison-scenario-option ${
                  selectedIds.includes(scenario.id)
                    ? "selected"
                    : ""
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedIds.includes(scenario.id)}
                  onChange={() => toggleScenario(scenario.id)}
                />

                <div>
                  <strong>{scenario.name}</strong>

                  <span>
                    {scenario.waterElevation.toFixed(2)} m
                  </span>
                </div>
              </label>
            ))}
          </div>

          <p className="comparison-selection-count">
            {selectedScenarios.length} scenarios selected
          </p>
        </div>

        {results.length !== selectedScenarios.length && (
          <div className="comparison-empty" role="alert">
            Some selected scenarios could not be assessed.
          </div>
        )}

        {results.length < 2 ? (
          <div className="comparison-empty">
            Select at least two valid scenarios to begin comparison.
          </div>
        ) : (
          <div className="comparison-table-wrapper">
            <table className="comparison-table">
              <thead>
                <tr>
                  <th>Parameter</th>

                  {results.map((result) => (
                    <th key={result.id}>
                      <strong>{result.name}</strong>

                      <span>
                        {result.waterElevation.toFixed(2)} m
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>

              {sections.map((section) => (
                <tbody key={section}>
                  <tr className="comparison-section-row">
                    <th colSpan={results.length + 1}>
                      {section}
                    </th>
                  </tr>

                  {metrics
                    .filter(
                      (metric) => metric.section === section
                    )
                    .map((metric) => (
                      <tr key={metric.label}>
                        <th scope="row">{metric.label}</th>

                        {results.map((result) => (
                          <td key={result.id}>
                            {formatValue(
                              metric.getValue(result),
                              metric.unit,
                              metric.decimals
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                </tbody>
              ))}
                        </table>

            <ScenarioDifference results={results} />

            <ScenarioCharts results={results} />
          </div>
        )}

        <div className="comparison-footer">
          Static elevation-based inundation estimates.
          Results do not represent hydrodynamic flood forecasts.
        </div>
      </div>
    </div>
  );
}

export default ScenarioComparison;