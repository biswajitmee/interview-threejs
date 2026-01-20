// ==============================
// src/Clickable.jsx
// ==============================
export default function Clickable({ children, onSelect }) {
  return (
    <group
      onClick={(e) => {
        e.stopPropagation()
        onSelect(e.object)
      }}
    >
      {children}
    </group>
  )
}
