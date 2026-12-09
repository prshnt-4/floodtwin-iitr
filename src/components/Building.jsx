function Building({
  position = [0, 0, 0],
  width = 10,
  height = 9,
  depth = 6,
  color = '#c4a484'
}) {
  return (
    <mesh
      position={[
        position[0],
        position[1] + height / 2,
        position[2]
      ]}
    >
      <boxGeometry args={[width, height, depth]} />
      <meshStandardMaterial color={color} />
    </mesh>
  )
}

export default Building