import { useEffect, useRef, useState } from 'react'
import { useForm, ValidationError } from '@formspree/react'
import useDecorativeMotion from '../hooks/useDecorativeMotion'
import useReveal from '../hooks/useReveal'
import { EMAIL, GITHUB_URL, LINKEDIN_URL, RESUME_FILENAME, RESUME_URL } from '../data/links'
import { trackEvent } from '../utils/analytics'

const FORMSPREE_FORM_ID = 'xqejrler'

// The letter swap (Motion), its timing and the burst are not part of the
// first download.
const loadCopyEffects = () => import('../vendor/watermelon/copyConfirm')

// The Copy label as CopyConfirmLabel draws it at rest. It stands in until the
// letter swap has loaded, which only happens on the full profile with
// reduced motion off; everywhere else the words swap as they are.
function StillCopyLabel({ text }) {
  return (
    <span className="copy-confirm">
      <span className="visually-hidden">{text}</span>
      <span className="copy-confirm__letters" aria-hidden="true">
        {text.split('').map((char, index) => (
          <span key={char + index} className="copy-confirm__letter">{char}</span>
        ))}
      </span>
    </span>
  )
}

export default function Contact() {
  const ref = useReveal()
  const [state, handleSubmit] = useForm(FORMSPREE_FORM_ID)
  const [copied, setCopied] = useState(false)
  const [letterTiming, setLetterTiming] = useState(null)
  const decorative = useDecorativeMotion()
  const [copyEffects, setCopyEffects] = useState(null)
  const emailRef = useRef(null)
  const doneRef = useRef(null)
  const copiedTimer = useRef(null)

  useEffect(() => {
    if (!decorative || copyEffects) {
      return undefined
    }

    let current = true
    loadCopyEffects().then((effects) => {
      if (current) {
        setCopyEffects(effects)
      }
    }).catch(() => {
      // Not loaded (offline, or a redeploy): the plain label stays.
    })

    return () => {
      current = false
    }
  }, [decorative, copyEffects])

  const CopyLabel = copyEffects?.CopyConfirmLabel

  useEffect(() => {
    if (state.succeeded) {
      trackEvent('contact_submit', { form: 'formspree' })
      // The form has just unmounted with focus inside it.
      doneRef.current?.focus()
    }
  }, [state.succeeded])

  useEffect(() => () => clearTimeout(copiedTimer.current), [])

  const copyEmail = async (event) => {
    const button = event.currentTarget
    // A key press has no pointer position: the burst starts from the centre.
    const pressX = event.detail === 0 ? null : event.clientX - button.getBoundingClientRect().left
    // The letters move in the record's own time and easing; on the lite
    // profile and under reduced motion the words swap at once.
    const animate = Boolean(copyEffects) && decorative
    setLetterTiming(animate ? copyEffects.readLetterTiming(button) : null)
    trackEvent('email_copy')

    try {
      await navigator.clipboard.writeText(EMAIL)
    } catch {
      // No clipboard, or not allowed to use it: select the address instead,
      // ready to copy by hand.
      window.getSelection().selectAllChildren(emailRef.current)
      return
    }

    setCopied(true)
    clearTimeout(copiedTimer.current)
    copiedTimer.current = setTimeout(() => setCopied(false), 2000)

    if (animate) {
      copyEffects.burst(button, { originX: pressX, className: 'contact__burst' })
    }
  }

  return (
    <section id="contact" data-spy="contact" ref={ref} className="section contact shell" aria-labelledby="contact-title">
      <div className="contact__copy" data-cue="rise">
        <p className="eyebrow mono">Get in touch</p>
        <h2 id="contact-title" className="display contact__title">Let&rsquo;s work together.</h2>
        <p className="contact__lede">
          I&rsquo;m currently employed and available for part-time web development, CRM automation
          and freelance projects.
        </p>
        <div className="contact__mail">
          <a ref={emailRef} href={`mailto:${EMAIL}`} className="contact__email display">{EMAIL}</a>
          <button type="button" className="btn btn--outline btn--small contact__copy-button" onClick={copyEmail}>
            {CopyLabel ? (
              <CopyLabel copied={copied} copyText="Copy" copiedText="Copied" timing={letterTiming} />
            ) : (
              <StillCopyLabel text={copied ? 'Copied' : 'Copy'} />
            )}
          </button>
          <span role="status" className="visually-hidden">{copied ? 'Copied' : ''}</span>
        </div>
        <div className="link-row">
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
          <a
            href={RESUME_URL}
            download={RESUME_FILENAME}
            onClick={() => trackEvent('cv_download', { location: 'contact' })}
          >
            Resume (PDF)
          </a>
        </div>
      </div>

      {state.succeeded ? (
        <div ref={doneRef} tabIndex={-1} className="contact__card contact__card--done" role="status" data-cue="rise">
          <p className="eyebrow mono">Message sent</p>
          <h3 className="display contact__done-title">Thanks for reaching out!</h3>
          <p>Your message is in my inbox. I&rsquo;ll get back to you as soon as I can.</p>
        </div>
      ) : (
        <form className="contact__card" data-cue="rise" onSubmit={handleSubmit}>
          {/* Honeypot: hidden from people, filled in by bots. */}
          <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" className="visually-hidden" />
          <input type="hidden" name="_subject" value="New message from jmbagares.com" />

          <div className="contact__pair">
            <div className="field">
              <label htmlFor="contact-name">Name</label>
              <input id="contact-name" type="text" name="name" required autoComplete="name" placeholder="Your name" />
              <ValidationError prefix="Name" field="name" errors={state.errors} className="field__error" />
            </div>
            <div className="field">
              <label htmlFor="contact-email">Email</label>
              <input id="contact-email" type="email" name="email" required autoComplete="email" placeholder="you@company.com" />
              <ValidationError prefix="Email" field="email" errors={state.errors} className="field__error" />
            </div>
          </div>

          <div className="field">
            <label htmlFor="contact-message">Message</label>
            <textarea id="contact-message" name="message" required rows={5} placeholder="Tell me about the project" />
            <ValidationError prefix="Message" field="message" errors={state.errors} className="field__error" />
          </div>

          <ValidationError errors={state.errors} className="field__error" />

          <button type="submit" className="btn btn--primary btn--large" disabled={state.submitting}>
            {state.submitting ? 'Sending…' : 'Send message'}
          </button>
        </form>
      )}
    </section>
  )
}
