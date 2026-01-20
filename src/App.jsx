import { Canvas } from '@react-three/fiber'
import { Environment, Sky } from '@react-three/drei'
import { useState } from 'react'
import * as THREE from 'three'

import CameraController from './CameraController'
import Clickable from './Clickable'

import { Factory } from './components/Factory'
import { Robotic_arm } from './components/Robotic_arm'
import { Airship } from './components/Airship'

export default function App() {
  const [focus, setFocus] = useState(null)
  const [requestedModel, setRequestedModel] = useState(null)
  const [activeModel, setActiveModel] = useState(null)

  const [isRestoring, setIsRestoring] = useState(false)

  const focusOn = (object, id) => {
    const box = new THREE.Box3().setFromObject(object)
    const center = box.getCenter(new THREE.Vector3())
    const size = box.getSize(new THREE.Vector3()).length()

    setRequestedModel(id)

    setFocus({
      id,
      lookAt: center,
      position: center.clone().add(
        new THREE.Vector3(0, size * 0.4, size)
      )
    })
  }

  const onBack = () => {
    setIsRestoring(true)
    setFocus(null) // triggers restore in CameraController
  }

  const onRestoreDone = () => {
    setIsRestoring(false)
    setRequestedModel(null)
    setActiveModel(null)
  }

  return (
    <>
      {(focus || isRestoring) && (
        <button
          onClick={onBack}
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

      <Canvas style={{ width: '100vw', height: '100vh' }}>
        <Sky />
        <Environment preset="city" />
        <ambientLight intensity={0.6} />

        <CameraController
          focus={focus}
          requestedModel={requestedModel}
          setActiveModel={setActiveModel}
          onRestoreDone={onRestoreDone}
        />

        <Factory position={[-9, -4, 6]} />

        <Clickable onSelect={(o) => focusOn(o, 'airship')}>
          <Airship
            position={[-4, -3, -3]}
            play={activeModel === 'airship'}
          />
        </Clickable>

        <Clickable onSelect={(o) => focusOn(o, 'robotic')}>
          <Robotic_arm
            position={[3, -3, -4]}
            play={activeModel === 'robotic'}
          />
        </Clickable>

        <pointLight position={[-5, 5, 5]} intensity={50} />
      </Canvas>
    </>
  )
}
