import { useId } from 'react'
import type { ComponentProps } from 'react'
import { ArrowRight } from '@/components/icons'
import { Button } from '@/components/arc/button/button'
import { categories } from '@/catalog'
import type { Resource } from '@/catalog'
import { ResourceGrid } from './resource-grid'

type ResourceGroupsProps = ComponentProps<typeof ResourceGrid> & {
  categoryOrder?: readonly string[]
  onOpenCategory: (category: string) => void
}

// Three rows at the widest grid size. CSS trims the preview when the grid narrows.
const PREVIEW_LIMIT = 9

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

      const headingId = `${id}-${index}`
      return <section className="resource-group" key={category} aria-labelledby={headingId}>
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
        <ResourceGrid resources={preview} {...handlers} />
      </section>
    })}
  </div>
}
