import { Link } from 'react-router-dom'
import { Plus } from '@/components/icons'
import { Badge } from '@/components/arc/badge/badge'
import { useScrollFade } from '@/hooks/use-scroll-fade'
import { featuredToolSlots, type AdCreative } from '@/lib/ads'
import styles from './ads.module.css'

function FeaturedPreview({ creative }: { creative: AdCreative | null }) {
  return <>
    <div className={styles.featuredToolPreview}>
      {creative?.imageUrl
        ? <img src={creative.imageUrl} alt="" loading="lazy" decoding="async" />
        : <span className={styles.featuredPlus} aria-hidden="true"><Plus size={20} /></span>}
    </div>
    <div className={styles.featuredToolCaption}>
      <span className={styles.featuredToolName}>{creative?.name ?? 'Your product here'}</span>
      <span className={styles.featuredToolNote}>{creative?.tagline ?? 'Open slot'}</span>
    </div>
  </>
}

export function FeaturedToolExample() {
  return <div className={styles.featuredTool} inert>
    <FeaturedPreview creative={null} />
  </div>
}

export function FeaturedTools() {
  const track = useScrollFade<HTMLDivElement>()
  return <section className={styles.featuredTools} aria-labelledby="featured-tools-title">
    <header className={styles.featuredHeader}>
      <div className={styles.featuredHeading}>
        <h2 className="discovery-section-title" id="featured-tools-title">Featured Tools</h2>
        <Badge size="sm">Sponsored</Badge>
      </div>
    </header>
    <div className={`rail-track ${styles.featuredTrack}`} ref={track.ref} data-fade={track.fade}>
      {featuredToolSlots.map((creative, index) => creative
        ? <a key={`featured-slot-${index}`} className={styles.featuredTool} href={creative.href} target="_blank" rel="sponsored noopener noreferrer">
          <FeaturedPreview creative={creative} />
        </a>
        : <Link key={`featured-slot-${index}`} className={styles.featuredTool} to="/sponsor" aria-label={`Book featured placement ${index + 1}`}>
          <FeaturedPreview creative={null} />
        </Link>)}
    </div>
  </section>
}
