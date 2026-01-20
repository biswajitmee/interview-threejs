import { useEffect } from 'react'
import studio from '@theatre/studio'
import { getProject } from '@theatre/core'

const IS_PROD = import.meta.env.PROD

export let theatreProject = null
export let theatreSheet = null

export default function StudioManager() {
  useEffect(() => {
    if (IS_PROD) return
    if (window.__THEATRE_READY__) return

    try {
      studio.initialize()
      console.log('[Theatre] Studio initialized')

      theatreProject = getProject('FactoryScene')
      theatreSheet = theatreProject.sheet('Main')

      window.__THEATRE_PROJECT__ = theatreProject
      window.__THEATRE_SHEET__ = theatreSheet
      window.__THEATRE_READY__ = true

      console.log('[Theatre] Project & Sheet ready')
    } catch (e) {
      console.warn('[Theatre] Already initialized')
    }
  }, [])

  return null
}
