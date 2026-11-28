import { ExploreHeroGlow } from './explore-hero-glow'
import { ExploreHeroPrompt } from './explore-hero-prompt'

export function ExploreHero() {
  return <header className="explore-hero">
    <ExploreHeroGlow />
    <h1 className="explore-hero-title">Give your AI agents a taste</h1>
    <p className="explore-hero-subtitle">Browse curated sites, components, and tools for your next build.</p>
    <ExploreHeroPrompt />
  </header>
}
