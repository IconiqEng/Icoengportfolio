"use client";

import { useRef, useState } from "react";
import { projects, services, type Service } from "../lib/content";
import Surface from "./engine/Surface";
import { useFormation } from "./engine/useFormation";
import Lines from "./Lines";

function Details({ service }: { service: Service }) {
  const example = projects.find((p) => p.slug === service.seen);
  return (
    <div className="grid gap-x-10 gap-y-6 pt-1 pb-9 sm:grid-cols-2">
      <p className="lede sm:col-span-2">{service.line}</p>
      <div>
        <h4 className="font-bold">What it solves</h4>
        <p className="mt-1.5">{service.problem}</p>
        <h4 className="mt-5 font-bold">What you get out of it</h4>
        <p className="mt-1.5">{service.value}</p>
      </div>
      <div>
        <h4 className="font-bold">What&rsquo;s included</h4>
        <ul className="mt-1.5 list-disc space-y-1 pl-5 marker:text-olive">
          {service.includes.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <p className="muted sm:col-span-2">
        Usually built with {service.tools.join(", ")}.{" "}
        {example && (
          <>
            See it in{" "}
            <a className="text-link font-semibold text-(--fg)" href={`#${example.slug}`}>
              {example.title}
            </a>
            .
          </>
        )}
      </p>
    </div>
  );
}

/** A list to open, next to blocks that rebuild themselves into whatever is open. */
export default function Services() {
  const section = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(0);
  // With everything closed, the blocks keep the last shape.
  const [last, setLast] = useState(0);
  useFormation(section, services[last].formation);

  const toggle = (i: number) => {
    setOpen(open === i ? -1 : i);
    setLast(i);
  };

  return (
    <section id="services" ref={section} className="services field-block on-champagne">
      <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-6">
        <h2 className="title">
          <Lines lines={["What we build,", <em key="b">and what it does for you.</em>]} />
        </h2>
        <p className="lede max-w-[26rem]">
          Most projects combine two or three of these. We&rsquo;ll also tell you which ones you don&rsquo;t need.
        </p>
      </div>

      <div className="services-grid mt-10 max-lg:flex max-lg:flex-col lg:mt-16">
        <ul>
          {services.map((service, i) => (
            <li key={service.title} className="service">
              <h3>
                <button
                  type="button"
                  className="service-button"
                  aria-expanded={open === i}
                  aria-controls={`service-${i}`}
                  onClick={() => toggle(i)}
                >
                  <span className="ball" />
                  <span className="service-name">{service.title}</span>
                  <span className="service-sign" />
                </button>
              </h3>
              <div id={`service-${i}`} className="fold" data-open={open === i}>
                <div>
                  <Details service={service} />
                </div>
              </div>
            </li>
          ))}
        </ul>
        <div className="window service-window needs-stage max-lg:order-first max-lg:mb-8">
          <Surface scene="parts" />
        </div>
      </div>
    </section>
  );
}
