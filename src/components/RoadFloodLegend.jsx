import { useState } from "react";
import { getRoadFloodClassification } from "../utils/roadFlood";

function RoadFloodLegend() {
  const [expanded, setExpanded] = useState(true);

  const levels = [
    { depth: 0, range: "0 m" },
    { depth: 0.15, range: ">0–0.15 m" },
    { depth: 0.30, range: ">0.15–0.30 m" },
    { depth: 0.60, range: ">0.30–0.60 m" },
    { depth: 1, range: ">0.60 m" },
    { depth: null, range: "No data" },
  ].map(({ depth, range }) => ({
    ...getRoadFloodClassification(depth),
    range,
  }));

  return (
    <div className="road-flood-legend">
      <button
        className="road-legend-header"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
      >
        <span>Road Flood Depth</span>
        <span>{expanded ? "−" : "+"}</span>
      </button>

      {expanded && (
        <div className="road-legend-content">
          {levels.map((level) => (
            <div
              className="road-legend-row"
              key={level.status}
            >
              <span
                className="road-legend-color"
                style={{ backgroundColor: level.color }}
              />

              <span>{level.status}</span>

              <strong>{level.range}</strong>
            </div>
          ))}

          <p>Estimated water depth along roads</p>

          <small>
            Depth classification only, not road safety
          </small>
        </div>
      )}
    </div>
  );
}

export default RoadFloodLegend;