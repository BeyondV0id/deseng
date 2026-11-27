import { AgentOrbit } from './agent-orbit'
import { ExploreHeroPrompt } from './explore-hero-prompt'

export function ExploreHero({ loading = false }: { loading?: boolean }) {
  return <header className="explore-hero">
    <AgentOrbit loading={loading} />
    <h1 className="explore-hero-title">Give your AI agents a taste</h1>
    <p className="explore-hero-subtitle">Browse curated sites, components, and tools for your next build.</p>
    <ExploreHeroPrompt />
  </header>
}
