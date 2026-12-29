import type { FormationId } from "../components/engine/formations";

export interface Service {
  title: string;
  description: string;
  tools: string[];
  /** The shape the 3D parts take while this service is active. */
  formation: FormationId;
}

export const services: Service[] = [
  {
    title: "Website development",
    description:
      "Marketing sites and landing pages built by hand in React and Next.js, so they load fast and look like nobody else's.",
    tools: ["React", "Next.js", "Tailwind CSS"],
    formation: "website",
  },
  {
    title: "Full-stack development",
    description:
      "Interface, API and database designed together. One system, built to grow with the product.",
    tools: ["React", "Node.js", "Python", "PostgreSQL"],
    formation: "fullstack",
  },
  {
    title: "E-commerce development",
    description:
      "Storefronts with live inventory, secure payments and an admin your team can actually run.",
    tools: ["React", "Node.js", "Stripe", "PostgreSQL"],
    formation: "ecommerce",
  },
  {
    title: "Custom web applications",
    description:
      "CRMs, school systems and dashboards shaped around how your team already works, connected to the tools you use.",
    tools: ["Next.js", "Node.js", "API integration"],
    formation: "webapp",
  },
  {
    title: "UI/UX design",
    description:
      "From wireframe to finished interface. We test the path a visitor takes before we polish it.",
    tools: ["Figma", "Wireframes", "Prototypes"],
    formation: "design",
  },
  {
    title: "Business websites",
    description:
      "A credible home for your business: what you do, why it matters and how to book, call or buy.",
    tools: ["Next.js", "SEO", "Responsive design"],
    formation: "business",
  },
  {
    title: "Performance optimization",
    description:
      "We find what makes a site slow and remove it, then tune accessibility and conversion while we are in there.",
    tools: ["Core Web Vitals", "Accessibility", "Analytics"],
    formation: "performance",
  },
  {
    title: "Maintenance and support",
    description:
      "Updates, monitoring and fixes after launch, with deployment pipelines that make change routine.",
    tools: ["AWS", "Docker", "CI/CD"],
    formation: "support",
  },
];

export interface ProcessStep {
  title: string;
  description: string;
  formation: FormationId;
}

export const processSteps: ProcessStep[] = [
  {
    title: "Discovery and consultation",
    description:
      "We start with your business, not the build. You tell us the goal, the audience and the constraints, and we ask the awkward questions early.",
    formation: "scatter",
  },
  {
    title: "Planning and strategy",
    description:
      "Loose ideas become a structure: scope, sitemap, technology and timeline, agreed before any code.",
    formation: "plan",
  },
  {
    title: "UI/UX design",
    description:
      "Wireframes first, then the finished interface. You see and approve the product before it is coded.",
    formation: "layout",
  },
  {
    title: "Development",
    description:
      "The design becomes working software: clean front end, solid back end, and progress you can click through as it grows.",
    formation: "build",
  },
  {
    title: "Testing and optimization",
    description:
      "We sweep every screen for bugs, slow paths and accessibility gaps, on phones as well as desktops.",
    formation: "test",
  },
  {
    title: "Deployment and support",
    description:
      "Launch through an automated pipeline onto cloud infrastructure. Then we stay on for updates and improvements.",
    formation: "launch",
  },
];

export const reasons = [
  {
    title: "Modern technology",
    description:
      "React, Next.js, Node.js, Python and AWS. Widely used tools, so any good developer can read what we wrote.",
  },
  {
    title: "Creative thinking",
    description:
      "We built seven worlds for our own site before asking you to trust us with yours. Every brand has an idea like that in it.",
  },
  {
    title: "Responsive design",
    description:
      "Phones get their own layout and their own animation budget, not a squeezed desktop page.",
  },
  {
    title: "Performance-focused",
    description:
      "The 3D here loads after the text, lowers its own detail on slower machines and stops drawing when it is out of view.",
  },
  {
    title: "Scalable architecture",
    description:
      "Front end, API and data are kept separate, so adding the next feature does not mean rebuilding the last one.",
  },
  {
    title: "Client-focused communication",
    description:
      "Plain language, regular check-ins and a typical reply within 24 hours on business days.",
  },
];

export interface Project {
  title: string;
  description: string;
  longDescription: string;
  category: string;
  tags: string[];
  features: string[];
  liveUrl?: string;
  previewImage?: string;
}

export const projects: Project[] = [
  {
    title: 'All Fit Gym',
    description: 'A modern fitness website built to showcase the gym and convert visitors into members.',
    longDescription: 'Successfully delivered a polished website for All Fit Gym, featuring the gym’s facilities, expert trainers, membership plans, reviews, and free-trial booking experience.',
    category: 'Fitness & Wellness',
    tags: ['Responsive Design', 'Memberships', 'Trainer Profiles', 'Free Trial Booking'],
    features: ['Membership plans', 'Trainer profiles', 'Facilities showcase', 'Free-trial booking', 'Customer reviews'],
    liveUrl: 'https://allfit.pro',
    previewImage: '/Allfit.png',
  },
  {
    title: 'Madonna Unisex Hair Salon',
    description: 'A renovated digital experience for a unisex hair salon with a polished, modern online presence.',
    longDescription: 'Renovated and delivered the Madonna Unisex Hair Salon website, refreshing its digital presence with a modern, responsive experience for showcasing salon services and connecting with customers.',
    category: 'Salon & Beauty',
    tags: ['Responsive Design', 'Service Showcase', 'Brand Refresh', 'Customer Experience'],
    features: ['Modern salon branding', 'Service showcase', 'Responsive layout', 'Clear contact experience', 'Updated visual design'],
    liveUrl: 'https://madonna-renovated-demo.vercel.app/',
    previewImage: '/Maddona renovated.png',
  },
  {
    title: 'UNI-Ed',
    description: 'A centralized school management system for streamlined academic and administrative operations.',
    longDescription: 'Built and deployed UNI-Ed as a school management platform that brings essential academic, student, and administrative workflows together in one accessible system.',
    category: 'School Management System',
    tags: ['Student Management', 'Academic Administration', 'School Operations', 'Responsive Design'],
    features: ['Student management', 'Academic administration', 'School operations dashboard', 'Centralized information access', 'Responsive interface'],
    liveUrl: 'https://uni-ed-frontend.vercel.app/',
    previewImage: '/UNIED.png',
  },
  {
    title: 'EstateFlow CRM',
    description: 'A full-featured real estate CRM with AI-powered voice receptionist for automated lead capture and client management.',
    longDescription: 'Built and deployed EstateFlow CRM — an end-to-end real estate customer relationship management platform integrated with an AI voice receptionist that handles incoming calls, qualifies leads, books appointments, and keeps agents informed via WhatsApp and email notifications.',
    category: 'Real Estate CRM',
    tags: ['CRM', 'AI Voice Receptionist', 'Lead Qualification', 'Call Automation'],
    features: [
      'Full real estate CRM',
      'AI voice receptionist setup',
      'Automatic incoming call handling',
      'Human-like AI conversation',
      'Customer information collection',
      'Lead qualification',
      'Appointment booking',
      'Call recording',
      'Call transcript generation',
      'AI call summary',
      'WhatsApp & email notifications',
      'Workflow testing & deployment',
      'Training & handover',
    ],
    liveUrl: 'https://real-estate-crm-six-rho.vercel.app/',
    previewImage: '/EstateFlow CRM.png',
  },
  {
    title: 'E-Commerce Platform',
    description: 'Scalable marketplace with real-time inventory and secure payments.',
    longDescription: 'Built a comprehensive e-commerce solution with real-time inventory management, payment processing, and advanced analytics dashboard.',
    category: 'Full-Stack Web App',
    tags: ['React', 'Node.js', 'Stripe', 'PostgreSQL'],
    features: ['Real-time inventory', 'Secure payment gateway', 'Admin dashboard', 'Email notifications'],
    liveUrl: 'https://ecommerce-store-silk-ten.vercel.app/',
    previewImage: '/Ecommerce platform.png',
  },
  {
    title: 'FinTech Dashboard',
    description: 'Real-time financial analytics and portfolio management system.',
    longDescription: 'Developed a sophisticated financial dashboard with real-time data visualization, portfolio tracking, and automated reporting for institutional investors.',
    category: 'Data Visualization',
    tags: ['React', 'D3.js', 'Python', 'WebSocket'],
    features: ['Real-time updates', 'Interactive charts', 'Portfolio tracking', 'Automated reports'],
  },
  {
    title: 'Healthcare Portal',
    description: 'Patient management and telemedicine platform.',
    longDescription: 'Created a secure healthcare platform with video consultations, patient records management, and appointment scheduling for a network of medical professionals.',
    category: 'Enterprise Solution',
    tags: ['Next.js', 'WebRTC', 'AWS', 'MongoDB'],
    features: ['Video consultations', 'Secure records', 'Appointment system'],
  },
];

export const showcaseProjects = projects.filter((p) => p.previewImage);
export const otherProjects = projects.filter((p) => !p.previewImage);
