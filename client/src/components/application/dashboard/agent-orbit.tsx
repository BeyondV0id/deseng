import { useState, type CSSProperties } from 'react'
import amplitude from '@/assets/agent-marks/amplitude.png'
import chatgptDark from '@/assets/agent-marks/chatgpt-dark.svg'
import chatgpt from '@/assets/agent-marks/chatgpt.svg'
import claude from '@/assets/agent-marks/claude.svg'
import gemini from '@/assets/agent-marks/gemini.svg'
import grokbotDark from '@/assets/agent-marks/grokbot-dark.png'
import grokbot from '@/assets/agent-marks/grokbot.png'
import hex from '@/assets/agent-marks/hex.svg'
import hubspot from '@/assets/agent-marks/hubspot.svg'
import snowflake from '@/assets/agent-marks/snowflake.svg'
import { Button } from '@/components/arc/button/button'
import { fluidIcons } from '@/components/icons'
import styles from './agent-orbit.module.css'

const marks: { src: string; darkSrc?: string }[] = [
  { src: chatgpt, darkSrc: chatgptDark },
  { src: gemini },
  { src: claude },
  { src: grokbot, darkSrc: grokbotDark },
  { src: hex },
  { src: amplitude },
  { src: hubspot },
  { src: snowflake },
]

type OrbitStyle = CSSProperties & { '--orbit-phase': number; '--dark-logo'?: string }

export function AgentOrbit({ loading }: { loading: boolean }) {
  const [paused, setPaused] = useState(false)
  const PlaybackIcon = paused ? fluidIcons.play : fluidIcons.pause

  return <>
    <div className={styles.stage} aria-hidden="true" data-paused={paused || loading || undefined}>
      {marks.map(({ src, darkSrc }, index) => {
        const style: OrbitStyle = {
          '--orbit-phase': (index + 0.5) / marks.length,
        }
        if (darkSrc) style['--dark-logo'] = `url("${darkSrc}")`

        return <img
          key={src}
          className={styles.mark}
          src={src}
          alt=""
          style={style}
          data-dark-logo={darkSrc ? '' : undefined}
        />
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
