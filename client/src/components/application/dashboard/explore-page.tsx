import { Search } from '@/components/icons'
import { EmptyState } from '@/components/arc/empty-state/empty-state'
import { FeaturedTools } from '@/components/ads/featured-tools'
import type { Resource } from '@/catalog'
import type { LibraryMoodboard } from '@/lib/library-types'
import { ExploreHero } from './explore-hero'
import { LatestAdditions } from './latest-additions'
import { ResourceGroups } from './resource-groups'

type ExplorePageProps = {
  resources: Resource[]
  query: string
  moodboards: LibraryMoodboard[]
  signedIn: boolean
  onRequireAccount: () => void
  onFavorite: (id: string) => void
  onFile: (id: string, moodboardId: string) => void
  onNewMoodboard: () => void
  onOpenCategory: (category: string) => void
}

export function ExplorePage({
  resources,
  query,
  moodboards,
  signedIn,
  onRequireAccount,
  onFavorite,
  onFile,
  onNewMoodboard,
  onOpenCategory,
}: ExplorePageProps) {
  const handlers = { moodboards, signedIn, onRequireAccount, onFavorite, onFile, onNewMoodboard }
  const searching = query.trim().length > 0

  return <section className="resource-library" aria-label="Resources">
    <ExploreHero />

    {resources.length > 0
      ? <>
        {!searching && <FeaturedTools />}

        <LatestAdditions resources={resources} />

        <ResourceGroups resources={resources} onOpenCategory={onOpenCategory} {...handlers} />
      </>
      : <EmptyState
        title={query.trim() ? `Nothing matches “${query.trim()}”` : 'This shelf is ready for something'}
        description={query.trim() ? 'Try a tool, a component, an icon set or a colour.' : 'Add a resource or save one from the directory.'}
        icon={<Search size={22} />}
      />}
  </section>
}
