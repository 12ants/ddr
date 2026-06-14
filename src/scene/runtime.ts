export type SceneBody = {
  applyImpulse: (
    impulse: { x: number; y: number; z: number },
    wakeUp?: boolean,
  ) => void
  linvel: () => { x: number; y: number; z: number }
  rotation: () => { x: number; y: number; z: number; w: number }
  setLinvel: (
    velocity: { x: number; y: number; z: number },
    wakeUp?: boolean,
  ) => void
  setRotation: (
    rotation: { x: number; y: number; z: number; w: number },
    wakeUp?: boolean,
  ) => void
  setTranslation: (
    translation: { x: number; y: number; z: number },
    wakeUp?: boolean,
  ) => void
  translation: () => { x: number; y: number; z: number }
}
