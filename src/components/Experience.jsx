import useReveal from '../hooks/useReveal'

const ROLES = [
  {
    title: 'Web Developer & CRM Automation Specialist',
    period: 'Oct 2026 to present',
    company: 'Kurtis Online Holdings LLC · Remote',
    points: [
      'Build and maintain local lead-generation websites in GoHighLevel and Astro, with custom HTML, CSS and JavaScript components, forms and pre-launch QA.',
      'Rebuilt a 20-page lead-generation site in Astro and connected its contact form to GoHighLevel through Cloudflare and an inbound webhook, with leads tagged by website and niche.',
      'Designed a reusable GoHighLevel lead system: intake workflows, call recordings, standardized custom fields, sales pipelines and rental-status email routing.',
      'Write the templates, QA checklists and step-by-step guides the VA team uses to build and manage sites consistently.',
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
