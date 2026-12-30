import { shownProjects } from "../lib/content";
import { site } from "../lib/site";
import Lines from "./Lines";
import MotionToggle from "./MotionToggle";

/** No quotes to show yet, so every statement comes with a way to check it. */
export default function Trust() {
  return (
    <section id="trust" className="trust field-block on-champagne">
      <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-6">
        <h2 className="title">
          <Lines lines={["Don\u2019t take our word for it.", <em key="b">Check it yourself.</em>]} />
        </h2>
        <p className="lede max-w-[26rem]">
          We haven&rsquo;t published client testimonials yet, and we won&rsquo;t make any up. Everything here is something you
          can verify.
        </p>
      </div>
      <dl className="mt-12 lg:mt-20">
        <div className="check">
          <dt className="heading">Our projects are live</dt>
          <dd className="max-lg:mt-3">
            <p>Open them, click around, try them on your phone.</p>
            <ul className="mt-3 flex flex-wrap gap-x-7 gap-y-2 font-semibold">
              {shownProjects.map((p) => (
                <li key={p.slug}>
                  <a className="text-link" href={p.liveUrl} target="_blank" rel="noopener noreferrer">
                    {p.title}
                    <span className="sr-only"> (new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </dd>
        </div>
        <div className="check">
          <dt className="heading">This site is our own work</dt>
          <dd className="max-lg:mt-3">
            <p>
              The 3D is drawn live in your browser, not played from a video. Go through the page with only the Tab key, or
              switch the movement off. Everything still works.
            </p>
            <MotionToggle className="text-link mt-3 font-semibold" />
          </dd>
        </div>
        <div className="check">
          <dt className="heading">You approve things before we build them</dt>
          <dd className="max-lg:mt-3">
            Scope before design, and design before code. Both are fixed points in{" "}
            <a className="text-link font-semibold" href="#workflow">
              how we work
            </a>
            , so there are no surprises at the end.
          </dd>
        </div>
        <div className="check">
          <dt className="heading">You can reach us directly</dt>
          <dd className="max-lg:mt-3">
            <p>By phone or email. We typically reply within 24 hours on business days.</p>
            <p className="mt-3 flex flex-wrap gap-x-7 gap-y-2 font-semibold">
              <a className="text-link" href={`mailto:${site.email}`}>
                {site.email}
              </a>
              <a className="text-link" href={site.phones[0].href}>
                {site.phones[0].label}
              </a>
            </p>
          </dd>
        </div>
      </dl>
    </section>
  );
}
