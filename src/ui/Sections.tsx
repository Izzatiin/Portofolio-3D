import { useEffect, useState, type FormEvent } from 'react';
import { about, CV_URL, EMAILJS, profile, projects, socials, timeline } from '../data/content';
import { bus, reducedMotion } from '../shared';
import Icon from './Icon';

function Roles() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reducedMotion()) return;
    const t = setInterval(() => setI((n) => (n + 1) % profile.roles.length), 2400);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="role" key={i}>
      {profile.roles[i]}
    </span>
  );
}

export function Hero() {
  const [first, ...rest] = profile.name.split(' ');
  return (
    <section id="home" className="hero" aria-labelledby="hero-title">
      <div className="hero-text">
        <p className="kicker">{profile.greeting}</p>
        <h1 id="hero-title">
          <span>{first}</span>
          <span>{rest.slice(0, 1)}</span>
          <span>
            {rest.slice(1)}
            <i className="dot">.</i>
          </span>
        </h1>
        <p className="hero-sub">
          {profile.headline} <span aria-hidden="true">/</span> <Roles />
        </p>
        <p className="hero-quote">{profile.quote}</p>
        <div className="hero-actions">
          <button type="button" className="btn" onClick={() => bus.fire('hello')}>
            Say hi
          </button>
          {CV_URL && (
            <a className="btn btn-line" href={CV_URL} download>
              Download CV
            </a>
          )}
        </div>
        <ul className="socials" aria-label="Social links">
          {socials.map((s) => (
            <li key={s.id}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                <Icon name={s.id} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function About() {
  return (
    <section id="about" className="section about" aria-labelledby="about-title">
      <div className="about-body">
        <p className="kicker" data-reveal>01 / About</p>
        <h2 id="about-title" data-reveal>About Me</h2>
        <p className="lead" data-reveal>{about.text}</p>
        <div className="about-grid">
          <figure data-reveal>
            <img src="/img/me.webp" alt="Foto Mohammad Nawfal Arfa" width={600} height={650} loading="lazy" />
          </figure>
          <div>
            <h3 className="label" data-reveal>Skills &amp; Technologies</h3>
            <ul className="skills" data-reveal>
              {about.skills.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <pre className="spec" data-reveal>
{`const developer = {
  name: '${about.spec.name}',
  role: '${about.spec.role}',
  passion: '${about.spec.passion}'
};`}
            </pre>
          </div>
        </div>
        {timeline.some((t) => !t.placeholder) && (
          <ol className="timeline">
            {timeline.filter((t) => !t.placeholder).map((t) => (
              <li key={t.period + t.title} data-reveal>
                <span className="label">{t.period}</span>
                <strong>{t.title}</strong> <span>{t.place}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

export function Projects() {
  return (
    <section id="projects" className="section projects" aria-labelledby="projects-title">
      <div className="wide-left">
        <p className="kicker" data-reveal>02 / Work</p>
        <h2 id="projects-title" data-reveal>My Projects</h2>
        <ol className="project-list">
          {projects.map((p, i) => (
            <li key={p.title} className="project" data-reveal>
              <span className="num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <div className="project-main">
                <h3>{p.title}</h3>
                <p>{p.text}</p>
                <p className="tech">{p.tech.join(' / ')}</p>
                <p className="links">
                  {p.links.map((l) => (
                    <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer">
                      {l.label} <span aria-hidden="true">↗</span>
                    </a>
                  ))}
                </p>
              </div>
              <img src={p.image} alt={`Preview ${p.title}`} width={1000} height={600} loading="lazy" />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Contact() {
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [sending, setSending] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setSending(true);
    setStatus(null);
    try {
      const { default: emailjs } = await import('@emailjs/browser');
      await emailjs.sendForm(EMAILJS.serviceId, EMAILJS.templateId, form, { publicKey: EMAILJS.publicKey });
      setStatus({ ok: true, msg: 'Message sent successfully!' });
      form.reset();
    } catch (err) {
      const detail = err && typeof err === 'object' && 'text' in err ? String(err.text) : 'please try again';
      setStatus({ ok: false, msg: `Failed to send message: ${detail}` });
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="wide-left">
        <p className="kicker" data-reveal>03 / Contact</p>
        <h2 id="contact-title" data-reveal>Get In Touch</h2>
        <p className="lead" data-reveal>
          Let's collaborate! I am always open to discussing exciting projects and new opportunities.
        </p>
        <div className="contact-grid">
          <dl className="details" data-reveal>
            <dt>Email</dt>
            <dd><a href={`mailto:${profile.email}`}>{profile.email}</a></dd>
            <dt>Phone</dt>
            <dd><a href={`tel:${profile.phone.replace(/[^+\d]/g, '')}`}>{profile.phone}</a></dd>
            <dt>Location</dt>
            <dd>{profile.location}</dd>
            <dt>Elsewhere</dt>
            <dd>
              <ul className="socials">
                {socials.map((s) => (
                  <li key={s.id}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                      <Icon name={s.id} />
                    </a>
                  </li>
                ))}
              </ul>
            </dd>
          </dl>
          <form onSubmit={submit} data-reveal>
            <label>
              Your Name
              <input type="text" name="user_name" autoComplete="name" required />
            </label>
            <label>
              Your Email
              <input type="email" name="user_email" autoComplete="email" required />
            </label>
            <label>
              Your Message
              <textarea name="message" rows={4} required />
            </label>
            <button type="submit" className="btn" disabled={sending}>
              {sending ? 'Sending…' : 'Send Message'}
            </button>
            <p role="status" className="form-status" data-ok={status?.ok}>
              {status?.msg}
            </p>
          </form>
        </div>
      </div>
      <footer className="foot">© {new Date().getFullYear()} {profile.name}</footer>
    </section>
  );
}
