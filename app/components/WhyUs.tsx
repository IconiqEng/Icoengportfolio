import { reasons } from "../lib/content";
import Edge from "./Edge";
import Letters, { Split } from "./Letters";

const outlines = ["4rem 1rem 4rem 4rem", "1rem 4rem 4rem 4rem", "4rem", "4rem 4rem 1rem 4rem", "4rem 4rem 4rem 1rem", "1rem 4rem 1rem 4rem"];

/** Not cards: six statements in very large type that lean in when approached. */
export default function WhyUs() {
  return (
    <section id="why-us" className="why on-soft fill gutter">
      <Edge shape="hill" />
      <h2 className="lede font-semibold">Why businesses choose to work with us</h2>
      <dl className="mt-6">
        {reasons.map((reason, i) => (
          <div key={reason.title} className="reason" style={{ "--shape": outlines[i % outlines.length] } as React.CSSProperties}>
            <dt className="reason-title">
              {i % 2 ? (
                <span className="soft">{reason.title}</span>
              ) : (
                <Letters label={reason.title} weights={[500, 800]}>
                  <Split text={reason.title} />
                </Letters>
              )}
            </dt>
            <dd className="lede max-w-[42ch]">{reason.description}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
