import { getBuildingHeight } from "./GeoBuilding";

function BuildingInfo({ building, onClose }) {
  if (!building) return null;

  const properties = building.properties || {};

  const height = getBuildingHeight(properties);

  const hasHeight = parseFloat(properties.height) > 0;
  const hasLevels = parseFloat(
    properties["building:levels"]
  ) > 0;

  const heightSource = hasHeight
    ? "OpenStreetMap height tag"
    : hasLevels
      ? "Estimated from floor count"
      : "Default estimated height";

  return (
    <div
      style={{
        position: "absolute",
        top: "20px",
        right: "20px",
        width: "280px",
        padding: "20px",
        background: "white",
        borderRadius: "12px",
        boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
        color: "#1e293b",
        zIndex: 10,
      }}
    >
      <button
        onClick={onClose}
        style={{
          float: "right",
          border: "none",
          background: "transparent",
          fontSize: "20px",
          cursor: "pointer",
          color: "#1e293b",
        }}
      >
        ×
      </button>

      <h2>Building Information</h2>

      <hr />

      <p>
        <strong>Name:</strong><br />
        {properties.name || "Unnamed Building"}
      </p>

      <p>
        <strong>OSM ID:</strong><br />
        {properties["@id"] || building.id || "Unknown"}
      </p>

      <p>
        <strong>Building Type:</strong><br />
        {properties.building || "Unknown"}
      </p>

      <p>
        <strong>Height:</strong><br />
        {height.toFixed(1)} m
      </p>

      <p>
        <strong>Number of Floors:</strong><br />
        {properties["building:levels"] || "Unknown"}
      </p>

      <p>
        <strong>Height Source:</strong><br />
        {heightSource}
      </p>

      <hr />

      <small>Source: OpenStreetMap</small>
    </div>
  );
}

export default BuildingInfo;