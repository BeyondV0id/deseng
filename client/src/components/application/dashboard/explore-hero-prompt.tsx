import chatgpt from '@/assets/agent-marks/chatgpt-round-light.svg'
import claude from '@/assets/agent-marks/claude-round-dark.svg'
import grokBot from '@/assets/agent-marks/grokbot-round.png'
import museBot from '@/assets/agent-marks/muse-round.svg'
import { Avatar } from '@/components/arc/avatar/avatar'
import { Button } from '@/components/arc/button/button'
import { useCopyFeedback } from '@/components/arc/lib/use-copy-feedback'
import { ArrowRight, Check, Copy } from '@/components/icons'

const agents = [
  { name: 'ChatGPT', src: chatgpt },
  { name: 'Claude', src: claude },
  { name: 'Grok Bot', src: grokBot },
  { name: 'Muse Bot', src: museBot },
]

const promptPreview = 'Help me find references for my next interface in the Reference library. Ask what I’m building, then suggest examples from Observe and patterns from Components. Explain what I can learn from each.'

/**
 * What actually lands on the clipboard. A chat AI like ChatGPT has no skills
 * and no local MCP, so the prompt carries the whole method: where the
 * catalogue lives as text (`llms.txt`), where it lives as data (`/api/catalog`),
 * and the shelf split to answer work. The origin is the page's own, so the
 * prompt stays correct on every deploy domain without an edit.
 */
function promptForAgent(origin: string) {
  return [
    `Use the Reference library at ${origin} to find references for my next interface.`,
    '',
    `1. Open ${origin}/llms.txt first. It describes the shelves, the catalogue API and the agent tools.`,
    `2. Fetch ${origin}/api/catalog as JSON and search it yourself. It returns every entry in rank order with name, url, description and category. Never invent entries or links; only cite what the JSON returns.`,
    '3. Ask me what I am building: a landing page, an app dashboard, an AI chat interface, a portfolio, a checkout flow, or something else.',
    '4. Suggest examples from the Observe shelf (Product flows, Interaction demos, Identity systems, Visual search) to study, and patterns from the Components shelf (Primitives, UI kits, Micro-motion, Agent UI, Data display) to build with.',
    '5. For each suggestion, give the name, the link, and one line on what I can learn from it: flow shape, states and interaction timing for Observe; anatomy, accessibility and states for Components.',
    '6. End with one recommendation: the Observe entry to model the flow on, and the Components entry to build from.',
    'If browsing or fetching fails, say so plainly instead of guessing, and tell me to enable browsing or search in my settings.',
  ].join('\n')
}

export function ExploreHeroPrompt() {
  const { state, copy } = useCopyFeedback()
  const feedback = state === 'copied' ? 'Prompt copied'
    : state === 'error' ? 'Could not copy the prompt. Try again.' : ''

  return <div className="explore-hero-prompt">
    <span className="explore-hero-prompt-avatars" aria-hidden="true">
      {agents.map((agent, index) => <Avatar
        key={agent.name}
        name={agent.name}
        src={agent.src}
        size="sm"
        className="explore-hero-prompt-avatar"
        style={{ zIndex: agents.length - index }}
      />)}
    </span>
    <p id="explore-agent-prompt" className="explore-hero-prompt-preview">{promptPreview}</p>
    <Button
      type="button"
      variant="ghost"
      className="explore-hero-prompt-copy"
      aria-label="Start with your agent, copy prompt"
      aria-describedby="explore-agent-prompt"
      data-copy-state={state}
      onClick={() => void copy(promptForAgent(window.location.origin))}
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
