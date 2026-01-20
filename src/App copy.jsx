// ==============================
// src/App.jsx
// ==============================
import { Canvas } from '@react-three/fiber'
import { Environment, Sky } from '@react-three/drei'
import { SheetProvider, editable as e } from '@theatre/r3f'
import { useEffect, useState } from 'react'
import * as THREE from 'three'

import StudioManager, { theatreSheet } from './StudioManager'
import CameraController from './CameraController'
import Clickable from './Clickable'

import { Factory } from './components/Factory'
import { Robotic_arm } from './components/Robotic_arm'
import { Airship } from './components/Airship'
import { Mercedes } from './components/Mercedes'

export default function App() {
  const [sheet, setSheet] = useState(null)
  const [focus, setFocus] = useState(null)

  // which model user explicitly clicked
  const [requestedModel, setRequestedModel] = useState(null)

  // which model is allowed to play animation
  const [activeModel, setActiveModel] = useState(null)

  useEffect(() => {
    const id = setInterval(() => {
      if (theatreSheet && theatreSheet !== sheet) {
        setSheet(theatreSheet)
        clearInterval(id)
      }
    }, 100)
    return () => clearInterval(id)
  }, [sheet])

  const focusOn = (object, id) => {
    const box = new THREE.Box3().setFromObject(object)
    const center = box.getCenter(new THREE.Vector3())
    const size = box.getSize(new THREE.Vector3()).length()

    setRequestedModel(id) // 👈 user intent stored
    setActiveModel(null)  // 👈 no autoplay
    setFocus({
      id,
      lookAt: center,
      position: center.clone().add(new THREE.Vector3(0, size * 0.4, size))
    })
  }

  return (
    <>
      {focus && (
        <button
          onClick={() => {
            setFocus(null)
            setRequestedModel(null)
          }}
          style={{
            position: 'fixed',
            left: '50%',
            bottom: '24px',
            transform: 'translateX(-50%)',
            zIndex: 9999,
            padding: '12px 26px',
            borderRadius: '999px',
            background: '#111',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.25)',
            cursor: 'pointer'
          }}
        >
          ← Back
        </button>
      )}

      <StudioManager />

      <Canvas style={{ width: '100vw', height: '100vh' }}>
        <Sky />
        <Environment preset="city" />
        <ambientLight intensity={0.6} />

        <CameraController
          focus={focus}
          setFocus={setFocus}
          setActiveModel={setActiveModel}
          requestedModel={requestedModel}
        />

        {sheet ? (
          <SheetProvider sheet={sheet}>
            <Factory position={[-9, -4, 6]} />  

            <Clickable onSelect={(o) => focusOn(o, 'airship')}>
              <e.group theatreKey="Airship">
                <Airship />
              </e.group>
            </Clickable>

            <Clickable onSelect={(o) => focusOn(o, 'robotic')}>
           
                <Robotic_arm position={[2, -3, -5]} play={activeModel === 'robotic'} />
        
            </Clickable>

              {/* <Clickable onSelect={(o) => focusOn(o, 'mercedes')}>
              <e.group theatreKey="Mercedes">
                <Mercedes />
              </e.group>
            </Clickable> */}

            <e.group theatreKey="pointLight">
              <pointLight position={[-5, 5, 5]} intensity={50} />
            </e.group>
          </SheetProvider>
        ) : (
          <>
            <Factory position={[-9, -4, 0]} />

            <Clickable onSelect={(o) => focusOn(o, 'airship')}>
              <Airship />
            </Clickable>

            <Clickable onSelect={(o) => focusOn(o, 'robotic')}>
              <Robotic_arm play={activeModel === 'robotic'} />
            </Clickable>

            <Clickable onSelect={(o) => focusOn(o, 'mercedes')}>
              <Mercedes />
            </Clickable>
          </>
        )}
      </Canvas>
    </>
  )
}
