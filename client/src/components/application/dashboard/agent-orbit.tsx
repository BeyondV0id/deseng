import { useState, type CSSProperties } from 'react'
import { Button } from '@/components/arc/button/button'
import { fluidIcons } from '@/components/icons'
import { agentMarks } from './agent-marks'
import styles from './agent-orbit.module.css'

type OrbitStyle = CSSProperties & {
  '--orbit-phase': number
  '--logo-image': string
  '--logo-scale': number
}

export function AgentOrbit({ loading }: { loading: boolean }) {
  const [paused, setPaused] = useState(false)
  const PlaybackIcon = paused ? fluidIcons.play : fluidIcons.pause

  return <>
    <div className={styles.stage} aria-hidden="true" data-paused={paused || loading || undefined}>
      {agentMarks.map(({ image, scale }, index) => {
        const style: OrbitStyle = {
          '--orbit-phase': (index + 0.5) / agentMarks.length,
          '--logo-image': image,
          '--logo-scale': scale,
        }

        return <span key={image} className={styles.mark} style={style} />
      })}
    </div>
    {!loading && <Button
      className={styles.playback}
      size="sm"
      variant="ghost"
      type="button"
      aria-label={paused ? 'Play orbit' : 'Pause orbit'}
      onClick={() => setPaused((value) => !value)}
    ><PlaybackIcon size={16} /></Button>}
  </>
}
