import { LibraryFooter } from './library-footer'
import { SponsorSection } from './sponsor-section'

export const sponsorDescription = 'Sponsor Reference with a one-time booking for the sidebar or both the sidebar and Featured Tools.'

export function SponsorContent() {
  return <>
    <SponsorSection />
    <LibraryFooter />
  </>
}
