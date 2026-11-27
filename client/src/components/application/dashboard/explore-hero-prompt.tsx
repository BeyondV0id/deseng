import { CopyButton } from '@/components/arc/copy-button/copy-button'
import { agentMarks } from './agent-marks'

const prompt = 'Help me find references for my next interface in the Reference library. Ask what I’m building, then suggest examples from Observe and patterns from Components. Explain what I can learn from each.'

export function ExploreHeroPrompt() {
  return <div className="explore-hero-prompt">
    <span className="explore-hero-prompt-logos" aria-hidden="true">
      {agentMarks.map(({ image, scale }) =>
        <span key={image} style={{ maskImage: image, scale }} />
      )}
    </span>
    <p className="explore-hero-prompt-preview">{prompt}</p>
    <CopyButton
      value={prompt}
      label="Copy prompt"
      variant="plain"
      className="explore-hero-prompt-copy"
    />
  </div>
}
