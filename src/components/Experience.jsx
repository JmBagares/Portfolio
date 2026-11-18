import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import StreetArtLayer from './StreetArtLayer'

const experience = [
  {
    id: 1,
    role: 'Web Developer & CRM Automation Specialist',
    org: 'Kurtis Online Holdings LLC · Remote',
    period: 'October 2026 – Present',
    current: true,
    color: '#56B6C6',
    points: [
      'Build and maintain local lead-generation websites in GoHighLevel and Astro, including custom HTML, CSS, and JavaScript components, responsive layouts, forms, and pre-launch QA.',
      'Rebuilt a 20-page lead-generation website in Astro and connected its contact form to GoHighLevel through Cloudflare and an inbound webhook, with leads tagged by website and niche.',
      'Designed a reusable GoHighLevel lead system with lead and call intake workflows, call recordings, standardized custom fields, Customer Leads and Tenant Sales pipelines, and rental-status-based email routing.',
      'Set up a website lease agreement in GoHighLevel Documents & Contracts with editable tenant fields and e-signature.',
      'Create reusable templates, AI content prompts, QA checklists, and step-by-step guides so the VA team can build and manage sites consistently.',
    ],
  },
  {
    id: 2,
    role: 'IT Intern',
    org: 'Magnaval Services',
    period: 'July 2025 – August 2025',
    current: false,
    color: '#56B6C6',
    points: [
      'Built and deployed two company websites for Magnaval Services and Warduz Petshop using WordPress, cPanel, and custom domain configuration.',
      'Improved responsive page layouts and organized service and product content for clear browsing across screen sizes.',
      'Supported client requests and prepared technical documentation.',
      'Performed hardware and software troubleshooting and assisted with networking, CCTV, and biometric access installations.',
    ],
    links: [
      { label: 'Website Case Study', href: '/case-study-company-websites.html', external: false },
      { label: 'Magnaval Services', href: 'https://magnavalservices.com', external: true },
      { label: 'Warduz Petshop', href: 'https://warduzpetshop.com', external: true },
    ],
  },
]

export default function Experience() {
  const sectionRef = useRef(null)
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' })

  return (
    <section id="experience" className="py-24 md:py-36 relative overflow-hidden" ref={sectionRef}>
      <StreetArtLayer sectionId="experience" />
      <div className="section-container max-w-5xl mx-auto px-6 relative z-10">
        {/* Section header */}
        <motion.div
          className="mb-16 text-center"
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="text-teal text-sm font-semibold uppercase tracking-[0.3em] block mb-4">
            Where I&apos;ve Worked
          </span>
          <h2 className="education-section__title text-4xl md:text-6xl transition-colors duration-700" style={{ fontFamily: 'var(--t-heading-font)', color: 'var(--t-text)' }}>
            Experience
          </h2>
        </motion.div>

        {/* Timeline */}
        <div className="relative max-w-2xl mx-auto">
          {/* Vertical line */}
          <div className="absolute left-6 md:left-8 top-0 bottom-0 w-px bg-deep/10" />

          <div className="space-y-12">
            {experience.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -30 }}
                animate={isInView ? { opacity: 1, x: 0 } : {}}
                transition={{ duration: 0.7, delay: 0.2 + index * 0.15, ease: [0.22, 1, 0.36, 1] }}
                className="timeline-item relative pl-16 md:pl-20"
              >
                {/* Timeline dot */}
                <div className="absolute left-4 md:left-6 top-1 flex items-center justify-center">
                  <div className="w-4 h-4 rounded-full border-2 relative"
                    style={{
                      borderColor: item.color,
                      backgroundColor: item.current ? item.color : 'transparent',
                    }}>
                    {item.current && (
                      <div className="absolute inset-0 rounded-full animate-ping opacity-30"
                        style={{ backgroundColor: item.color }} />
                    )}
                  </div>
                </div>

                {/* Card */}
                <div className="timeline-card glass-card p-6 rounded-[24px] transition-all duration-300">
                  {/* Period badge */}
                  <span className="inline-block text-xs font-semibold uppercase tracking-[0.15em] px-3 py-1 rounded-full mb-3"
                    style={{
                      backgroundColor: `${item.color}15`,
                      color: item.color,
                      border: `1px solid ${item.color}25`,
                    }}>
                    {item.period}
                  </span>

                  <h3 className="text-lg md:text-xl font-semibold leading-snug mb-1 transition-colors duration-700" style={{ color: 'var(--t-text)' }}>
                    {item.role}
                  </h3>
                  <p className="text-sm md:text-base font-light mb-4 transition-colors duration-700" style={{ color: 'var(--t-text-muted)' }}>
                    {item.org}
                  </p>

                  <ul className="space-y-2">
                    {item.points.map((point) => (
                      <li key={point} className="relative pl-5 text-sm font-light leading-relaxed transition-colors duration-700" style={{ color: 'var(--t-text-muted)' }}>
                        <span className="absolute left-0 top-2 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: item.color }} />
                        {point}
                      </li>
                    ))}
                  </ul>
                  {item.links?.length ? (
                    <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3" aria-label={`${item.role} links`}>
                      {item.links.map((link) => (
                        <a key={link.href} href={link.href} className="theme-link-muted text-sm font-medium underline underline-offset-4"
                          target={link.external ? '_blank' : undefined}
                          rel={link.external ? 'noopener noreferrer' : undefined}>
                          {link.label}
                        </a>
                      ))}
                    </div>
                  ) : null}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
