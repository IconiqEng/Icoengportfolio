/** Single source of truth for company details used across the site. */
export const site = {
  name: "IconiqEng",
  url: "https://iconiqeng.com",
  email: "iconiqeng@gmail.com",
  phones: [
    { label: "+91 83686 64323", href: "tel:+918368664323" },
    { label: "+91 95825 75762", href: "tel:+919582575762" },
  ],
  /**
   * WhatsApp number in international format, digits only (e.g. "918368664323").
   * Leave empty to hide the WhatsApp option in the contact section.
   */
  whatsapp: "",
  social: [
    { name: "GitHub", href: "https://github.com/iconiqeng-hash" },
    { name: "LinkedIn", href: "https://www.linkedin.com/in/iconic-engineers-54bbb6396" },
    { name: "Instagram", href: "https://www.instagram.com/iconiq_eng" },
  ],
} as const;

export const navLinks = [
  { label: "About", id: "about" },
  { label: "Services", id: "services" },
  { label: "Work", id: "projects" },
  { label: "Imagine", id: "explore" },
  { label: "Process", id: "process" },
  { label: "Why us", id: "why-us" },
] as const;
