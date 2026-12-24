import { useState, useMemo } from "react";

import {
  calculateScenarioDifference,
} from "../utils/scenarioStats.js";

function formatDifference(value, unit = "", decimals = 2) {
  if (!Number.isFinite(value)) {
    return "N/A";
  }

  const sign = value > 0 ? "+" : "";

  const formatted = value.toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return `${sign}${formatted}${unit ? ` ${unit}` : ""}`;
}

function DifferenceCard({
  label,
  value,
  unit,
  decimals = 2,
}) {
  const direction = !Number.isFinite(value)
    ? "neutral"
    : value > 0
      ? "increase"
      : value < 0
        ? "decrease"
        : "neutral";

  return (
    <div className="difference-card">
      <span>{label}</span>

      <strong className={`difference-value ${direction}`}>
        {formatDifference(value, unit, decimals)}
      </strong>
    </div>
  );
}

function ScenarioDifference({ results }) {
  const [baselineId, setBaselineId] = useState("");
  const [targetId, setTargetId] = useState("");

  const baseline =
    results.find((result) => result.id === baselineId) ??
    results[0];

  const target =
    results.find((result) => result.id === targetId) ??
    results[results.length - 1];

  const difference = useMemo(() => {
    if (!baseline || !target || baseline.id === target.id) {
      return null;
    }

    return calculateScenarioDifference(baseline, target);
  }, [baseline, target]);

  if (results.length < 2) {
    return null;
  }

  return (
    <section className="scenario-difference">
      <div className="difference-header">
        <h3>Scenario Difference Analysis</h3>

        <p>
          Quantify changes between two selected flood scenarios.
        </p>
      </div>

      <div className="difference-selectors">
        <label>
          <span>Baseline Scenario</span>

          <select
            value={baseline?.id ?? ""}
            onChange={(event) =>
              setBaselineId(event.target.value)
            }
          >
            {results.map((result) => (
              <option key={result.id} value={result.id}>
                {result.name} — {result.waterElevation.toFixed(2)} m
              </option>
            ))}
          </select>
        </label>

        <div className="difference-arrow">→</div>

        <label>
          <span>Target Scenario</span>

          <select
            value={target?.id ?? ""}
            onChange={(event) =>
              setTargetId(event.target.value)
            }
          >
            {results.map((result) => (
              <option key={result.id} value={result.id}>
                {result.name} — {result.waterElevation.toFixed(2)} m
              </option>
            ))}
          </select>
        </label>
      </div>

      {!difference ? (
        <div className="difference-empty">
          Select two different scenarios.
        </div>
      ) : (
        <>
          <div className="difference-summary">
            {baseline.name} → {target.name}
          </div>

          <div className="difference-grid">
            <DifferenceCard
              label="Water Elevation Change"
              value={difference.waterElevation}
              unit="m"
            />

            <DifferenceCard
              label="Flooded Area Change"
              value={difference.terrain.floodedArea / 1e6}
              unit="km²"
              decimals={3}
            />

            <DifferenceCard
              label="Terrain Inundation Change"
              value={difference.terrain.floodedPercentagePoints}
              unit="pp"
            />

            <DifferenceCard
              label="Exposed Buildings Change"
              value={difference.buildings.exposedBuildings}
              decimals={0}
            />

            <DifferenceCard
              label="Fully Submerged Buildings Change"
              value={difference.buildings.fullySubmerged}
              decimals={0}
            />

            <DifferenceCard
              label="Building Exposure Change"
              value={difference.buildings.exposedPercentagePoints}
              unit="pp"
            />

            <DifferenceCard
              label="Flooded Road Length Change"
              value={difference.roads.floodedLength / 1000}
              unit="km"
              decimals={3}
            />

            <DifferenceCard
              label="Road Inundation Change"
              value={difference.roads.floodedPercentagePoints}
              unit="pp"
            />

            <DifferenceCard
              label="Maximum Terrain Depth Change"
              value={difference.terrain.maxDepth}
              unit="m"
            />
          </div>

          <div className="difference-note">
            Changes are calculated as target minus baseline.
            pp = percentage points.
          </div>
        </>
      )}
    </section>
  );
}

export default ScenarioDifference;