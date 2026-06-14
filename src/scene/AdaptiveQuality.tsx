import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'

import { useGameStore } from '../game/store'

export default function AdaptiveQuality() {
  const quality = useGameStore((state) => state.settings.quality)
  const qualityTier = useGameStore((state) => state.qualityTier)
  const setQualityTier = useGameStore((state) => state.setQualityTier)
  const setDpr = useThree((state) => state.setDpr)
  const sample = useRef({ frames: 0, seconds: 0, lowSeconds: 0, highSeconds: 0 })

  useEffect(() => {
    if (quality === 'low') setQualityTier('low')
    if (quality === 'high') setQualityTier('high')
  }, [quality, setQualityTier])

  useEffect(() => {
    setDpr(qualityTier === 'low' ? 1 : Math.min(window.devicePixelRatio, 2))
  }, [qualityTier, setDpr])

  useFrame((_, delta) => {
    if (quality !== 'auto') return
    const current = sample.current
    current.frames += 1
    current.seconds += delta
    if (current.seconds < 1) return
    const fps = current.frames / current.seconds
    current.frames = 0
    current.seconds = 0
    current.lowSeconds = fps < 45 ? current.lowSeconds + 1 : 0
    current.highSeconds = fps > 55 ? current.highSeconds + 1 : 0
    if (current.lowSeconds >= 4 && qualityTier !== 'low') {
      setQualityTier('low')
    } else if (current.highSeconds >= 8 && qualityTier !== 'high') {
      setQualityTier('high')
    }
  })

  return null
}
