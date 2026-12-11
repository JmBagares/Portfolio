import useReveal from '../hooks/useReveal'

const TOOLKIT = [
  {
    label: 'In my current role',
    items: [
      'GoHighLevel workflows and pipelines',
      'Cloudflare DNS, Pages and Registrar',
      'Google Search Console and GA4',
      'Call tracking, SMS and A2P 10DLC',
      'Stripe payments through GoHighLevel',
      'SPF, DKIM and DMARC',
      'Local SEO and business listings',
    ],
  },
  {
    label: 'Around the work',
    items: [
      'Pre-launch and accessibility QA',
      'End-to-end workflow testing',
      'Prospect data cleaning',
      'Astro template with Pages CMS',
      'Handovers and EOD reports',
      'AI agents (Claude)',
    ],
  },
  {
    label: 'From project work',
    items: [
      'React and Next.js',
      'TypeScript',
      'React Native and Expo',
      'Supabase and PostgreSQL',
      'Row Level Security',
      'HTML, CSS, JavaScript',
      'Tailwind CSS',
      'Playwright testing',
    ],
  },
  {
    label: 'Also',
    items: [
      'WordPress and cPanel',
      'Git and GitHub',
      'Bootstrap, Axios, Vite',
      'Framer Motion',
      'Photoshop',
      'PC troubleshooting and basic networking',
    ],
  },
]

const PRINCIPLES = [
  {
    title: 'Change only what the task asks.',
    text: 'Anything that can’t be undone, costs money or sends a message waits for a clear OK.',
  },
  {
    title: 'Test before and after.',
    text: 'I use test contacts and test leads, publish briefly to test, and reload to confirm a change was saved.',
  },
  {
    title: 'Every launch has a rollback.',
    text: 'The old settings are written down before anything changes.',
  },
  {
    title: 'Secrets stay secret.',
    text: 'Passwords, keys and webhook links never go in chat, docs or code. People sign in and accept terms themselves.',
  },
  {
    title: 'Document as I go.',
    text: 'Handovers, project notes and EODs, so anyone can pick up the work.',
  },
  {
    title: 'Use AI as a teammate, not an autopilot.',
    text: 'It does the clicking and drafting, and I check the results and own the decisions.',
  },
]

export default function AboutMe() {
  const headerRef = useReveal()
  const toolkitRef = useReveal()
  const principlesRef = useReveal()

  return (
    <section id="about" className="section shell" data-spy="about" aria-labelledby="about-title">
      <div ref={headerRef} className="work__header">
        <div className="section-title" data-cue="rise">
          <p className="eyebrow mono">Liner notes</p>
          <h2 id="about-title" className="display h2 h2--large">About</h2>
        </div>
      </div>

      <div className="about">
        <p className="about__lead">
          Computer Science graduate and frontend developer based in Las Piñas City, Metro Manila.
          I work remotely as a Virtual Assistant for a US website-rental company, setting up and
          running the systems behind its local service websites.
        </p>
        <p className="about__more">
          That covers GoHighLevel pipelines and workflows, call tracking and SMS, payments and
          agreements, website launches on Cloudflare, pre-launch QA, and Google Search Console and Analytics. I
          work with AI agents to move faster, and I keep every change tested, documented and
          reversible. My own project work is in React, Next.js, TypeScript, React Native, Expo and
          Supabase, most recently on QWAIB, a warranty and asset tracker I am building for a
          client.
        </p>

        <div ref={toolkitRef} className="toolkit">
          {TOOLKIT.map((group, index) => (
            <div key={group.label} className="toolkit__group" data-cue="rise" style={{ '--i': index }}>
              <h3 className="eyebrow mono">{group.label}</h3>
              <ul>
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div ref={principlesRef} className="principles">
          <h3 className="eyebrow mono">How I work</h3>
          <ul className="principles__list">
            {PRINCIPLES.map((principle, index) => (
              <li key={principle.title} data-cue="rise" style={{ '--i': index }}>
                <strong>{principle.title}</strong>
                <span>{principle.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
