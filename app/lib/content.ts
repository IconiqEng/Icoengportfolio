import type { FormationId } from "../components/engine/formations";

export interface Service {
  title: string;
  /** One line under the name. */
  line: string;
  includes: string[];
  problem: string;
  value: string;
  tools: string[];
  /** Project that shows this service, by slug. */
  seen?: string;
  /** The shape the 3D blocks take while this service is open. */
  formation: FormationId;
}

export const services: Service[] = [
  {
    title: "Business website development",
    line: "A credible home for your business online.",
    includes: [
      "Page structure and help with the words",
      "Custom design for phones and desktops",
      "Enquiry, call and booking links",
      "Search basics: titles, descriptions, sitemap",
    ],
    problem: "People look you up and find an outdated page, or nothing at all, so they call someone else.",
    value: "A site that answers the usual questions and makes it easy to book, call or buy.",
    tools: ["Next.js", "Tailwind CSS", "SEO"],
    seen: "all-fit-gym",
    formation: "business",
  },
  {
    title: "Custom web applications",
    line: "CRMs, portals and dashboards shaped around your team.",
    includes: [
      "Dashboards, portals and CRMs",
      "User accounts and permissions",
      "Connections to the tools you already use",
      "Training and handover",
    ],
    problem: "The work runs on spreadsheets, chat threads and one person's memory.",
    value: "One system that follows how your team works, so information is entered once and found quickly.",
    tools: ["Next.js", "Node.js", "API integration"],
    seen: "uni-ed",
    formation: "webapp",
  },
  {
    title: "E-commerce development",
    line: "A shop of your own, with an admin your team can run.",
    includes: ["Storefront and product pages", "Secure online payments", "Live stock levels", "Admin for products and orders"],
    problem: "Selling through messages or a marketplace leaves you with manual orders and little control.",
    value: "Stock, payments and orders in one place, under your own name.",
    tools: ["React", "Node.js", "Stripe", "PostgreSQL"],
    seen: "e-commerce-platform",
    formation: "ecommerce",
  },
  {
    title: "Full-stack development",
    line: "Interface, API and database, designed together.",
    includes: [
      "Front end, back end and database",
      "Third-party integrations",
      "Cloud deployment",
      "Code another developer can pick up",
    ],
    problem: "When separate suppliers build the front and the back, nobody owns the gap between them.",
    value: "One team answers for the whole product, and it can take new features without a rebuild.",
    tools: ["React", "Node.js", "Python", "PostgreSQL"],
    seen: "estateflow-crm",
    formation: "fullstack",
  },
  {
    title: "UI/UX design",
    line: "From first wireframe to finished interface.",
    includes: ["User journeys and wireframes", "Clickable prototypes", "Finished interface design", "Components ready for development"],
    problem: "Visitors get lost, give up halfway, or call to ask what the screen should have told them.",
    value: "You see how it looks and works, and approve it, before any code is written.",
    tools: ["Figma", "Wireframes", "Prototypes"],
    formation: "design",
  },
  {
    title: "Website modernization",
    line: "Keep what works, replace what holds you back.",
    includes: [
      "A review of what is worth keeping",
      "New design on a current framework",
      "Your content moved across",
      "Redirects, so old links keep working",
    ],
    problem: "The site still runs, but it looks dated, breaks on phones and is awkward to update.",
    value: "A current, responsive site that keeps the content and links you have built up.",
    tools: ["Next.js", "React", "Responsive design"],
    seen: "madonna-salon",
    formation: "website",
  },
  {
    title: "Performance optimization",
    line: "Find what makes a site slow, and remove it.",
    includes: [
      "Speed audit using Core Web Vitals",
      "Image, font and script clean-up",
      "Accessibility fixes",
      "Measurements before and after",
    ],
    problem: "Pages load slowly, and people leave before they see what you offer.",
    value: "A site that opens faster and is easier to use on any phone, with numbers to show what changed.",
    tools: ["Core Web Vitals", "Accessibility", "Analytics"],
    formation: "performance",
  },
  {
    title: "Ongoing maintenance",
    line: "Someone who knows the code, looking after it.",
    includes: ["Security and software updates", "Monitoring and fixes", "Small content and feature changes", "Deployments handled for you"],
    problem: "The site was launched and then left alone until something broke.",
    value: "Small problems stay small, and changes become routine.",
    tools: ["AWS", "Docker", "CI/CD"],
    formation: "support",
  },
];

/** The questions behind every page we make. */
export const principles = [
  {
    question: "Is it clear?",
    answer:
      "Within a few seconds, a visitor should know what you do, whether it is for them and what to do next. We arrange the words and the page around that.",
  },
  {
    question: "Does it work?",
    answer:
      "On an older phone, on slow data, with a keyboard instead of a mouse. We keep pages light, test them at every screen size and fix what breaks.",
  },
  {
    question: "Does it help the business?",
    answer:
      "A booking, a call, a sale, an enquiry. We agree on the goal at the start, and every section has to earn its place against it.",
  },
];

export interface ProcessStep {
  title: string;
  description: string;
  formation: FormationId;
}

export const processSteps: ProcessStep[] = [
  {
    title: "Understand",
    description:
      "We discover the business and what it needs: the goal, the audience, the limits. We ask the awkward questions early.",
    formation: "scatter",
  },
  {
    title: "Strategize",
    description:
      "We define the structure and the technical direction. Scope, sitemap, technology and timeline are agreed before any code.",
    formation: "plan",
  },
  {
    title: "Design",
    description:
      "We build the visual identity and the user experience, wireframes first. You approve the design before it is coded.",
    formation: "layout",
  },
  {
    title: "Develop",
    description: "The approved design becomes a working product, and you can click through the progress as it grows.",
    formation: "build",
  },
  {
    title: "Refine",
    description: "We test every screen on phones and desktops, then fix the bugs, slow pages and accessibility gaps we find.",
    formation: "test",
  },
  {
    title: "Launch",
    description: "We put it live and stay on afterwards for updates, fixes and improvements.",
    formation: "launch",
  },
];

export const reasons = [
  {
    title: "We learn the business first",
    description: "The first conversation is about your customers, your goals and your limits. Technology comes after.",
  },
  {
    title: "Design decisions come with reasons",
    description: "When we suggest a layout, a colour or a feature, we can tell you what it is for. If it has no job, it goes.",
  },
  {
    title: "Current, widely used tools",
    description: "React, Next.js, Node.js, Python and AWS. Another good developer can read what we wrote, so you are not locked in to us.",
  },
  {
    title: "Phones get a layout of their own",
    description: "Not a squeezed desktop page. Open this site on yours and compare.",
  },
  {
    title: "Fast and dependable",
    description:
      "The 3D on this page loads after the text, lowers its own detail on slower devices and stops drawing when it is out of view. Your site gets the same care.",
  },
  {
    title: "Plain, regular communication",
    description: "No jargon, regular check-ins, and typically a reply within 24 hours on business days.",
  },
  {
    title: "Built to be added to",
    description: "Front end, API and data are kept separate, so the next feature does not mean rebuilding the last one.",
  },
];

export interface Project {
  slug: string;
  title: string;
  category: string;
  /** What the business needed. */
  challenge: string;
  /** What was delivered. */
  solution: string;
  features: string[];
  tech: string[];
  liveUrl?: string;
  shot?: { src: string; width: number; height: number };
  phone?: string;
}

export const projects: Project[] = [
  {
    slug: "all-fit-gym",
    title: "All Fit Gym",
    category: "Fitness and wellness website",
    challenge:
      "Before a first visit, people want to know what a gym has, who will train them and what it costs. The website had to answer that and turn visitors into members.",
    solution:
      "A site that presents the facilities, trainers, membership plans and reviews, and leads every visitor towards booking a free trial.",
    features: ["Membership plans", "Trainer profiles", "Facilities showcase", "Free-trial booking", "Customer reviews"],
    tech: ["React", "Tailwind CSS"],
    liveUrl: "https://allfit.pro",
    shot: { src: "/work/gym.webp", width: 1434, height: 3270 },
    phone: "/work/gym-phone.webp",
  },
  {
    slug: "madonna-salon",
    title: "Madonna Unisex Hair Salon",
    category: "Salon and beauty website, renovated",
    challenge:
      "The salon's online presence needed renovating: a more current look, services that are easy to browse and a clear way to get in touch.",
    solution:
      "We refreshed the visual design, grouped the services so they are quick to scan, and put appointment booking on the first screen.",
    features: ["Refreshed salon branding", "Service showcase", "Responsive layout", "Appointment booking"],
    tech: ["React", "Tailwind CSS"],
    liveUrl: "https://madonna-renovated-demo.vercel.app/",
    shot: { src: "/work/salon.webp", width: 1425, height: 3590 },
    phone: "/work/salon-phone.webp",
  },
  {
    slug: "uni-ed",
    title: "UNI-Ed",
    category: "School management system",
    challenge:
      "Admissions, attendance, timetables and fees all need attention every day, and in many schools each one lives somewhere different.",
    solution:
      "One platform for academic, student and administrative work, with a dashboard that shows the state of the school at a glance.",
    features: ["Student management", "Academic administration", "Operations dashboard", "Responsive interface"],
    tech: ["React", "Tailwind CSS"],
    liveUrl: "https://uni-ed-frontend.vercel.app/",
    shot: { src: "/work/school.webp", width: 1430, height: 1596 },
    phone: "/work/school-phone.webp",
  },
  {
    slug: "estateflow-crm",
    title: "EstateFlow CRM",
    category: "Real estate CRM with an AI voice receptionist",
    challenge:
      "Property enquiries arrive by phone, often while agents are busy with someone else. A call nobody answers is a lead nobody follows up.",
    solution:
      "A real estate CRM with an AI receptionist that answers incoming calls, qualifies the lead, books the appointment and tells the agent by WhatsApp and email.",
    features: ["Automatic call handling", "Lead qualification", "Appointment booking", "Call recordings, transcripts and summaries", "Training and handover"],
    tech: ["Next.js", "React", "Tailwind CSS", "AI voice"],
    liveUrl: "https://real-estate-crm-six-rho.vercel.app/",
    shot: { src: "/work/crm.webp", width: 1440, height: 900 },
    phone: "/work/crm-phone.webp",
  },
  {
    slug: "e-commerce-platform",
    title: "E-Commerce Platform",
    category: "Full-stack online store",
    challenge: "In an online store, stock, payments and orders have to agree with each other at every moment.",
    solution: "A complete store: real-time inventory, secure payments, an admin dashboard and email notifications.",
    features: ["Real-time inventory", "Secure payment gateway", "Admin dashboard", "Email notifications"],
    tech: ["React", "Node.js", "Stripe", "PostgreSQL"],
    liveUrl: "https://ecommerce-store-silk-ten.vercel.app/",
    shot: { src: "/work/shop.webp", width: 1425, height: 3900 },
  },
  {
    slug: "fintech-dashboard",
    title: "FinTech Dashboard",
    category: "Data visualization",
    challenge: "Institutional investors needed live figures and portfolio positions in one view.",
    solution: "A financial dashboard with real-time charts, portfolio tracking and automated reports.",
    features: ["Real-time updates", "Interactive charts", "Portfolio tracking", "Automated reports"],
    tech: ["React", "D3.js", "Python", "WebSocket"],
  },
  {
    slug: "healthcare-portal",
    title: "Healthcare Portal",
    category: "Patient management and telemedicine",
    challenge: "A network of medical professionals needed to see patients remotely and keep their records together.",
    solution: "A platform for video consultations, patient records and appointment scheduling.",
    features: ["Video consultations", "Secure records", "Appointment system"],
    tech: ["Next.js", "WebRTC", "AWS", "MongoDB"],
  },
];

export type ShownProject = Project & Required<Pick<Project, "shot" | "liveUrl">>;
export const shownProjects = projects.filter((p): p is ShownProject => Boolean(p.shot && p.liveUrl));
export const otherProjects = projects.filter((p) => !p.shot);
