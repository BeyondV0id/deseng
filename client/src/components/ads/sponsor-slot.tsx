import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/arc/button/button'
import { ChevronRight, Plus } from '@/components/icons'
import styles from './ads.module.css'

export function SponsorSlot({ onNavigate }: { onNavigate?: () => void }) {
  const navigate = useNavigate()
  return <div className={styles.openSlot}>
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
  </div>
}
