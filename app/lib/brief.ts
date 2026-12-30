import { services } from "./content";
import { worlds } from "./worlds";

/** The project brief: what the contact form collects and the server emails on. */
export const emptyBrief = { name: "", email: "", company: "", type: "", budget: "", style: "", details: "" };
export type Brief = typeof emptyBrief;

/** "invalid" and "busy" can be put right by the visitor; "failed" cannot. */
export type BriefResult = "sent" | "invalid" | "busy" | "failed";

/** Motion styles that can be added from the studio. */
export const styles = worlds.map((w) => w.name);
export const projectTypes = [...services.map((s) => s.title), "Something else"];
export const budgets = ["Under ₹50,000", "₹50,000 to ₹2 lakh", "₹2 lakh to ₹5 lakh", "Above ₹5 lakh", "Not sure yet"];

export const maxLength: Record<keyof Brief, number> = {
  name: 100, email: 200, company: 150, type: 60, budget: 40, style: 40, details: 5000,
};

/** The four required answers: name, email, project type and description. */
export const answered = (b: Brief): [boolean, boolean, boolean, boolean] => [
  b.name.trim().length > 1,
  /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(b.email.trim()),
  b.type !== "",
  b.details.trim().length > 9,
];

/** The short answers that were filled in, with their labels. */
export const briefFacts = (b: Brief): [label: string, value: string][] =>
  (
    [
      ["Name", b.name],
      ["Email", b.email],
      ["Company", b.company],
      ["Project type", b.type],
      ["Budget", b.budget],
      ["Motion style", b.style],
    ] as [string, string][]
  ).filter(([, value]) => value);

export const briefText = (b: Brief) =>
  [...briefFacts(b).map(([label, value]) => `${label}: ${value}`), "", b.details].join("\n");
