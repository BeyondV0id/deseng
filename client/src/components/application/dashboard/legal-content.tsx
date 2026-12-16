import { useNavigate } from 'react-router-dom'
import { LibraryFooter } from './library-footer'
import { ResourceSectionHeader } from './resource-section-header'
import { legalDocuments, type LegalDocument } from '@/lib/legal-documents'
import styles from './legal-content.module.css'

export { legalDocuments }

const updated = 'November 2, 2026'

export function LegalContent({ page }: { page: LegalDocument }) {
  const navigate = useNavigate()

  return <section className={styles.page}>
    <ResourceSectionHeader
      heading={page.title}
      subheading={page.summary}
      meta={`Last updated ${updated}`}
      back={{ label: 'Info', onClick: () => navigate('/info') }}
    />
    <article className={styles.document}>
      {page.sections.map(section => {
        const sectionId = `legal-section-${section.heading.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
        return <section key={section.heading} aria-labelledby={sectionId}>
          <h2 id={sectionId}>{section.heading}</h2>
          {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        </section>
      })}
      {page === legalDocuments.Licence && <section aria-labelledby="icon-credits">
        <h2 id="icon-credits">Icon credits</h2>
        <p><a href="https://www.figma.com/community/file/1166831539721848736">Solar icons by 480 Design</a> are licensed under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p>
      </section>}
    </article>
    <LibraryFooter />
  </section>
}
