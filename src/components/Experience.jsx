import useFigureCount from '../hooks/useFigureCount'
import useReveal from '../hooks/useReveal'

// Each point lists its own figures, in the order they appear in its text.
// Only those are marked as figures, so the 4 in "GA4" never is.
const ROLES = [
  {
    // The employer stays anonymous: no company, brand, domain or client names.
    title: 'Virtual Assistant: Operations and CRM Automation',
    period: 'Oct 2026 to present',
    company: 'US website-rental company · Remote',
    points: [
      {
        text: 'Built and maintained 30+ GoHighLevel workflows covering sales, onboarding, lead routing, call tracking, payments and spam protection, with an AI agent doing the hands-on setup under my direction.',
        figures: ['30+'],
      },
      {
        text: 'Launched 10 websites on Cloudflare Pages, each tested after launch, and moved a domain from GoHighLevel to Cloudflare with documented rollback steps.',
        figures: ['10'],
      },
      {
        text: 'Set up Google Search Console and GA4 for 13 websites, with sitemaps submitted and both tools linked.',
        figures: ['13'],
      },
      {
        text: 'Built cold-call lists for 6 cities (153 prospects) from Google Maps and listings data, cleaned and imported with owners and tags.',
        figures: ['6', '153'],
      },
      {
        text: 'Set up 6 sales agents: logins, permissions, tracked preview links and site-based auto-assignment.',
        figures: ['6'],
      },
      {
        text: 'Switched checkout to live payments, then set up monthly, annual and lower-priced plans, e-sign agreements and failed-payment emails.',
        figures: [],
      },
      {
        text: 'Checked every site before launch and sent the builder a fix list, including an accessibility scan across 40 pages and 80 site-check failures traced to two placeholder items.',
        figures: ['40', '80'],
      },
      {
        text: 'Wrote shift handovers and daily EOD reports for a US owner and a Philippine team.',
        figures: [],
      },
    ],
  },
  {
    title: 'IT Intern',
    period: 'Jul to Aug 2025',
    company: 'Magnaval Services',
    points: [
      {
        text: 'Built and deployed two company websites using WordPress, cPanel and custom domain configuration.',
        figures: [],
      },
      {
        text: 'Supported client requests, prepared technical documentation, and handled hardware, networking, CCTV and biometric access installs.',
        figures: [],
      },
    ],
  },
]

const EDUCATION = [
  {
    label: 'Education / 2022 to 2026',
    title: 'BS Computer Science',
    detail: 'Cavite State University, Bacoor Campus. Graduated September 17, 2026.',
  },
  {
    label: 'Senior high / 2020',
    title: 'ICT Strand',
    detail: 'University of Perpetual Help System DALTA, Las Piñas Campus.',
  },
]

// Splits a point into plain text and its figures, each figure in a span.fig.
// Every search starts where the last figure ended, so the words stay exactly
// as written and the result is the same on the server and in the browser.
function markFigures(text, figures) {
  const nodes = []
  let from = 0

  for (const figure of figures) {
    const at = text.indexOf(figure, from)

    if (at === -1) {
      continue
    }

    if (at > from) {
      nodes.push(text.slice(from, at))
    }

    nodes.push(<span key={at} className="fig">{figure}</span>)
    from = at + figure.length
  }

  if (from < text.length) {
    nodes.push(text.slice(from))
  }

  return nodes
}

export default function Experience() {
  const headerRef = useReveal()
  const rolesRef = useReveal()
  // The figures count up as they come on screen (full profile only).
  useFigureCount(rolesRef)

  return (
    <section id="experience" className="section shell" data-spy="experience" aria-labelledby="experience-title">
      <div ref={headerRef} className="work__header">
        <div className="section-title" data-cue="rise">
          <p className="eyebrow mono">Credits</p>
          <h2 id="experience-title" className="display h2 h2--large">Experience</h2>
        </div>
      </div>

      <div ref={rolesRef} className="roles">
        {ROLES.map((role, index) => (
          <article key={role.title} className="role" data-cue="rise" style={{ '--i': index }}>
            <h3 className="display role__title">{role.title}</h3>
            <div className="role__rail">
              <p className="role__period mono">{role.period}</p>
              <p className="role__company">{role.company}</p>
            </div>
            <ul className="bullets bullets--loose">
              {role.points.map((point) => (
                <li key={point.text}>{markFigures(point.text, point.figures)}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <div className="education">
        {EDUCATION.map((item) => (
          <div key={item.title} className="education__item">
            <p className="stack mono">{item.label}</p>
            <h3 className="education__title">{item.title}</h3>
            <p className="education__detail">{item.detail}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
