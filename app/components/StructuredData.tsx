import { services } from "../lib/content";
import { site } from "../lib/site";

/** Company details for search engines, from the same source as the page. */
export default function StructuredData() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    description:
      "Design and development of websites, online stores and custom web applications for businesses.",
    url: site.url,
    logo: `${site.url}/IconiqEng.png`,
    sameAs: site.social.map((s) => s.href),
    contactPoint: {
      "@type": "ContactPoint",
      email: site.email,
      telephone: site.phones.map((p) => p.label),
      contactType: "Customer Service",
    },
    address: { "@type": "PostalAddress", addressCountry: "IN" },
    makesOffer: services.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.title, description: s.line },
    })),
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
