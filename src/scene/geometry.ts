export function roadYaw(dx: number, dz: number): number {
  return -Math.atan2(dz, dx)
}
