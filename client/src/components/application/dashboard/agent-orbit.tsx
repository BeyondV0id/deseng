import { type CSSProperties } from 'react'
import { agentMarks } from './agent-marks'
import styles from './agent-orbit.module.css'

type OrbitStyle = CSSProperties & {
  '--orbit-phase': number
  '--logo-image': string
  '--logo-scale': number
}

export function AgentOrbit({ loading }: { loading: boolean }) {
  return <>
    <div className={styles.stage} aria-hidden="true" data-paused={loading || undefined}>
      {agentMarks.map(({ image, scale }, index) => {
        const style: OrbitStyle = {
          '--orbit-phase': (index + 0.5) / agentMarks.length,
          '--logo-image': image,
          '--logo-scale': scale,
        }

        return <span key={image} className={styles.mark} style={style} />
      })}
    </div>
  </>
}
