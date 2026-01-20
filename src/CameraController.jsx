import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useRef, useEffect, useState } from 'react'

export default function CameraController({
  focus,
  requestedModel,
  setActiveModel,
  onRestoreDone
}) {
  const { camera } = useThree()
  const controls = useRef()

  const prev = useRef(null)
  const [restore, setRestore] = useState(null)
  const animationStarted = useRef(false)

  // save previous camera state once
  useEffect(() => {
    if (focus && !prev.current) {
      prev.current = {
        position: camera.position.clone(),
        target: controls.current.target.clone()
      }
      animationStarted.current = false
    }
  }, [focus, camera])

  // start restore when focus becomes null
  useEffect(() => {
    if (!focus && prev.current) {
      setRestore({
        position: prev.current.position.clone(),
        target: prev.current.target.clone()
      })
      prev.current = null
      animationStarted.current = false
      setActiveModel(null) // stop animation ONLY here
    }
  }, [focus, setActiveModel])

  useFrame(() => {
    // ===== FOCUS MOVE =====
    if (focus) {
      camera.position.lerp(focus.position, 0.05)
      controls.current.target.lerp(focus.lookAt, 0.08)
      controls.current.update()

      const dist = camera.position.distanceTo(focus.position)
      if (
        !animationStarted.current &&
        dist < 0.25 &&
        requestedModel === focus.id
      ) {
        animationStarted.current = true
        setActiveModel(focus.id)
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

      if (done) {
        setRestore(null)
        onRestoreDone?.() // 🔥 tell App restore finished
      }
    }
  })

  return <OrbitControls ref={controls} enableDamping />
}
