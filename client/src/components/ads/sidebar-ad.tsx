import { adInventory } from '@/lib/ads'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/arc/button/button'
import { ChevronRight, Plus } from '@/components/icons'
import { SponsoredCard } from './sponsored-card'
import styles from './ads.module.css'

/**
 * The column's ad: the last thing above the copyright, on the same width as
 * every row in the sidebar, so it reads as part of the column rather than as a
 * panel dropped into it.
 *
 * A slot holds one creative, so there is no dot rail under it: the rail is a
 * carousel control, and here it only took height away from the moodboards.
 */
export function SidebarAd({ onNavigate }: { onNavigate?: () => void }) {
  const navigate = useNavigate()
  const creative = adInventory.sidebar

  if (!creative) return null

  return <aside className={styles.sidebarAd} aria-label="Sponsor Information">
    {creative.imageUrl || creative.logoUrl || creative.href !== '/sponsor' ? <SponsoredCard creative={creative} size="rail" /> : <div className={styles.openSlot}>
      <div className={styles.openSlotHeader}>
        <span className={styles.openSlotMark} aria-hidden="true"><Plus size={16} /></span>
        <div>
          <p className={styles.openSlotTitle}>Your product here</p>
          <p className={styles.openSlotLabel}>Open slot</p>
        </div>
      </div>
      <p className={styles.openSlotDescription}>Put your product in front of people who design and build for the web.</p>
      <Button variant="secondary" className={styles.openSlotButton} onClick={() => {
        navigate('/sponsor')
        onNavigate?.()
      }}>Become a sponsor <ChevronRight size={14} aria-hidden="true" /></Button>
    </div>}
  </aside>
}
