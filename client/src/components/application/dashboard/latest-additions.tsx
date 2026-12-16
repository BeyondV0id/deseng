import { useCallback, useMemo, useRef, useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight } from '@/components/icons'
import { Avatar } from '@/components/arc/avatar/avatar'
import { Button } from '@/components/arc/button/button'
import type { Resource } from '@/catalog'
import { useScrollFade } from '@/hooks/use-scroll-fade'

const PREVIEW_SIZE = 24

function LatestRow({ resource }: { resource: Resource }) {
  return <a className="latest-row" href={resource.url} target="_blank" rel="noreferrer">
    <Avatar
      className="latest-mark"
      size="lg"
      name={resource.name}
      src={resource.faviconUrl ?? undefined}
      aria-hidden="true"
    />
    <span className="latest-copy">
      <span className="latest-name">{resource.name}</span>
      <span className="latest-tag">{resource.category}</span>
    </span>
  </a>
}

export function LatestAdditions({ resources }: { resources: Resource[] }) {
  const [expandedCount, setExpandedCount] = useState(0)
  const track = useRef<HTMLDivElement>(null)
  const { ref: observeTrack, fade } = useScrollFade<HTMLDivElement>()
  const trackRef = useCallback((node: HTMLDivElement | null) => {
    track.current = node
    return observeTrack(node)
  }, [observeTrack])
  const newest = useMemo(
    () => [...resources].sort((a, b) => b.rank - a.rank),
    [resources],
  )
  const expanded = expandedCount > 0
  const visible = newest.slice(0, expandedCount || PREVIEW_SIZE)

  function scrollTrack(direction: -1 | 1) {
    const viewport = track.current
    if (viewport) viewport.scrollBy({ left: direction * viewport.clientWidth })
  }

  if (newest.length === 0) return null

  return <section className="latest-additions" aria-labelledby="recently-added-title">
    <header className="latest-additions-header">
      <h2 className="discovery-section-title" id="recently-added-title">Recently Added</h2>
      <div className="latest-additions-actions">
        {!expanded && fade !== 'none' && <>
          <Button
            variant="ghost"
            size="sm"
            className="latest-additions-control"
            aria-label="Previous additions"
            aria-controls="recently-added-items"
            aria-disabled={fade === 'end'}
            onClick={() => scrollTrack(-1)}
          ><ChevronLeft size={16} aria-hidden="true" /></Button>
          <Button
            variant="ghost"
            size="sm"
            className="latest-additions-control"
            aria-label="Next additions"
            aria-controls="recently-added-items"
            aria-disabled={fade === 'start'}
            onClick={() => scrollTrack(1)}
          ><ChevronRight size={16} aria-hidden="true" /></Button>
        </>}
        {(expanded || fade !== 'none' || newest.length > PREVIEW_SIZE) && <Button
          variant="ghost"
          size="sm"
          className="latest-additions-more"
          aria-controls="recently-added-items"
          aria-expanded={expanded}
          onClick={() => setExpandedCount(expanded ? 0 : PREVIEW_SIZE)}
        >
          {expanded ? 'View less' : 'View more'}
          {!expanded && <ArrowRight size={14} aria-hidden="true" />}
        </Button>}
      </div>
    </header>
    <div ref={trackRef} className="latest-grid" id="recently-added-items" data-expanded={expanded || undefined}>
      {visible.map(resource => <LatestRow key={resource.id} resource={resource} />)}
    </div>
    {expanded && expandedCount < newest.length && <Button
      variant="secondary"
      size="sm"
      className="latest-additions-load"
      onClick={() => setExpandedCount(count => count + PREVIEW_SIZE)}
    >Load more additions</Button>}
  </section>
}
