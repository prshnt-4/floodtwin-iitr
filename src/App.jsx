import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import BuildingInfo from "./components/BuildingInfo";

import GeoBuilding, {

  getBuildingHeight,

} from "./components/GeoBuilding";

import GeoRoad from "./components/GeoRoad";

function App() {
  const [buildings, setBuildings] = useState([]);
  const [roads, setRoads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedBuilding, setSelectedBuilding] = useState(null);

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

        {roads.map((road, index) => (
          <GeoRoad
            key={road.id ?? index}
            feature={road}
          />
        ))}

        {/* Ground */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -0.1, 0]}
        >
          <planeGeometry args={[3000, 3000]} />

          <meshStandardMaterial color="#b8c9a8" />
        </mesh>

        {/* Actual geographical buildings */}
        {buildings.map((feature, index) => (
          <GeoBuilding
            key={feature.properties?.["@id"] || index}
            feature={feature}
            selected={selectedBuilding === feature}
            onSelect={setSelectedBuilding}
          />
        ))}

        <OrbitControls
          enableDamping
          dampingFactor={0.08}
          minDistance={20}
          maxDistance={5000}
          maxPolarAngle={Math.PI / 2}
        />
      </Canvas>

      <BuildingInfo
        building={selectedBuilding}
        onClose={() => setSelectedBuilding(null)}
      />

      {/* Information panel */}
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

        <small>
          Data: © OpenStreetMap contributors
        </small>
      </div>
    </div>
  );
}

export default App;