import useReveal from '../hooks/useReveal'

const TOOLKIT = [
  {
    label: 'Daily at work',
    items: ['Astro', 'GoHighLevel', 'HTML, CSS, JavaScript', 'Inbound webhooks', 'Cloudflare', 'Pre-launch QA'],
  },
  {
    label: 'From project work',
    items: [
      'React and Next.js',
      'TypeScript',
      'React Native and Expo',
      'Supabase and PostgreSQL',
      'Row Level Security',
      'Tailwind CSS',
      'Playwright testing',
      'Framer Motion',
    ],
  },
  {
    label: 'Also',
    items: ['WordPress and cPanel', 'Git and GitHub', 'Bootstrap, Axios, Vite', 'Photoshop', 'PC troubleshooting', 'Basic networking'],
  },
]

export default function AboutMe() {
  const ref = useReveal()

  return (
    <section id="about" ref={ref} className="section section--split shell" aria-labelledby="about-title">
      <div className="section-title">
        <p className="eyebrow mono">Liner notes</p>
        <h2 id="about-title" className="display h2">About</h2>
      </div>

      <div className="section__body about">
        <p className="about__lead">
          Computer Science graduate and frontend developer based in Las Piñas City, Metro Manila.
          I work remotely with Kurtis Online Holdings, building lead-generation websites and the
          systems that capture, organize and route their leads.
        </p>
        <p className="about__more">
          On the job I build and maintain local lead-generation sites, connect their forms to
          automated lead workflows, and write the templates, QA checklists and documentation that
          keep delivery consistent. My project work adds React, Next.js, TypeScript, React Native,
          Expo and Supabase, most recently on QWAIB, a warranty and asset tracker I am building
          for a client.
        </p>

        <div className="toolkit">
          {TOOLKIT.map((group) => (
            <div key={group.label} className="toolkit__group">
              <h3 className="eyebrow mono">{group.label}</h3>
              <ul>
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
