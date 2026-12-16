import { SponsorPlacements } from '@/components/ads/sponsor-placements'
import { ArrowUpRight } from '@/components/icons'
import { featuredToolSlots, sidebarSponsorSlots, sponsorBooking } from '@/lib/ads'
import styles from './sponsor-section.module.css'

const sponsorFaqs = [
  { question: 'What is Reference?', answer: 'Reference is a small, hand-kept library of tools, references, and examples for making interfaces.' },
  { question: 'How are entries chosen?', answer: 'We review each link before adding it to the catalogue. Sponsored cards carry a Sponsored label and sit outside the editorial catalogue order.' },
  { question: 'What do I need to send?', answer: 'Send your product name, destination URL, a short description, a square logo, and a preview image. We review the copy and artwork before launch.' },
  { question: 'Can I change or remove a placement?', answer: 'Contact us to update your artwork, copy, or link, or to remove a placement. Check your receipt or campaign agreement for cancellation and refund terms.' },
]

export function SponsorSection() {
  const sidebarAvailable = sidebarSponsorSlots.filter(slot => slot === null).length
  const featuredAvailable = featuredToolSlots.filter(slot => slot === null).length
  const plans = [
    {
      id: 'silver', name: 'Silver', price: '$49', available: sidebarAvailable,
      placements: ['One card in the sidebar sponsor carousel'],
    },
    {
      id: 'gold', name: 'Gold', price: '$99', available: Math.min(sidebarAvailable, featuredAvailable),
      placements: ['One card in Featured Tools on All Resources', 'One card in the sidebar sponsor carousel'],
    },
  ]

  return <section id="sponsor" className={styles.sponsor} aria-labelledby="sponsor-title">
    <header className={styles.intro}>
      <h1 id="sponsor-title">Put your tool in the picture</h1>
      <p>Show your product to designers and developers browsing Reference.</p>
      <a className={`${styles.primaryLink} app-action-primary`} href="#sponsor-plans">View sponsorship plans</a>
    </header>

    <div className={styles.body}>
      <section aria-labelledby="sponsor-placements-title">
        <div className={styles.blockHead}>
          <h2 id="sponsor-placements-title">Two places to be found</h2>
          <p className={styles.blockNote}>Silver includes a sidebar card. Gold includes both placements.</p>
        </div>
        <SponsorPlacements />
      </section>

      <section id="sponsor-plans" className={styles.plansBlock} aria-labelledby="sponsor-plans-title">
        <div className={styles.blockHead}>
          <h2 id="sponsor-plans-title">Sponsorship plans</h2>
          <p className={styles.blockNote}>Each plan has a one-time fee. We confirm your campaign dates and payment details by enquiry.</p>
        </div>
        <div className={styles.plans}>
          {plans.map(({ id, name, price, available, placements }) => (
            <article key={id} className={styles.plan} aria-labelledby={`sponsor-plan-${id}`}>
              <h3 id={`sponsor-plan-${id}`} className={styles.planName}>{name}</h3>
              <p className={styles.price}>{price} <span>one-time</span></p>
              <ul className={styles.features}>
                {placements.map(placement => <li key={placement}>{placement}</li>)}
                <li>Sponsored label and a link to your product</li>
              </ul>
              <p className={styles.availability}>{available > 0 ? `${available} ${available === 1 ? 'spot' : 'spots'} available` : 'Ask about the next available spot'}</p>
              <a className={`${styles.book} app-action-secondary`} href={sponsorBooking.enquiryHref} target="_blank" rel="noreferrer">
                Enquire about {name}<ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="sponsor-faq-title">
        <div className={styles.blockHead}><h2 id="sponsor-faq-title">Questions</h2></div>
        <div className={styles.questions}>
          {sponsorFaqs.map(faq => <article className={styles.question} key={faq.question}>
            <h3>{faq.question}</h3>
            <p>{faq.answer}</p>
          </article>)}
        </div>
      </section>
    </div>
  </section>
}
