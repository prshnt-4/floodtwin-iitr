export const SCENARIO_STORAGE_KEY =
  "floodtwin-iitr-scenarios-v1";

export function createScenario(name, waterElevation) {
  if (
    typeof name !== "string" ||
    !name.trim() ||
    !Number.isFinite(waterElevation)
  ) {
    return null;
  }

  return {
    id: crypto.randomUUID(),
    name: name.trim(),
    waterElevation,
    createdAt: new Date().toISOString(),
    version: 1,
  };
}

export function isValidScenario(scenario) {
  return (
    scenario !== null &&
    typeof scenario === "object" &&
    typeof scenario.id === "string" &&
    typeof scenario.name === "string" &&
    scenario.name.trim().length > 0 &&
    Number.isFinite(scenario.waterElevation) &&
    typeof scenario.createdAt === "string" &&
    Number.isFinite(Date.parse(scenario.createdAt)) &&
    scenario.version === 1
  );
}

export function loadScenarios() {
  try {
    const stored = localStorage.getItem(
      SCENARIO_STORAGE_KEY
    );

    if (!stored) return [];

    const scenarios = JSON.parse(stored);

    if (!Array.isArray(scenarios)) {
      return [];
    }

    return scenarios.filter(isValidScenario);
  } catch {
    return [];
  }
}

export function saveScenarios(scenarios) {
  if (
    !Array.isArray(scenarios) ||
    !scenarios.every(isValidScenario)
  ) {
    return false;
  }

  try {
    localStorage.setItem(
      SCENARIO_STORAGE_KEY,
      JSON.stringify(scenarios)
    );

    return true;
  } catch {
    return false;
  }
}