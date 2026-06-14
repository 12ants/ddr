import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import App from './App'

vi.mock('./map/MapLibreWorld', () => ({
  default: () => <div data-testid="maplibre-world" />,
}))

vi.mock('./scene/GameScene', () => ({
  default: () => <div data-testid="game-scene" />,
}))

describe('App', () => {
  it('composes the Stockholm Drive map and game scene', () => {
    render(<App />)

    expect(screen.getByText('STOCKHOLM DRIVE')).toBeInTheDocument()
    expect(screen.getByTestId('maplibre-world')).toBeInTheDocument()
    expect(screen.getByTestId('game-scene')).toBeInTheDocument()
  })
})
