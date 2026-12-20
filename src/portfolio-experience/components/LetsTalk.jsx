import { useRef, useState } from "react";
import { CONTACT } from "../data/contact";
import useReveal from "./useReveal";

export default function LetsTalk() {
  const ref = useRef(null);
  const [copied, setCopied] = useState(false);
  useReveal(ref);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked (e.g. insecure context): fall back to opening the mail app.
      window.location.href = `mailto:${CONTACT.email}`;
    }
  };

  return (
    <section className="v2-section lets-talk" id="contact" ref={ref}>
      <div className="v2-section__inner lets-talk__inner">
        <p className="v2-section__label" data-reveal>Contact</p>
        <h2 className="v2-section__title lets-talk__title" data-reveal>Let&apos;s talk</h2>
        <p className="lets-talk__text" data-reveal>
          Open to software engineering roles and interesting projects. The fastest way to reach me is email.
        </p>

        <div className="lets-talk__email" data-reveal>
          <a className="lets-talk__address" href={`mailto:${CONTACT.email}`}>
            {CONTACT.email}
          </a>
          <button type="button" className="v2-button v2-button--primary" onClick={copyEmail}>
            {copied ? "Copied" : "Copy email"}
          </button>
          <span className="visually-hidden" role="status" aria-live="polite">
            {copied ? "Email address copied" : ""}
          </span>
        </div>

        <ul className="lets-talk__links" data-reveal>
          {CONTACT.linkedin && (
            <li>
              <a className="v2-button" href={CONTACT.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            </li>
          )}
          {CONTACT.github && (
            <li>
              <a className="v2-button" href={CONTACT.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
            </li>
          )}
        </ul>
      </div>
      <footer className="v2-footer">© {new Date().getFullYear()} Derrick Sanchez</footer>
    </section>
  );
}
