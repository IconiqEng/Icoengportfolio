"use client";

import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { services } from "../lib/content";
import { site } from "../lib/site";
import Edge from "./Edge";
import { live, redraw } from "./engine/store";
import Surface from "./engine/Surface";
import Letters, { Split } from "./Letters";
import MarkSvg from "./MarkSvg";

const projectTypes = [...services.map((s) => s.title), "Something else"];
const budgets = ["Under ₹50,000", "₹50,000 to ₹2 lakh", "₹2 lakh to ₹5 lakh", "Above ₹5 lakh", "Not sure yet"];

const empty = { name: "", email: "", company: "", type: "", budget: "", details: "" };
type Fields = typeof empty;

function toBrief(f: Fields) {
  const facts = [
    ["Name", f.name],
    ["Email", f.email],
    ["Company", f.company],
    ["Project type", f.type],
    ["Budget", f.budget],
  ]
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`);
  return [...facts, "", f.details].join("\n");
}

export default function Contact() {
  const [fields, setFields] = useState<Fields>(empty);
  const [drafted, setDrafted] = useState(false);
  const [copied, setCopied] = useState(false);

  // The four required answers are the four pieces of the mark.
  const { name, email, type, details } = fields;
  const locked = useMemo<[boolean, boolean, boolean, boolean]>(
    () => [name.trim().length > 1, /^\S+@\S+\.\S+$/.test(email), type !== "", details.trim().length > 9],
    [name, email, type, details],
  );
  const count = locked.filter(Boolean).length;

  useEffect(() => {
    live.locked = locked;
    redraw();
  }, [locked]);

  const change = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFields({ ...fields, [e.target.name]: e.target.value });
    setDrafted(false);
    setCopied(false);
  };

  // The site has no mail backend, so the enquiry goes out through the visitor's own mail app.
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const subject = `${fields.type}: enquiry from ${fields.company || fields.name}`;
    const mail = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(toBrief(fields))}`;
    window.open(mail, "_self");
    setDrafted(true);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(toBrief(fields));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="contact" className="contact on-paper fill gutter">
      <Edge shape="tide" />
      <div className="contact-grid">
        <div>
          <h2 className="title">
            <Letters label="Start your project" weights={[600, 800]}>
              <Split text="Start your" />{" "}
              <span className="soft">
                <Split text="project" offset={9} />
              </span>
            </Letters>
          </h2>
          <p className="lede mt-6 max-w-[34ch]">
            Tell us what you want to build. Every answer puts a piece of our mark in place.
          </p>
          <div className="window contact-mark needs-stage mt-9 [--ground:color-mix(in_srgb,var(--b)_45%,var(--paper))]">
            <Surface scene="mark" />
          </div>
          <address className="mt-9 not-italic">
            <a className="text-link font-display text-[clamp(1.3rem,2vw,1.9rem)] font-semibold tracking-[-0.04em]" href={`mailto:${site.email}`}>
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
            <p className="mt-4">We typically reply within 24 hours on business days.</p>
          </address>
        </div>

        <div className="contact-panel on-ground fill">
          <form onSubmit={submit} className="contact-form">
            <div className="field">
              <label htmlFor="name">Name</label>
              <input id="name" name="name" autoComplete="name" required minLength={2} value={fields.name} onChange={change} />
            </div>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" autoComplete="email" required value={fields.email} onChange={change} />
            </div>
            <div className="field">
              <label htmlFor="company">
                Company <span className="font-normal">(optional)</span>
              </label>
              <input id="company" name="company" autoComplete="organization" value={fields.company} onChange={change} />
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
            <div className="field lg:col-span-2">
              <label htmlFor="details">Project description</label>
              <textarea
                id="details"
                name="details"
                required
                minLength={10}
                rows={5}
                placeholder="What should it do, who is it for, and when do you need it?"
                value={fields.details}
                onChange={change}
              />
            </div>

            <div className="flex flex-wrap items-center gap-x-7 gap-y-5 lg:col-span-2">
              <button type="submit" className="btn btn-primary">
                Email your brief
              </button>
              <span className="flex items-center gap-3 font-semibold">
                <MarkSvg className="h-10 w-auto" locked={locked} />
                {count === 4 ? "All four pieces in place" : `${count} of 4 pieces in place`}
              </span>
            </div>

            <div role="status" className="lg:col-span-2">
              <AnimatePresence>
                {drafted && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="font-semibold">Your brief is ready in your email app. Press send there to reach us.</p>
                    <p className="mt-2">
                      Nothing opened?{" "}
                      <button type="button" className="text-link font-semibold" onClick={copy}>
                        {copied ? "Copied." : "Copy the brief"}
                      </button>{" "}
                      {copied ? "Now paste it into an email" : "and send it"} to {site.email}.
                    </p>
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
