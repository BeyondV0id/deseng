import { Carousel } from '@/components/arc/carousel/carousel'
import { sidebarSponsorSlots } from '@/lib/ads'
import { SponsoredCard } from './sponsored-card'
import { SponsorSlot } from './sponsor-slot'
import styles from './ads.module.css'

export function SidebarAd({ onNavigate }: { onNavigate?: () => void }) {
  return <aside className={styles.sidebarAd} aria-label="Sponsor Information">
    <Carousel label="Sponsor placements" slideSize="100cqw" interval={5000} autoplay className={styles.sponsorCarousel}>
      {sidebarSponsorSlots.map((creative, index) =>
        <div key={`sidebar-slot-${index}`}>
          {creative
            ? <SponsoredCard creative={creative} size="rail" />
            : <SponsorSlot onNavigate={onNavigate} />}
        </div>,
      )}
    </Carousel>
  </aside>
}
