"use client";

import { useEffect, useMemo, useState, useTransition, type ChangeEvent, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { sendBrief } from "../actions/sendBrief";
import { answered, briefText, budgets, emptyBrief, maxLength, projectTypes, type BriefResult } from "../lib/brief";
import { site } from "../lib/site";
import { brand, getWorld, type Palette } from "../lib/worlds";
import { live, redraw, setSite } from "./engine/store";
import Surface from "./engine/Surface";
import { useSite } from "./engine/useSite";
import Lines from "./Lines";
import MarkSvg from "./MarkSvg";

const problems: Record<Exclude<BriefResult, "sent">, string> = {
  invalid: "Something in the form needs another look. Please check your email address, then try again.",
  busy: "You've sent a few briefs already. Please wait ten minutes, or reach us another way.",
  failed: "Your brief didn't go through. Nothing you typed is lost.",
};

/** On the olive field the logo needs the lighter colours. */
const markPalette: Palette = { ground: brand.olive, ink: brand.brown, paper: brand.ivory, a: brand.coral, b: brand.sage, c: brand.champagne };

export default function Contact() {
  const [fields, setFields] = useState(emptyBrief);
  const style = useSite("style");
  // The motion style is picked in the studio, not in this form.
  const brief = { ...fields, style: style ? getWorld(style).name : "" };
  const [trap, setTrap] = useState("");
  const [result, setResult] = useState<BriefResult | null>(null);
  const [sending, startSending] = useTransition();
  const [copied, setCopied] = useState(false);

  // The four required answers are the four pieces of the mark.
  const locked = useMemo(() => answered(fields), [fields]);
  const count = locked.filter(Boolean).length;

  useEffect(() => {
    live.locked = locked;
    redraw();
  }, [locked]);

  const change = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFields({ ...fields, [e.target.name]: e.target.value });
    setResult(null);
    setCopied(false);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (sending || result === "sent") return;
    setResult(null);
    startSending(async () => {
      // A dropped connection or a page left open across a deploy throws instead of answering.
      setResult(await sendBrief(brief, trap).catch((): BriefResult => "failed"));
    });
  };

  // The way round if sending fails: the visitor's own mail app.
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(`${fields.type}: enquiry from ${fields.company || fields.name}`)}&body=${encodeURIComponent(briefText(brief))}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(briefText(brief));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="contact" className="contact field-block on-olive">
      <h2 className="title">
        <Lines lines={["Have an idea?", <em key="b">Let&rsquo;s build something meaningful.</em>]} />
      </h2>
      <div className="contact-grid mt-10 lg:mt-16">
        <div className="contact-side">
          <p className="lede max-w-[30rem]">
            Tell us what you have in mind, even if it is only a rough sketch. We typically reply within 24 hours on business
            days.
          </p>
          <div className="contact-mark needs-stage my-6">
            <Surface scene="mark" palette={markPalette} within=".contact" zoom={0.86} />
          </div>
          <address className="not-italic">
            <a className="text-link font-display text-[clamp(1.4rem,1.95vw,1.95rem)] leading-tight" href={`mailto:${site.email}`}>
              {site.email}
            </a>
            <p className="mt-4 flex flex-wrap gap-x-7 gap-y-2 font-semibold">
              {site.phones.map((phone) => (
                <a key={phone.href} className="text-link" href={phone.href}>
                  {phone.label}
                </a>
              ))}
              {site.whatsapp && (
                <a className="text-link" href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
              )}
            </p>
          </address>
        </div>

        <div className="contact-panel on-ivory">
          <form onSubmit={submit} className="contact-form">
            <div className="field">
              <label htmlFor="name">Name</label>
              <input id="name" name="name" autoComplete="name" required minLength={2} maxLength={maxLength.name} value={fields.name} onChange={change} />
            </div>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" autoComplete="email" required maxLength={maxLength.email} value={fields.email} onChange={change} />
            </div>
            <div className="field">
              <label htmlFor="company">
                Business name <span className="font-normal">(optional)</span>
              </label>
              <input id="company" name="company" autoComplete="organization" maxLength={maxLength.company} value={fields.company} onChange={change} />
            </div>
            <div className="field">
              <label htmlFor="type">Project type</label>
              <select id="type" name="type" required value={fields.type} onChange={change}>
                <option value="" disabled>
                  Choose one
                </option>
                {projectTypes.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <fieldset className="field lg:col-span-2">
              <legend>
                Budget range <span className="font-normal">(optional)</span>
              </legend>
              <div className="flex flex-wrap gap-2.5">
                {budgets.map((b) => (
                  <label key={b} className="choice">
                    <input type="radio" name="budget" value={b} checked={fields.budget === b} onChange={change} />
                    <span>{b}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            {style && (
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1 lg:col-span-2">
                <span>
                  <strong className="font-bold">Motion style:</strong> {brief.style}
                </span>
                <button type="button" className="text-link font-semibold" onClick={() => setSite({ style: null })}>
                  Remove<span className="sr-only"> {brief.style} from the brief</span>
                </button>
              </p>
            )}
            <div className="field lg:col-span-2">
              <label htmlFor="details">Project description</label>
              <textarea
                id="details"
                name="details"
                required
                minLength={10}
                maxLength={maxLength.details}
                rows={5}
                placeholder="What should it do, who is it for, and when do you need it?"
                value={fields.details}
                onChange={change}
              />
            </div>

            <div className="flex flex-wrap items-center gap-x-7 gap-y-5 lg:col-span-2">
              <button type="submit" className="btn" aria-disabled={sending || result === "sent"}>
                {sending ? "Sending your brief" : result === "sent" ? "Brief sent" : "Email your brief"}
              </button>
              {result !== "sent" && (
                <span className="flex items-center gap-3 font-semibold">
                  <MarkSvg className="h-9 w-auto text-olive" locked={locked} />
                  {count === 4 ? "Ready to send" : `${count} of 4 needed answers`}
                </span>
              )}
            </div>

            {/* Hidden from people; bots that fill in every field give themselves away here. */}
            <div className="hidden" aria-hidden="true">
              <input name="extra" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
            </div>

            <div role="status" className="lg:col-span-2">
              <AnimatePresence>
                {result && (
                  <motion.div
                    key={result}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    {result === "sent" ? (
                      <>
                        <p className="font-semibold">Thank you, {fields.name.trim()}. Your brief is in our inbox.</p>
                        <p className="mt-2">We&apos;ll reply to {fields.email.trim()}.</p>
                      </>
                    ) : (
                      <>
                        <p className="font-semibold">{problems[result]}</p>
                        <p className="mt-2">
                          You can also{" "}
                          <a className="text-link font-semibold" href={mailto}>
                            send it from your email app
                          </a>
                          , or{" "}
                          <button type="button" className="text-link font-semibold" onClick={copy}>
                            {copied ? "paste the copied brief" : "copy the brief"}
                          </button>{" "}
                          into an email to {site.email}.
                        </p>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
