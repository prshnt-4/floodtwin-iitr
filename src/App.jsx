import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import Building from './components/Building'

const buildings = [
  {
    id: 1,
    position: [-15, 0, 0],
    width: 12,
    height: 9,
    depth: 6,
    color: '#c4a484'
  },
  {
    id: 2,
    position: [15, 0, 0],
    width: 10,
    height: 12,
    depth: 8,
    color: '#94a3b8'
  },
  {
    id: 3,
    position: [0, 0, -15],
    width: 16,
    height: 6,
    depth: 8,
    color: '#d4a373'
  }
]

function App() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <Canvas camera={{ position: [60, 45, 60], fov: 50 }}>

        <color attach="background" args={['#e2e8f0']} />

        <ambientLight intensity={0.6} />

        <directionalLight
          position={[20, 30, 20]}
          intensity={2}
        />

        {buildings.map((building) => (
          <Building
            key={building.id}
            position={building.position}
            width={building.width}
            height={building.height}
            depth={building.depth}
            color={building.color}
          />
        ))}

        <gridHelper args={[80, 80]} />

        <axesHelper args={[10]} />

        <OrbitControls />

      </Canvas>
    </div>
  )
}

export default App