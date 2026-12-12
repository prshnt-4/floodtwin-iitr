function TerrainMarker({ location }) {
  if (!location) return null;

  const { x, y, z } = location;

  return (
    <group position={[x, y, z]}>
      <mesh
        position={[0, 0.5, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        raycast={() => null}
      >
        <ringGeometry args={[7, 10, 64]} />
        <meshBasicMaterial color="#ef4444" />
      </mesh>

      <mesh
        position={[0, 10, 0]}
        raycast={() => null}
      >
        <cylinderGeometry args={[0.8, 0.8, 20, 16]} />
        <meshBasicMaterial color="#ef4444" />
      </mesh>

      <mesh
        position={[0, 22, 0]}
        raycast={() => null}
      >
        <sphereGeometry args={[4, 24, 24]} />
        <meshBasicMaterial color="#ef4444" />
      </mesh>
    </group>
  );
}

export default TerrainMarker;