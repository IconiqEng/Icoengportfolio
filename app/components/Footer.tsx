import { navLinks, site } from "../lib/site";
import MotionToggle from "./MotionToggle";

export default function Footer() {
  return (
    <footer className="footer field-block on-brown">
      <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1.4fr)_auto_auto]">
        <p className="heading max-w-[20ch] !text-[clamp(1.6rem,2.8vw,2.8rem)]">
          We turn ambitious ideas into meaningful digital experiences.
        </p>
        <nav aria-label="Footer">
          <ul className="space-y-1.5 font-semibold">
            {[...navLinks, { label: "Contact", id: "contact" }].map((link) => (
              <li key={link.id}>
                <a className="text-link" href={`#${link.id}`}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-1.5 font-semibold">
          <p>
            <a className="text-link" href={`mailto:${site.email}`}>
              {site.email}
            </a>
          </p>
          {site.phones.map((phone) => (
            <p key={phone.href}>
              <a className="text-link" href={phone.href}>
                {phone.label}
              </a>
            </p>
          ))}
          <ul className="flex flex-wrap gap-x-5 gap-y-1.5 pt-4">
            {site.social.map((social) => (
              <li key={social.name}>
                <a className="text-link" href={social.href} target="_blank" rel="noopener noreferrer">
                  {social.name}
                  <span className="sr-only"> (new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="footer-sign" aria-hidden="true">
        {site.name}
      </p>
      <div className="muted mt-8 flex flex-wrap items-center justify-between gap-x-10 gap-y-3 text-[0.95rem]">
        <p>
          © {new Date().getFullYear()} {site.name}. All rights reserved.
        </p>
        <MotionToggle className="text-link font-semibold" />
      </div>
    </footer>
  );
}
