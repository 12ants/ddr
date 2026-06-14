import { getVehicleStats } from '../game/upgrades'
import { missionObjective } from '../game/missions'
import { useGameStore, type PanelKey } from '../game/store'

const PANEL_BUTTONS: { panel: PanelKey; label: string }[] = [
  { panel: 'missions', label: 'Jobs' },
  { panel: 'garage', label: 'Garage' },
  { panel: 'settings', label: 'Settings' },
  { panel: 'globe', label: 'Globe' },
]

export default function Hud() {
  const state = useGameStore()
  const maxDurability = getVehicleStats(state.upgrades).maxDurability

  return (
    <aside className="hud" data-testid="hud">
      <div className="hud__status">
        <strong>{Math.round(state.speed * 3.6)} km/h</strong>
        <span>{Math.round(state.durability)} / {maxDurability} durability</span>
        <span>{state.money} kr</span>
        <span>{state.mode}</span>
      </div>
      <div className="hud__objective">
        <small>Objective</small>
        <strong>{missionObjective(state.activeMission)}</strong>
      </div>
      {state.prompt && <div className="prompt">{state.prompt}</div>}
      {state.connectionStatus === 'offline' && (
        <div className="warning">
          Map connection offline · fallback district active
          <button type="button" onClick={state.retryMap}>Retry map</button>
        </div>
      )}
      <div className="hud__controls">WASD drive/walk · Space handbrake · E interact · F mission</div>
      <nav className="hud__nav" aria-label="Game panels">
        {PANEL_BUTTONS.map(({ panel, label }) => (
          <button
            key={panel}
            type="button"
            disabled={
              panel === 'garage' &&
              !(state.mode === 'interior' && state.interiorKind === 'garage')
            }
            onClick={() => state.setPanelVisible(panel, !state.panels[panel])}
          >
            {label}
          </button>
        ))}
      </nav>
    </aside>
  )
}
