"use server";

import { headers } from "next/headers";
import nodemailer from "nodemailer";
import { answered, briefFacts, briefText, budgets, emptyBrief, maxLength, projectTypes, styles, type Brief, type BriefResult } from "../lib/brief";
import { site } from "../lib/site";

const SENDER = "Iconiq Projects";

/** A few briefs per visitor, so nobody can flood the inbox. Kept per server instance. */
const LIMIT = 5;
const WINDOW_MS = 10 * 60 * 1000;
const recent = new Map<string, number[]>();

function tooMany(visitor: string) {
  const since = Date.now() - WINDOW_MS;
  for (const [key, times] of recent) if (times[times.length - 1] < since) recent.delete(key);
  const times = (recent.get(visitor) ?? []).filter((t) => t >= since);
  if (times.length >= LIMIT) return true;
  recent.set(visitor, [...times, Date.now()]);
  return false;
}

/** Anyone can call this directly, so nothing about the input is taken on trust. */
function read(input: unknown): Brief | null {
  if (typeof input !== "object" || input === null) return null;
  const brief = { ...emptyBrief };
  for (const key of Object.keys(emptyBrief) as (keyof Brief)[]) {
    const value = (input as Record<string, unknown>)[key];
    if (typeof value !== "string" || value.length > maxLength[key]) return null;
    // Only the description may run over several lines.
    brief[key] = (key === "details" ? value : value.replace(/[\r\n\t]+/g, " ")).trim();
  }
  const known =
    projectTypes.includes(brief.type) &&
    (brief.budget === "" || budgets.includes(brief.budget)) &&
    (brief.style === "" || styles.includes(brief.style));
  return known && answered(brief).every(Boolean) ? brief : null;
}

const escapes: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escape = (text: string) => text.replace(/[&<>"']/g, (c) => escapes[c]);

function toHtml(brief: Brief, intro: string) {
  const rows = briefFacts(brief)
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 20px 6px 0;color:#6b5a4c;vertical-align:top;white-space:nowrap">${label}</td><td style="padding:6px 0;font-weight:600">${escape(value)}</td></tr>`,
    )
    .join("");
  return `<div style="max-width:600px;font-family:Arial,sans-serif;font-size:15px;line-height:1.55;color:#2c2019">
<div style="padding:22px 26px;border-radius:22px 22px 0 0;background:#535a36;color:#f7f2e7;font-size:20px;font-weight:700">${escape(intro)}</div>
<div style="padding:20px 26px 26px;border-radius:0 0 22px 22px;background:#f7f2e7">
<table style="border-collapse:collapse;font-size:15px">${rows}</table>
<p style="margin:18px 0 6px;color:#6b5a4c">Project description</p>
<p style="margin:0;white-space:pre-wrap">${escape(brief.details)}</p>
<p style="margin:24px 0 0;color:#6b5a4c;font-size:13px">Press reply to write straight back to ${escape(brief.name)}.</p>
</div></div>`;
}

/**
 * Emails a brief from the contact form to the studio's inbox through Gmail.
 * `trap` is a field people never see; only bots fill it in.
 */
export async function sendBrief(input: Brief, trap: string): Promise<BriefResult> {
  const brief = read(input);
  if (!brief) return "invalid";
  if (trap) return "failed";

  const visitor = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (tooMany(visitor)) return "busy";

  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
  if (!user || !pass) {
    console.error("Contact form: set GMAIL_USER and GMAIL_APP_PASSWORD to receive briefs. See .env.example.");
    return "failed";
  }

  const who = brief.company ? `${brief.name} (${brief.company})` : brief.name;
  const intro = `${who} is interested in working with you.`;
  try {
    const transport = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user, pass },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });
    await transport.sendMail({
      from: { name: SENDER, address: user },
      to: process.env.CONTACT_TO || site.email,
      replyTo: { name: brief.name, address: brief.email },
      subject: `New client interested: ${who}, ${brief.type}`,
      text: `${intro}\n\n${briefText(brief)}`,
      html: toHtml(brief, intro),
    });
    return "sent";
  } catch (error) {
    console.error("Contact form: Gmail did not accept the brief.", error);
    return "failed";
  }
}
