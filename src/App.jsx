import "./App.css";
import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";

import RoadFloodLegend from "./components/RoadFloodLegend";
import { OrbitControls } from "@react-three/drei";
import BuildingInfo from "./components/BuildingInfo";

import { xzToLatLon } from "./utils/coordinates";
import GeoBoundary from "./components/GeoBoundary";
import TerrainMarker from "./components/TerrainMarker";
import TerrainInfo from "./components/TerrainInfo";

import GeoBuilding from "./components/GeoBuilding";
import GeoRoad from "./components/GeoRoad";
import Terrain from "./components/Terrain";

import { loadTerrain } from "./utils/terrain";
import ElevationLegend from "./components/ElevationLegend";
import FloodLegend from "./components/FloodLegend";

import WaterSurface from "./components/WaterSurface";
import FloodControl from "./components/FloodControl";
import AnalyticsPanel from "./components/AnalyticsPanel";

import RoadInfo from "./components/RoadInfo";
import ScenarioPanel from "./components/ScenarioPanel";
import useScenarios from "./hooks/useScenarios";

import ScenarioComparison from "./components/ScenarioComparison";

function App() {
  const [buildings, setBuildings] = useState([]);
  const [roads, setRoads] = useState([]);
  const [boundary, setBoundary] = useState([]);


  const [waterElevation, setWaterElevation] = useState(265);
  const [terrain, setTerrain] = useState(null);
  const [loading, setLoading] = useState(true);


  const [error, setError] = useState(null);
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [selectedTerrain, setSelectedTerrain] = useState(null);


  const [visualizationMode, setVisualizationMode] = useState("elevation");
  const [selectedRoad, setSelectedRoad] = useState(null);
  const { scenarios, error: scenarioError, addScenario, renameScenario, deleteScenario, getScenario, clearScenarios, clearError, } = useScenarios(terrain);

  const [showComparison, setShowComparison] = useState(false);


  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/campus-buildings.geojson`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load campus data");
        }

        return response.json();
      })
      .then((data) => {
        const features = data.features.filter(
          (feature) =>
            feature.geometry &&
            ["Polygon", "MultiPolygon"].includes(
              feature.geometry.type
            )
        );

        setBuildings(features);
        setLoading(false);

        console.log("Loaded building features:", features.length);
      })
      .catch((err) => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/campus-roads.geojson`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load road data");
        }

        return response.json();
      })
      .then((data) => {
        setRoads(data.features);
        console.log("Road features loaded:", data.features.length);
      })
      .catch((error) => {
        console.error("Road loading error:", error);
      });
  }, []);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/campus-boundary.geojson`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load campus boundary");
        }

        return response.json();
      })
      .then((data) => {
        setBoundary(data.features);
        console.log("Boundary features loaded:", data.features.length);
      })
      .catch((error) => {
        console.error("Boundary loading error:", error);
      });
  }, []);

  useEffect(() => {
    loadTerrain()
      .then((data) => {
        setTerrain(data);
        console.log("Terrain loaded successfully");
        console.log("Elevation points:", data.width * data.height);
      })
      .catch((error) => {
        console.error("Terrain loading error:", error);
      });
  }, []);

  function handleLoadScenario(id) {
    const scenario = getScenario(id);

    if (!scenario) return false;

    setWaterElevation(scenario.waterElevation);
    setSelectedBuilding(null);
    setSelectedTerrain(null);
    setSelectedRoad(null);

    return true;
  }

  function handleTerrainClick(point) {
    if (!terrain) return;

    const { x, y, z } = point;

    const { lat, lon } = xzToLatLon(x, z);

    const elevation = y + terrain.referenceElevation;

    const location = {
      latitude: lat,
      longitude: lon,
      elevation,
      relativeHeight: y,
      x,
      y,
      z,
    };

    setSelectedTerrain(location);
    setSelectedBuilding(null);
    setSelectedRoad(null);

  }

  return (
    <div style={{ width: "100vw", height: "100vh" }}>
      <Canvas
        camera={{
          position: [1500, 1600, 1500],
          fov: 50,
          near: 1,
          far: 10000,
        }}
        dpr={[1, 1.5]}
      >
        <color attach="background" args={["#dfe6ed"]} />

        <ambientLight intensity={1.5} />

        <directionalLight
          position={[500, 1000, 500]}
          intensity={2}
        />

        {boundary.map((feature, index) => (
          <GeoBoundary
            key={feature.id ?? index}
            feature={feature}
            terrain={terrain}
          />
        ))}

        {roads.map((road, index) => (
          <GeoRoad
            key={road.id ?? index}
            feature={road}
            terrain={terrain}
            waterElevation={waterElevation}
            visualizationMode={visualizationMode}
            selected={selectedRoad === road}
            onSelect={(road) => {
              setSelectedBuilding(null);
              setSelectedTerrain(null);
              setSelectedRoad(road);
            }}
          />
        ))}

        {terrain ? (
          <Terrain
            terrain={terrain}
            onTerrainClick={handleTerrainClick}
            waterElevation={waterElevation}
            visualizationMode={visualizationMode}
          />
        ) : (
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, -0.1, 0]}
          >
            <planeGeometry args={[3000, 3000]} />
            <meshStandardMaterial color="#b8c9a8" />
          </mesh>
        )}


        {buildings.map((feature, index) => (
          <GeoBuilding
            key={feature.properties?.["@id"] || index}
            feature={feature}
            terrain={terrain}
            waterElevation={waterElevation}
            visualizationMode={visualizationMode}
            selected={selectedBuilding === feature}
            onSelect={(feature) => {
              setSelectedTerrain(null);
              setSelectedRoad(null);
              setSelectedBuilding(feature);
            }}
          />
        ))}

        {visualizationMode === "elevation" && (
          <WaterSurface
            terrain={terrain}
            waterElevation={waterElevation}
          />
        )}

        <TerrainMarker location={selectedTerrain} />

        <OrbitControls
          enableDamping
          dampingFactor={0.08}
          minDistance={20}
          maxDistance={5000}
          maxPolarAngle={Math.PI / 2}
        />
      </Canvas>

      <div className="visualization-control">
        <button
          className={
            visualizationMode === "elevation" ? "active" : ""
          }
          onClick={() => setVisualizationMode("elevation")}
        >
          Terrain Elevation
        </button>

        <button
          className={
            visualizationMode === "flood" ? "active" : ""
          }
          onClick={() => setVisualizationMode("flood")}
        >
          Flood Depth
        </button>
      </div>

      {visualizationMode === "elevation" ? (
        <ElevationLegend terrain={terrain} />
      ) : (
        <>
          <FloodLegend />
          <RoadFloodLegend />
        </>
      )}

      {!selectedBuilding && !selectedRoad && (
        <FloodControl
          terrain={terrain}
          waterElevation={waterElevation}
          setWaterElevation={setWaterElevation}
        />
      )}

      {terrain && !selectedBuilding && !selectedRoad && !selectedTerrain && (
        <ScenarioPanel
          scenarios={scenarios}
          error={scenarioError}
          waterElevation={waterElevation}
          onSave={addScenario}
          onLoad={handleLoadScenario}
          onRename={renameScenario}
          onDelete={deleteScenario}
          onClear={clearScenarios}
          onClearError={clearError}
          onCompare={() => setShowComparison(true)}
        />
      )}

      {showComparison && terrain && (
        <ScenarioComparison
          scenarios={scenarios}
          terrain={terrain}
          buildings={buildings}
          roads={roads}
          onClose={() => setShowComparison(false)}
        />
      )}

      {!selectedTerrain && !selectedBuilding && !selectedRoad && (

        <AnalyticsPanel
          terrain={terrain}
          buildings={buildings}
          roads={roads}
          waterElevation={waterElevation}
        />
      )}

      <TerrainInfo
        location={selectedTerrain}
        terrain={terrain}
        waterElevation={waterElevation}
        onClose={() => setSelectedTerrain(null)}
      />

      <BuildingInfo
        building={selectedBuilding}
        terrain={terrain}
        waterElevation={waterElevation}
        onClose={() => setSelectedBuilding(null)}
      />

      <RoadInfo
        road={selectedRoad}
        terrain={terrain}
        waterElevation={waterElevation}
        onClose={() => setSelectedRoad(null)}
      />


      <div
        style={{
          position: "absolute",
          top: 20,
          left: 20,
          padding: "16px 22px",
          background: "#ffffff",
          color: "#1e293b",
          borderRadius: "12px",
          boxShadow: "0 4px 15px rgba(0,0,0,0.15)",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <h2 style={{ margin: "0 0 8px" }}>
          FloodTwin IITR
        </h2>

        <p style={{ margin: "4px 0" }}>
          IIT Roorkee Digital Twin
        </p>

        <p style={{ margin: "4px 0" }}>
          {loading
            ? "Loading campus..."
            : error
              ? error
              : `Building features: ${buildings.length}`}
        </p>

        <p>Road features: {roads.length}</p>
        <p>
          Campus boundary: {boundary.length > 0 ? "Loaded" : "Not loaded"}
        </p>

        <p>
          Terrain: {terrain ? "Loaded" : "Not loaded"}
        </p>

        {terrain && (
          <>
            <p>
              Elevation points: {terrain.width * terrain.height}
            </p>

            <p>
              Elevation range: {terrain.minElevation}–{terrain.maxElevation} m
            </p>

            <p>
              Elevation difference:{" "}
              {terrain.maxElevation - terrain.minElevation} m
            </p>
          </>
        )}

        <p>
          Water elevation: {waterElevation.toFixed(2)} m
        </p>

        <small>
          Data: © OpenStreetMap contributors
        </small>
      </div>
    </div>
  );
}

export default App;