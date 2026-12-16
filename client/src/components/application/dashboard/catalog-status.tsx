import { Button } from '@/components/arc/button/button'
import { EmptyState } from '@/components/arc/empty-state/empty-state'
import { Warning } from '@/components/icons'
import { ExploreHero } from './explore-hero'

export function CatalogStatus({ status, onRetry }: {
  status: 'loading' | 'error'
  onRetry: () => void
}) {
  if (status === 'error') {
    return <div className="dashboard-main">
      <div className="page-content">
        <EmptyState
          title="The library did not load"
          description="The library is kept on the server. Check that it is running, then try again."
          icon={<Warning size={22} />}
          action={<Button variant="primary" size="sm" onClick={onRetry}>Try again</Button>}
        />
      </div>
    </div>
  }

  return <div className="dashboard-main" aria-busy="true">
    <div className="page-content">
      <section className="resource-library" aria-label="Resources">
        <ExploreHero />
        <div className="resource-rows" aria-hidden="true">
          <div className="resource-group">
            <div className="resource-group-header">
              <span className="catalog-skeleton-title" />
            </div>
            <div className="resource-grid">
              {Array.from({ length: 9 }, (_, card) => <div className="ui-card resource-card" key={card}>
                <span className="resource-preview catalog-skeleton-preview" />
                <div className="resource-card-caption">
                  <span className="resource-card-content">
                    <span className="resource-card-mark" />
                    <span className="resource-name catalog-skeleton-name" />
                  </span>
                </div>
              </div>)}
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
}
