import { useGameStore } from '../game/store'

export default function SettingsPanel() {
  const state = useGameStore()
  if (!state.panels.settings) return null
  return (
    <section className="panel" aria-label="Settings">
      <button
        className="panel__close"
        onClick={() => state.setPanelVisible('settings', false)}
      >
        Close
      </button>
      <h2>Settings</h2>
      <label>
        Quality
        <select
          value={state.settings.quality}
          onChange={(event) =>
            state.setSettings({
              ...state.settings,
              quality: event.target.value as 'auto' | 'low' | 'high',
            })
          }
        >
          <option value="auto">Auto</option>
          <option value="low">Low</option>
          <option value="high">High</option>
        </select>
      </label>
      <label>
        Volume · {Math.round(state.settings.volume * 100)}%
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={state.settings.volume}
          onChange={(event) =>
            state.setSettings({
              ...state.settings,
              volume: Number(event.target.value),
            })
          }
        />
      </label>
    </section>
  )
}
