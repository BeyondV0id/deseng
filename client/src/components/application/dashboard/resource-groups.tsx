import { useId } from 'react'
import type { ComponentProps } from 'react'
import { ArrowRight } from '@/components/icons'
import { Button } from '@/components/arc/button/button'
import { categories } from '@/catalog'
import type { Resource } from '@/catalog'
import { useDeferredVisible } from '@/hooks/use-deferred-visible'
import { ResourceGrid } from './resource-grid'

type ResourceGroupsProps = ComponentProps<typeof ResourceGrid> & {
  categoryOrder?: readonly string[]
  onOpenCategory: (category: string) => void
}

// Three rows at the widest grid size. CSS trims the preview when the grid narrows.
const PREVIEW_LIMIT = 9

/** One skipped card's outline, drawn at the loaded card's geometry so the
 *  band holds its height and nothing below it jumps when the grid swaps in. */
function SkeletonCard() {
  return <div className="ui-card resource-card" aria-hidden="true">
    <span className="resource-preview catalog-skeleton-preview" />
    <div className="resource-card-caption">
      <div className="resource-card-content">
        <span className="resource-card-mark" />
        <span className="resource-name catalog-skeleton-name" />
      </div>
    </div>
  </div>
}

function ResourceGroupSection({ category, headingId, preview, onOpenCategory, ...handlers }: {
  category: string
  headingId: string
  preview: Resource[]
  onOpenCategory: (category: string) => void
} & Omit<ComponentProps<typeof ResourceGrid>, 'resources'>) {
  const { ref, visible } = useDeferredVisible<HTMLElement>()

  return <section ref={ref} className="resource-group" aria-labelledby={headingId}>
    <div className="resource-group-header">
      <h2 className="resource-group-title" id={headingId}>{category}</h2>
      <Button
        variant="ghost"
        size="sm"
        className="resource-group-more"
        onClick={() => onOpenCategory(category)}
        aria-label={`View more resources in ${category}`}
      >View more <ArrowRight size={14} aria-hidden="true" /></Button>
    </div>
    {visible
      ? <ResourceGrid resources={preview} {...handlers} />
      : <div className="resource-grid" aria-hidden="true">
        {preview.map((resource) => <SkeletonCard key={resource.id} />)}
      </div>}
  </section>
}

export function ResourceGroups({ resources, categoryOrder = categories, onOpenCategory, ...handlers }: ResourceGroupsProps) {
  const id = useId()
  const groups = new Map<string, Resource[]>()

  for (const resource of resources) {
    const group = groups.get(resource.category)
    if (group) {
      if (group.length < PREVIEW_LIMIT) group.push(resource)
    } else {
      groups.set(resource.category, [resource])
    }
  }

  const order = new Set([...categoryOrder, ...groups.keys()])

  return <div className="resource-rows">
    {[...order].map((category, index) => {
      const preview = groups.get(category)
      if (!preview) return null

      return <ResourceGroupSection
        key={category}
        category={category}
        headingId={`${id}-${index}`}
        preview={preview}
        onOpenCategory={onOpenCategory}
        {...handlers}
      />
    })}
  </div>
}
