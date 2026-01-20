// ==============================
// src/CameraController.jsx
// ==============================
import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useRef, useEffect, useState } from 'react'

export default function CameraController({
  focus,
  setFocus,
  setActiveModel,
  requestedModel
}) {
  const { camera } = useThree()
  const controls = useRef()

  const prev = useRef(null)
  const [restore, setRestore] = useState(null)
  const arrivedRef = useRef(false)

  // save previous camera state once on focus
  useEffect(() => {
    if (focus && !prev.current) {
      prev.current = {
        position: camera.position.clone(),
        target: controls.current.target.clone()
      }
      arrivedRef.current = false
    }
  }, [focus, camera])

  // when focus cleared → smooth restore
  useEffect(() => {
    if (!focus && prev.current) {
      setRestore({
        position: prev.current.position.clone(),
        target: prev.current.target.clone()
      })
      prev.current = null
      setActiveModel(null)
      arrivedRef.current = false
    }
  }, [focus, setActiveModel])

  useFrame(() => {
    // ===== FOCUS MOVE =====
    if (focus) {
      camera.position.lerp(focus.position, 0.05)
      controls.current.target.lerp(focus.lookAt, 0.08)
      controls.current.update()

      // trigger animation ONLY when camera arrived AND user clicked
      const dist = camera.position.distanceTo(focus.position)
      if (!arrivedRef.current && dist < 0.25) {
        arrivedRef.current = true
        if (requestedModel === focus.id) {
          setActiveModel(focus.id)
        }
      }
      return
    }

    // ===== RESTORE MOVE =====
    if (restore) {
      camera.position.lerp(restore.position, 0.08)
      controls.current.target.lerp(restore.target, 0.08)
      controls.current.update()

      const done =
        camera.position.distanceTo(restore.position) < 0.02 &&
        controls.current.target.distanceTo(restore.target) < 0.02

      if (done) setRestore(null)
    }
  })

  return <OrbitControls ref={controls} enableDamping />
}
