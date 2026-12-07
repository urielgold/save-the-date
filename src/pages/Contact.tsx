import { useRef } from 'react'
import { useReveal } from '../lib/reveal'
import { pages } from '../data/content'
import PageHero from '../components/PageHero'
import ContactBlock from '../components/ContactBlock'

export default function Contact() {
  const root = useRef<HTMLDivElement>(null)
  useReveal(root)
  return (
    <div ref={root}>
      <PageHero title={pages.contact} img="contact-header" />
      <ContactBlock />
    </div>
  )
}
