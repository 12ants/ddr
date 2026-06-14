import type { UpgradeKey } from '../game/types'
import { useGameStore } from '../game/store'
import { getVehicleStats, upgradeCost } from '../game/upgrades'

const UPGRADES: { key: UpgradeKey; label: string }[] = [
  { key: 'speed', label: 'Engine' },
  { key: 'grip', label: 'Grip' },
  { key: 'durability', label: 'Durability' },
]

export default function GaragePanel() {
  const state = useGameStore()
  const visible =
    state.panels.garage &&
    state.mode === 'interior' &&
    state.interiorKind === 'garage'
  if (!visible) return null

  return (
    <section className="panel" aria-label="Garage upgrades">
      <button
        className="panel__close"
        onClick={() => state.setPanelVisible('garage', false)}
      >
        Close
      </button>
      <h2>Garage upgrades</h2>
      <p>{state.money} kr available</p>
      {UPGRADES.map(({ key, label }) => {
        const level = state.upgrades[key]
        const cost = upgradeCost(level)
        const nextLevels = { ...state.upgrades, [key]: Math.min(5, level + 1) }
        const nextStats = getVehicleStats(nextLevels)
        const stat =
          key === 'speed'
            ? `${Math.round(nextStats.maxSpeed * 3.6)} km/h`
            : key === 'grip'
              ? nextStats.steeringGrip.toFixed(1)
              : `${nextStats.maxDurability}`
        const reason =
          level >= 5 ? 'Maximum level' : state.money < cost ? 'Not enough money' : null
        return (
          <div className="upgrade" key={key}>
            <div>
              <strong>{label} · level {level}</strong>
              <span>Next: {stat}</span>
            </div>
            <button
              disabled={Boolean(reason)}
              title={reason ?? `Buy for ${cost} kr`}
              onClick={() => state.purchaseUpgrade(key)}
            >
              {level >= 5 ? 'Maxed' : `Buy · ${cost} kr`}
            </button>
          </div>
        )
      })}
    </section>
  )
}
