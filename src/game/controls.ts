import { useEffect, useState } from 'react'

type ControlKey =
  | 'KeyW'
  | 'ArrowUp'
  | 'KeyS'
  | 'ArrowDown'
  | 'KeyA'
  | 'ArrowLeft'
  | 'KeyD'
  | 'ArrowRight'
  | 'Space'
  | 'KeyE'
  | 'KeyF'

const FORWARD_KEYS: ControlKey[] = ['KeyW', 'ArrowUp']
const BACKWARD_KEYS: ControlKey[] = ['KeyS', 'ArrowDown']
const LEFT_KEYS: ControlKey[] = ['KeyA', 'ArrowLeft']
const RIGHT_KEYS: ControlKey[] = ['KeyD', 'ArrowRight']
const BRAKE_KEYS: ControlKey[] = ['Space']
const HANDBRAKE_KEYS: ControlKey[] = ['Space']
const INTERACT_KEYS: ControlKey[] = ['KeyE']
const SPECIAL_KEYS: ControlKey[] = ['KeyF']

export interface UseControlsResult {
  forward: boolean
  backward: boolean
  left: boolean
  right: boolean
  brake: boolean
  handbrake: boolean
  interact: boolean
  special: boolean
}

export function useControls(): UseControlsResult {
  const [forward, setForward] = useState(false)
  const [backward, setBackward] = useState(false)
  const [left, setLeft] = useState(false)
  const [right, setRight] = useState(false)
  const [brake, setBrake] = useState(false)
  const [handbrake, setHandbrake] = useState(false)
  const [interact, setInteract] = useState(false)
  const [special, setSpecial] = useState(false)

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (FORWARD_KEYS.includes(event.code as ControlKey)) setForward(true)
      if (BACKWARD_KEYS.includes(event.code as ControlKey)) setBackward(true)
      if (LEFT_KEYS.includes(event.code as ControlKey)) setLeft(true)
      if (RIGHT_KEYS.includes(event.code as ControlKey)) setRight(true)
      if (BRAKE_KEYS.includes(event.code as ControlKey)) setBrake(true)
      if (HANDBRAKE_KEYS.includes(event.code as ControlKey)) setHandbrake(true)
      if (INTERACT_KEYS.includes(event.code as ControlKey)) setInteract(true)
      if (SPECIAL_KEYS.includes(event.code as ControlKey)) setSpecial(true)
    }

    function handleKeyUp(event: KeyboardEvent) {
      if (FORWARD_KEYS.includes(event.code as ControlKey)) setForward(false)
      if (BACKWARD_KEYS.includes(event.code as ControlKey)) setBackward(false)
      if (LEFT_KEYS.includes(event.code as ControlKey)) setLeft(false)
      if (RIGHT_KEYS.includes(event.code as ControlKey)) setRight(false)
      if (BRAKE_KEYS.includes(event.code as ControlKey)) setBrake(false)
      if (HANDBRAKE_KEYS.includes(event.code as ControlKey)) setHandbrake(false)
      if (INTERACT_KEYS.includes(event.code as ControlKey)) setInteract(false)
      if (SPECIAL_KEYS.includes(event.code as ControlKey)) setSpecial(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  return {
    forward,
    backward,
    left,
    right,
    brake,
    handbrake,
    interact,
    special,
  }
}
