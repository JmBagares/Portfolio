import useReveal from '../hooks/useReveal'

const ROLES = [
  {
    // The employer stays anonymous: no company, brand, domain or client names.
    title: 'Virtual Assistant: Operations and CRM Automation',
    period: 'Oct 2026 to present',
    company: 'US website-rental company · Remote',
    points: [
      'Built and maintained 30+ GoHighLevel workflows covering sales, onboarding, lead routing, call tracking, payments and spam protection, with an AI agent doing the hands-on setup under my direction.',
      'Launched 10 websites on Cloudflare Pages, each tested after launch, and moved a domain from GoHighLevel to Cloudflare with documented rollback steps.',
      'Set up Google Search Console and GA4 for 13 websites, with sitemaps submitted and both tools linked.',
      'Built cold-call lists for 6 cities (153 prospects) from Google Maps and listings data, cleaned and imported with owners and tags.',
      'Set up 6 sales agents: logins, permissions, tracked preview links and site-based auto-assignment.',
      'Switched checkout to live payments, then set up monthly, annual and lower-priced plans, e-sign agreements and failed-payment emails.',
      'Checked every site before launch and sent the builder a fix list, including an accessibility scan across 40 pages and 80 site-check failures traced to two placeholder items.',
      'Wrote shift handovers and daily EOD reports for a US owner and a Philippine team.',
    ],
  },
  {
    title: 'IT Intern',
    period: 'Jul to Aug 2025',
    company: 'Magnaval Services',
    points: [
      'Built and deployed two company websites using WordPress, cPanel and custom domain configuration.',
      'Supported client requests, prepared technical documentation, and handled hardware, networking, CCTV and biometric access installs.',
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

export default function Experience() {
  const ref = useReveal()

  return (
    <section id="experience" ref={ref} className="section section--split shell" aria-labelledby="experience-title">
      <div className="section-title">
        <p className="eyebrow mono">Credits</p>
        <h2 id="experience-title" className="display h2">Experience</h2>
      </div>

      <div className="section__body">
        {ROLES.map((role) => (
          <article key={role.title} className="role">
            <div className="role__header">
              <h3 className="display role__title">{role.title}</h3>
              <p className="role__period mono">{role.period}</p>
            </div>
            <p className="role__company">{role.company}</p>
            <ul className="bullets bullets--loose">
              {role.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </article>
        ))}

        <div className="education">
          {EDUCATION.map((item) => (
            <div key={item.title} className="education__item">
              <p className="stack mono">{item.label}</p>
              <h3 className="education__title">{item.title}</h3>
              <p className="education__detail">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
