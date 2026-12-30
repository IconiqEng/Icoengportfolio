import { principles } from "../lib/content";
import { brand, brandPalette, type Palette } from "../lib/worlds";
import Surface from "./engine/Surface";
import Lines from "./Lines";
import Poster from "./Poster";

/** Quiet walls; only the stairs, the part that moves you along, are coral. */
const building: Palette = { ...brandPalette, a: brand.olive, c: brand.coral };

export default function Approach() {
  return (
    <section id="approach" className="approach gutter">
      <h2 className="title">
        <Lines lines={["A website can look good", <em key="b">and still not do its job.</em>]} />
      </h2>
      <div className="approach-grid mt-12 lg:mt-20">
        <div>
          <div className="window approach-window">
            <Poster scene="approach" sizes="(min-width: 1024px) 40vw, 92vw" />
            <Surface scene="pavilion" palette={building} zoom={0.86} />
          </div>
          <p className="muted needs-stage mt-4 max-w-[30rem]">
            Press the building: its storeys lift apart and still line up. That is the kind of structure we like.
          </p>
        </div>
        <div className="max-lg:mt-12">
          <p className="lede max-w-[38rem]">
            Visitors can&rsquo;t tell what the business offers, the page crawls on a phone, or nobody finds the number to call.
            So before we talk about style, we ask three questions.
          </p>
          <dl className="mt-10">
            {principles.map((p) => (
              <div key={p.question} className="question">
                <dt className="heading">{p.question}</dt>
                <dd className="max-lg:mt-2">{p.answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
