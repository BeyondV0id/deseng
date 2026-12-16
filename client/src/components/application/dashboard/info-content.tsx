import { Link } from 'react-router-dom'
import { SponsorPlacements } from '@/components/ads/sponsor-placements'
import { AnimatedCounter } from '@/components/arc/animated-counter/animated-counter'
import { ChevronRight } from '@/components/icons'
import { categories, collections } from '@/catalog'
import { pathForView, sponsorView } from '@/lib/view-path'
import { LibraryFooter } from './library-footer'

import styles from './info-content.module.css'

export const infoDescription = 'Design resources, tools, and references, all in one place.'

/**
 * The library's own page, drawn inside the shell's content column.
 *
 * It is a view like a shelf, not a route with a second layout: the sidebar,
 * the search and the account stay where they are, and the library's grid is
 * simply replaced by the words behind it. There is no artwork here. The
 * preview image belongs to link previews, where it does the work of showing
 * the library before someone opens it.
 */
export function InfoContent({ total }: { total: number }) {
  return <section className={styles.info} aria-labelledby="info-title">
    <header className="resource-section-header">
      <div className="resource-section-title">
        <h1 id="info-title">Find what you need</h1>
        <p className="page-description">{infoDescription}</p>
      </div>
    </header>

    <dl className={styles.stats} aria-label="The library in numbers">
      {[
        { value: total, label: 'Tools listed' },
        { value: categories.length, label: 'Categories' },
        { value: collections.length, label: 'Shelves to explore' },
      ].map(stat => <div className={styles.stat} key={stat.label}>
        <dt className={styles.statLabel}>{stat.label}</dt>
        <dd className={styles.statValue}><AnimatedCounter value={stat.value} /></dd>
      </div>)}
    </dl>

    <div className={styles.body}>
      <section className={styles.intro} aria-labelledby="what-title">
        <h2 id="what-title">About Reference</h2>
        <div className={styles.introText}>
          <p>
            Reference is a small library of tools, references, and examples for making interfaces.
            Search by the job you need to do, or browse a shelf when you do not know the name yet.
          </p>
          <p>
            Open a card to visit the source. Save a useful find or put it in a moodboard. Entries
            are checked by hand. Paid placements are labelled and do not change the catalogue order.
            If a link stops being useful, we take it out.
          </p>
        </div>
      </section>

      <section className={styles.placementsSection} aria-labelledby="placements-title">
        <h2 id="placements-title">Two places to be found</h2>
        <p className={styles.placementsNote}>Silver includes a sidebar card. Gold adds a card in Featured Tools. Both plans have a one-time fee.</p>
        <SponsorPlacements />
        <Link className={`${styles.sponsorLink} app-action-primary`} to={pathForView(sponsorView)}>
          Become a sponsor <ChevronRight size={16} aria-hidden="true" />
        </Link>
      </section>

    </div>

    <LibraryFooter />
  </section>
}
