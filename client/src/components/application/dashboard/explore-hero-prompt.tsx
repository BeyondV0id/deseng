import chatgpt from '@/assets/agent-marks/chatgpt.svg'
import claude from '@/assets/agent-marks/claude.svg'
import gemini from '@/assets/agent-marks/gemini.svg'
import { Avatar } from '@/components/arc/avatar/avatar'
import { Button } from '@/components/arc/button/button'
import { useCopyFeedback } from '@/components/arc/lib/use-copy-feedback'
import { ArrowRight, Check, Copy } from '@/components/icons'

const agents = [
  { name: 'OpenAI', src: chatgpt },
  { name: 'Claude', src: claude },
  { name: 'Gemini', src: gemini },
]

const prompt = 'Help me find references for my next interface in the Reference library. Ask what I’m building, then suggest examples from Observe and patterns from Components. Explain what I can learn from each.'

export function ExploreHeroPrompt() {
  const { state, copy } = useCopyFeedback()
  const feedback = state === 'copied' ? 'Prompt copied'
    : state === 'error' ? 'Could not copy the prompt. Try again.' : ''

  return <div className="explore-hero-prompt">
    <span className="explore-hero-prompt-avatars" aria-hidden="true">
      {agents.map(agent => <Avatar
        key={agent.name}
        name={agent.name}
        src={agent.src}
        size="sm"
        className="explore-hero-prompt-avatar"
      />)}
    </span>
    <p id="explore-agent-prompt" className="explore-hero-prompt-preview">{prompt}</p>
    <Button
      type="button"
      variant="ghost"
      className="explore-hero-prompt-copy"
      aria-label="Start with your agent, copy prompt"
      aria-describedby="explore-agent-prompt"
      data-copy-state={state}
      onClick={() => void copy(prompt)}
    >
      <span className="explore-hero-prompt-labels" aria-hidden="true">
        <span data-label="start">Start with your agent<ArrowRight size={16} /></span>
        <span data-label="copy">Copy prompt<Copy size={16} /></span>
        <span data-label="copied">Copied<Check size={16} /></span>
        <span data-label="error">Retry copy<Copy size={16} /></span>
      </span>
    </Button>
    <span className="sr-only" role="status">{feedback}</span>
  </div>
}
