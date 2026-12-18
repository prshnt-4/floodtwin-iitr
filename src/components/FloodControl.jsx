function FloodControl({
  terrain,
  waterElevation,
  setWaterElevation,
}) {
  if (!terrain) return null;

  const min = terrain.minElevation;
  const max = terrain.maxElevation;

  return (
    <div className="flood-control">
      <div className="flood-control-header">
        <h3>Flood Simulation</h3>
        <span className="simulation-badge">Simulation</span>
      </div>

      <p className="flood-control-label">
        Water Surface Elevation
      </p>

      <div className="water-level-value">
        {waterElevation.toFixed(2)}
        <span> m</span>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={0.1}
        value={waterElevation}
        aria-label="Water surface elevation"
        onChange={(event) =>
          setWaterElevation(Number(event.target.value))
        }
      />

      <div className="slider-labels">
        <span>{min} m</span>
        <span>{max} m</span>
      </div>

      <div className="flood-preset-buttons">
        <button onClick={() => setWaterElevation(min)}>
          Dry
        </button>

        <button
          onClick={() =>
            setWaterElevation(min + (max - min) * 0.25)
          }
        >
          25%
        </button>

        <button
          onClick={() =>
            setWaterElevation(min + (max - min) * 0.5)
          }
        >
          50%
        </button>

        <button
          onClick={() =>
            setWaterElevation(min + (max - min) * 0.75)
          }
        >
          75%
        </button>

        <button onClick={() => setWaterElevation(max)}>
          Max
        </button>
      </div>

      <div className="flood-control-footer">
        Static elevation-based inundation model
      </div>
    </div>
  );
}

export default FloodControl;