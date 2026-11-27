import { useState, type CSSProperties } from 'react'
import antigravity from '@/assets/agent-marks/antigravity.svg'
import claude from '@/assets/agent-marks/claude-code.png'
import codex from '@/assets/agent-marks/codex.png'
import grok from '@/assets/agent-marks/grok.png'
import hermes from '@/assets/agent-marks/hermes.svg'
import opencode from '@/assets/agent-marks/opencode.svg'
import t3code from '@/assets/agent-marks/t3code.png'
import { Button } from '@/components/arc/button/button'
import { fluidIcons } from '@/components/icons'
import styles from './agent-orbit.module.css'

const marks = [grok, t3code, opencode, claude, codex, hermes, antigravity]

type OrbitStyle = CSSProperties & { '--orbit-phase': number }

export function AgentOrbit({ loading }: { loading: boolean }) {
  const [paused, setPaused] = useState(false)
  const PlaybackIcon = paused ? fluidIcons.play : fluidIcons.pause

  return <>
    <div className={styles.stage} aria-hidden="true" data-paused={paused || loading || undefined}>
      {marks.map((mark, index) => {
        const style: OrbitStyle = {
          '--orbit-phase': (index + 0.5) / marks.length,
        }

        return <img key={mark} className={styles.mark} src={mark} alt="" style={style} />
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
