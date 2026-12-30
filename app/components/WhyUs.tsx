import { reasons } from "../lib/content";
import Lines from "./Lines";

export default function WhyUs() {
  return (
    <section id="why-us" className="why gutter">
      <div className="why-grid">
        <div className="why-head">
          <h2 className="title">
            <Lines lines={["What you get by", <em key="b">working with us.</em>]} />
          </h2>
          <a href="#contact" className="btn mt-9">
            Tell us about your project
          </a>
        </div>
        <dl className="max-lg:mt-12">
          {reasons.map((reason) => (
            <div key={reason.title} className="reason">
              <dt className="heading">{reason.title}</dt>
              <dd className="max-lg:mt-2">{reason.description}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
