import { useGameStore } from '../game/store'

export default function MissionPanel() {
  const visible = useGameStore((state) => state.panels.missions)
  const explorationOnly = useGameStore((state) => state.explorationOnly)
  const acceptMission = useGameStore((state) => state.acceptMission)
  const cancelMission = useGameStore((state) => state.cancelMission)
  const setPanelVisible = useGameStore((state) => state.setPanelVisible)

  if (!visible) return null
  return (
    <section className="panel" aria-label="Mission selection">
      <button className="panel__close" onClick={() => setPanelVisible('missions', false)}>
        Close
      </button>
      <h2>Stockholm jobs</h2>
      {explorationOnly ? (
        <p>Jobs are available in Stockholm.</p>
      ) : (
        <>
          <button onClick={() => acceptMission('delivery')}>Accept delivery job</button>
          <button onClick={() => acceptMission('taxi')}>Accept taxi job</button>
          <button onClick={cancelMission}>Cancel active job</button>
        </>
      )}
    </section>
  )
}
