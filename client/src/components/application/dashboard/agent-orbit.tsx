import { useState, type CSSProperties } from 'react'
import anthropic from '@/assets/agent-marks/orbit/anthropic.webp'
import claude from '@/assets/agent-marks/orbit/claude.webp'
import copilot from '@/assets/agent-marks/orbit/copilot.webp'
import cursor from '@/assets/agent-marks/orbit/cursor.webp'
import deepseek from '@/assets/agent-marks/orbit/deepseek.webp'
import gemini from '@/assets/agent-marks/orbit/gemini.webp'
import openai from '@/assets/agent-marks/orbit/openai.webp'
import openclaw from '@/assets/agent-marks/orbit/openclaw.webp'
import { Button } from '@/components/arc/button/button'
import { fluidIcons } from '@/components/icons'
import styles from './agent-orbit.module.css'

// Visible artwork along the longest side of each 144px source image.
const marks = [
  { src: openai, visibleSize: 120 },
  { src: claude, visibleSize: 120 },
  { src: cursor, visibleSize: 130 },
  { src: copilot, visibleSize: 130 },
  { src: anthropic, visibleSize: 128 },
  { src: gemini, visibleSize: 144 },
  { src: openclaw, visibleSize: 121 },
  { src: deepseek, visibleSize: 138 },
]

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
      {marks.map(({ src, visibleSize }, index) => {
        const style: OrbitStyle = {
          '--orbit-phase': (index + 0.5) / marks.length,
          '--logo-image': `url("${src}")`,
          '--logo-scale': 144 / visibleSize,
        }

        return <span key={src} className={styles.mark} style={style} />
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
