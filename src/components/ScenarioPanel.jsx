import { useState } from "react";

function ScenarioPanel({
  scenarios,
  error,
  waterElevation,
  onSave,
  onLoad,
  onRename,
  onDelete,
  onClear,
  onClearError,
  onCompare,
}) {
  const [expanded, setExpanded] = useState(false);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");

  function handleSave(event) {
    event.preventDefault();

    if (onSave(name, waterElevation)) {
      setName("");
    }
  }

  function handleRename(id) {
    if (onRename(id, editingName)) {
      setEditingId(null);
      setEditingName("");
    }
  }

  function handleDelete(id) {
    if (window.confirm("Delete this scenario?")) {
      onDelete(id);

      if (editingId === id) {
        setEditingId(null);
        setEditingName("");
      }
    }
  }

  function handleClear() {
    if (window.confirm("Delete all saved scenarios?")) {
      if (onClear()) {
        setEditingId(null);
        setEditingName("");
      }
    }
  }

  return (
    <div className="scenario-panel">
      <button
        className="scenario-panel-header"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
      >
        <span>Flood Scenarios</span>

        <span className="scenario-count">
          {scenarios.length}
        </span>

        <span>{expanded ? "−" : "+"}</span>
      </button>

      {expanded && (
        <div className="scenario-panel-content">
          <div className="scenario-current">
            <span>Current Water Elevation</span>
            <strong>{waterElevation.toFixed(2)} m</strong>
          </div>

          <form
            className="scenario-save-form"
            onSubmit={handleSave}
          >
            <input
              type="text"
              placeholder="Enter scenario name"
              value={name}
              maxLength={60}
              onChange={(event) => {
                setName(event.target.value);
                onClearError();
              }}
              aria-label="Scenario name"
            />

            <button
              type="submit"
              disabled={!name.trim()}
            >
              Save
            </button>
          </form>

          {error && (
            <div className="scenario-error" role="alert">
              {error}
            </div>
          )}

          <div className="scenario-list-header">
            <h4>Saved Scenarios</h4>

            {scenarios.length > 0 && (
              <button onClick={handleClear}>
                Clear All
              </button>
            )}
          </div>

          {scenarios.length === 0 ? (
            <div className="scenario-empty">
              No saved scenarios yet.
            </div>
          ) : (
            <div className="scenario-list">
              {scenarios.map((scenario) => (
                <div
                  className="scenario-item"
                  key={scenario.id}
                >
                  {editingId === scenario.id ? (
                    <div className="scenario-edit">
                      <input
                        value={editingName}
                        maxLength={60}
                        aria-label="New scenario name"
                        onChange={(event) =>
                          setEditingName(event.target.value)
                        }
                      />

                      <div className="scenario-actions">
                        <button
                          onClick={() =>
                            handleRename(scenario.id)
                          }
                        >
                          Save
                        </button>

                        <button
                          onClick={() => {
                            setEditingId(null);
                            onClearError();
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="scenario-item-info">
                        <strong>{scenario.name}</strong>

                        <span>
                          {scenario.waterElevation.toFixed(2)} m
                        </span>
                      </div>

                      <div className="scenario-date">
                        {new Date(
                          scenario.createdAt
                        ).toLocaleString()}
                      </div>

                      <div className="scenario-actions">
                        <button
                          className="scenario-load-button"
                          onClick={() => onLoad(scenario.id)}
                        >
                          Load
                        </button>

                        <button
                          onClick={() => {
                            setEditingId(scenario.id);
                            setEditingName(scenario.name);
                            onClearError();
                          }}
                        >
                          Rename
                        </button>

                        <button
                          className="scenario-delete-button"
                          onClick={() =>
                            handleDelete(scenario.id)
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="scenario-footer">
            <button
              className="comparison-open-button"
              onClick={onCompare}
              disabled={scenarios.length < 2}
            >
              Compare Scenarios
            </button>
            Scenarios are stored locally in your browser.
            <br />
            Static elevation-based flood simulations.
          </div>
        </div>
      )}
    </div>
  );
}

export default ScenarioPanel;