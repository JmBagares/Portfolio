import { useId, useState } from 'react'
import useReveal from '../hooks/useReveal'
import { trackEvent } from '../utils/analytics'

/**
 * Work done as a Virtual Assistant for a US website-rental company.
 *
 * The employer and its clients are anonymous on purpose: no company, brand,
 * domain, staff or customer names, and no account ids, prices or links.
 * Every count here comes from the work logs, so keep them exact.
 */
const FEATURED = [
  {
    id: 'sales-system',
    number: '01',
    kind: 'CRM automation / AI-assisted',
    title: 'Prospect-to-tenant sales system',
    summary:
      'A GoHighLevel pipeline that tracks a prospect from the first cold call to a paid sign-up, with the stage moves automated.',
    points: [
      'The card moves when the agent logs a call result, and again when the prospect opens the preview link',
      'Sign-ups are matched to the right prospect by the contact ID in the preview link',
    ],
    stack: 'GoHighLevel workflows, pipelines and webhooks',
    flow: {
      caption: 'Sales pipeline',
      tone: 'a',
      steps: [
        { label: 'Prospect', note: 'Imported from a cleaned, de-duplicated cold-call list.' },
        { label: 'Attempts', note: 'After each unanswered call the agent picks a result and the card moves on.' },
        { label: 'Interested', note: 'Set automatically when the prospect opens the preview link.' },
        { label: 'Pending Onboarding', note: 'The sign-up is matched to the prospect by the contact ID in the preview link.' },
        { label: 'Rented', note: 'The end of the pipeline: the business rents the site.' },
      ],
    },
  },
  {
    id: 'onboarding',
    number: '02',
    kind: 'Workflow automation / AI-assisted',
    title: 'Automated customer onboarding',
    summary:
      'After a business pays, a 6-stage pipeline takes the site from their details to live, with a 48-hour target.',
    points: [
      'A welcome email and text with a pre-filled onboarding form, then reminders and 48-hour alerts',
      'Tested end to end, which caught and fixed a bug in the webhook data path',
    ],
    stack: 'GoHighLevel · 12+ workflows · Forms',
    flow: {
      caption: 'Onboarding pipeline',
      tone: 'c',
      steps: [
        { label: 'Pending Onboarding', note: 'A welcome email and text go out with a pre-filled onboarding form.' },
        { label: 'Details Received', note: 'The form is in, with services, opening days, logo and photos.' },
        { label: 'Building', note: 'The site is updated with the business’s details.' },
        { label: 'Tenant Review', note: 'The customer gets an “Approve my website” link.' },
        { label: 'Final QA', note: 'A Final QA checklist task before go-live.' },
        { label: 'Live', note: 'A go-live email and text go out.' },
      ],
    },
  },
  {
    id: 'launches',
    number: '03',
    kind: 'Cloudflare / Web launch',
    title: 'Ten website launches and a domain migration',
    summary:
      'Launched 10 local service websites on Cloudflare Pages, and moved one domain to Cloudflare.',
    points: [
      'Custom domains with SSL, and www redirects that keep the page path and query string',
      'Registration checks before setup caught 2 domains not yet bought and 1 owned by another company',
      'All 11 DNS records copied before the domain move, and every launch tested',
    ],
    stack: 'Cloudflare Pages · DNS · Redirect Rules · Email Routing',
    caseStudy: { label: 'Read the case study →', href: '/case-study-local-seo-websites.html' },
    flow: {
      caption: 'Launch steps',
      tone: 'a',
      steps: [
        { label: 'Check the domain record', note: 'A registration lookup before any setup.' },
        { label: 'Connect the domain', note: 'Custom domain with SSL on Cloudflare Pages.' },
        { label: 'Set the redirects', note: 'www to the main domain with a 301 that keeps the path and query string.' },
        { label: 'Test the live site', note: 'In a private window: the domain loads, SSL works, redirects land on the right page and tracking parameters are kept.' },
      ],
    },
  },
]

const TRACKS = [
  {
    id: 'pre-launch-qa',
    title: 'Pre-launch QA',
    summary: 'An accessibility scan across 40 pages, and 80 site-check failures traced to two placeholder items',
    meta: 'QA · Accessibility · Compliance',
  },
  {
    id: 'call-tracking',
    title: 'Call tracking and missed-call text-back',
    summary: 'Call intake per website number, with one text-back per missed caller per day',
    meta: 'Telephony · SMS · A2P 10DLC',
  },
  {
    id: 'prospect-lists',
    title: 'Prospect lists for cold calling',
    summary: '153 prospects across 6 Southern California cities, cleaned and de-duplicated',
    meta: 'Lead generation · Data cleaning',
  },
  {
    id: 'search-analytics',
    title: 'Search Console and GA4 for 13 websites',
    summary: 'Domain properties verified by DNS, sitemaps submitted and each GA4 property linked',
    meta: 'SEO · Analytics',
  },
  {
    id: 'local-listings',
    title: 'Local business listings',
    summary: 'A Yelp business page, with an hours mismatch and a shared address flagged to the owner',
    meta: 'Local SEO · Yelp',
  },
  {
    id: 'email-deliverability',
    title: 'Email deliverability and a domain rebrand',
    summary: 'A sending domain with SPF, DKIM and DMARC, and a rebrand behind a 301 redirect',
    meta: 'Email · DNS · Compliance',
  },
  {
    id: 'spam-protection',
    title: 'Spam protection for website leads',
    summary: 'A spam check in lead intake, plus a one-tag block for repeat spammers',
    meta: 'CRM hygiene · Automation',
  },
  {
    id: 'pricing-agreements',
    title: 'Pricing, agreements and failed payments',
    summary: 'Three plans, sign-then-pay agreements and a failed-payment email sequence',
    meta: 'Payments · Stripe via GoHighLevel',
  },
  {
    id: 'seo-training',
    title: 'Local SEO training notes',
    summary: 'Structured notes on a 49-lesson training, with a location research method for choosing new cities',
    meta: 'Local SEO · Research',
  },
  {
    id: 'research',
    title: 'Research and proposals for the owner',
    summary: 'Contractor rules for remote agents, a lower-priced plan proposal and CRM structure research',
    meta: 'Research · AI-assisted',
  },
]

function trackNumber(position) {
  return String(position).padStart(2, '0')
}

/**
 * A pipeline diagram the visitor can step through. Hovering, focusing or
 * tapping a stage marks progress up to it and shows that stage's note.
 * Every note stays in the page, so nothing depends on the interaction.
 */
function Flow({ flow }) {
  const [active, setActive] = useState(0)
  const noteId = useId()

  return (
    <div className={`feature__media feature__media--flow feature__media--flow-${flow.tone}`}>
      <p className="flow__caption mono">
        <span>{flow.caption}</span>
        <span aria-hidden="true">{`Stage ${active + 1} of ${flow.steps.length}`}</span>
      </p>
      <ol className="flow__steps">
        {flow.steps.map((step, index) => {
          const state = index === active ? 'is-active' : index < active ? 'is-done' : ''

          return (
            <li key={step.label} className={`flow__step ${state}`}>
              <button
                type="button"
                className="flow__button display"
                aria-current={index === active ? 'step' : undefined}
                aria-describedby={`${noteId}-${index}`}
                onClick={() => setActive(index)}
                onFocus={() => setActive(index)}
                onPointerEnter={(event) => {
                  if (event.pointerType === 'mouse') {
                    setActive(index)
                  }
                }}
              >
                {step.label}
              </button>
            </li>
          )
        })}
      </ol>
      <div className="flow__notes">
        {flow.steps.map((step, index) => (
          <p
            key={step.label}
            id={`${noteId}-${index}`}
            className={`flow__note ${index === active ? 'is-active' : ''}`}
          >
            {step.note}
          </p>
        ))}
      </div>
    </div>
  )
}

function FeaturedOperation({ project }) {
  const ref = useReveal()

  return (
    <article ref={ref} className="feature">
      <Flow flow={project.flow} />
      <div className="feature__body">
        <p className="eyebrow mono">{`${project.number} / ${project.kind}`}</p>
        <h3 className="feature__title feature__title--long display">{project.title}</h3>
        <p className="feature__summary">{project.summary}</p>
        <ul className="bullets">
          {project.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <p className="stack mono">{project.stack}</p>
        {project.caseStudy ? (
          <div className="feature__links">
            <a
              href={project.caseStudy.href}
              className="btn btn--primary"
              onClick={() => trackEvent('project_link_click', { project: project.id, link: project.caseStudy.label })}
            >
              {project.caseStudy.label}
            </a>
          </div>
        ) : null}
      </div>
    </article>
  )
}

export default function Operations() {
  const tracklistRef = useReveal()

  return (
    <section id="operations" className="section shell" aria-labelledby="operations-title">
      <div className="work__header">
        <div className="section-title">
          <p className="eyebrow mono">Session work</p>
          <h2 id="operations-title" className="display h2 h2--large">Operations and automation</h2>
        </div>
        <p className="work__intro">
          What I set up and run for a US website-rental company. The employer and its clients
          stay anonymous.
        </p>
      </div>

      {FEATURED.map((project) => (
        <FeaturedOperation key={project.id} project={project} />
      ))}

      <div ref={tracklistRef} className="tracklist">
        <div className="tracklist__header">
          <h3 className="display tracklist__title">Also in the session</h3>
          <p className="stack mono">
            {`Tracks ${trackNumber(FEATURED.length + 1)} to ${trackNumber(FEATURED.length + TRACKS.length)}`}
          </p>
        </div>
        <ol className="tracklist__rows">
          {TRACKS.map((track, index) => (
            <li key={track.id} className="track track--plain">
              <span className="track__number mono">{trackNumber(FEATURED.length + index + 1)}</span>
              <span className="track__title display">{track.title}</span>
              <span className="track__summary">{track.summary}</span>
              <span className="track__meta mono">{track.meta}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
