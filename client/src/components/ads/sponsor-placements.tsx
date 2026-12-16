import { FeaturedToolExample } from './featured-tools'
import { SponsorSlot } from './sponsor-slot'
import styles from './sponsor-placements.module.css'

export function SponsorPlacements() {
  return <div className={styles.placements}>
    <figure className={styles.placement}>
      <div className={styles.placementImage} role="img" aria-label="A sponsored card in the Featured Tools row">
        <div className={styles.featuredPreview}><FeaturedToolExample /></div>
      </div>
      <figcaption>A product card in Featured Tools on All Resources.</figcaption>
    </figure>
    <figure className={styles.placement}>
      <div className={styles.placementImage} role="img" aria-label="An example of the sponsor card at the foot of the sidebar">
        <div className={styles.sidebarPreview} inert><SponsorSlot /></div>
      </div>
      <figcaption>A product card in the sponsor carousel at the foot of the sidebar.</figcaption>
    </figure>
  </div>
}
