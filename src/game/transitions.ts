export const ENTER_DISTANCE = 3
export const EXIT_MAX_SPEED = 1.2

export const canEnterVehicle = (distance: number) => distance <= ENTER_DISTANCE
export const canExitVehicle = (speed: number) => speed <= EXIT_MAX_SPEED
