import { useState } from "react";

import {
  createScenario,
  loadScenarios,
  saveScenarios,
} from "../utils/scenarios.js";

export default function useScenarios(terrain) {
  const [scenarios, setScenarios] = useState(loadScenarios);
  const [error, setError] = useState(null);

  function isValidElevation(elevation) {
    return (
      terrain &&
      Number.isFinite(elevation) &&
      elevation >= terrain.minElevation &&
      elevation <= terrain.maxElevation
    );
  }

  function updateScenarios(updatedScenarios) {
    const saved = saveScenarios(updatedScenarios);

    if (!saved) {
      setError("Unable to save scenarios to browser storage.");
      return false;
    }

    setScenarios(updatedScenarios);
    setError(null);

    return true;
  }

  function addScenario(name, waterElevation) {
    if (!isValidElevation(waterElevation)) {
      setError("Water elevation is outside the terrain range.");
      return false;
    }

    const scenario = createScenario(name, waterElevation);

    if (!scenario) {
      setError("Please enter a valid scenario name.");
      return false;
    }

    const duplicate = scenarios.some(
      (item) =>
        item.name.toLowerCase() === scenario.name.toLowerCase()
    );

    if (duplicate) {
      setError("A scenario with this name already exists.");
      return false;
    }

    return updateScenarios([...scenarios, scenario]);
  }

  function renameScenario(id, name) {
    if (typeof name !== "string" || !name.trim()) {
      setError("Scenario name cannot be empty.");
      return false;
    }

    const newName = name.trim();

    const duplicate = scenarios.some(
      (scenario) =>
        scenario.id !== id &&
        scenario.name.toLowerCase() === newName.toLowerCase()
    );

    if (duplicate) {
      setError("A scenario with this name already exists.");
      return false;
    }

    if (!scenarios.some((scenario) => scenario.id === id)) {
      setError("Scenario not found.");
      return false;
    }

    return updateScenarios(
      scenarios.map((scenario) =>
        scenario.id === id
          ? { ...scenario, name: newName }
          : scenario
      )
    );
  }

  function deleteScenario(id) {
    return updateScenarios(
      scenarios.filter((scenario) => scenario.id !== id)
    );
  }

  function getScenario(id) {
    const scenario = scenarios.find(
      (item) => item.id === id
    );

    if (!scenario) {
      setError("Scenario not found.");
      return null;
    }

    if (!isValidElevation(scenario.waterElevation)) {
      setError("Scenario elevation is outside the terrain range.");
      return null;
    }

    setError(null);

    return scenario;
  }

  function clearScenarios() {
    return updateScenarios([]);
  }

  function clearError() {
    setError(null);
  }

  return {
    scenarios,
    error,
    addScenario,
    renameScenario,
    deleteScenario,
    getScenario,
    clearScenarios,
    clearError,
  };
}