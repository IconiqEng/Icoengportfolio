import type { MetadataRoute } from "next";
import { site } from "./lib/site";

/** One page. Its sections are anchors, which search engines don't list separately. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site.url, lastModified: new Date(), changeFrequency: "monthly", priority: 1 }];
}
