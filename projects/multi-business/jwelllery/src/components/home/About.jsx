import Reveal from "../Reveal";
import SplitReveal from "../SplitReveal";

// DRAFT wording. Replace with the owner's own words.
const offerings = ["Gold Jewellery", "Silver Jewellery", "Rings", "Earrings"];

export default function About() {
  return (
    <section
      id="story"
      className="shell chapter"
    >
      <div className="mx-auto max-w-[860px] text-center">
        <Reveal as="p" className="eyebrow">
          The house
        </Reveal>
        <SplitReveal
          as="h2"
          delay={80}
          className="title-lg mt-5 font-serif text-cream md:mt-6"
        >
          At Ghantaghar, Gorakhpur
        </SplitReveal>
        <div className="mx-auto mt-8 w-16 hairline md:mt-10" />
        <div className="body-text mx-auto mt-8 max-w-xl space-y-5 md:mt-10 md:space-y-6">
          <Reveal as="p" delay={100}>
            We help
            families choose jewellery for weddings,
            festivals, and the quiet milestones in between.
          </Reveal>
          <Reveal as="p" delay={180}>
            Look closely at the finish of a bangle. Try a ring and notice the
            way it feels on your hand. Take your time finding
            something meant to be passed down.
          </Reveal>
        </div>
      </div>

      <Reveal delay={120} className="mx-auto mt-10 max-w-[1100px] md:mt-16">
        <div className="hairline" />
        <ul className="grid grid-cols-2 gap-y-5 py-8 text-center font-serif text-[1.1rem] text-cream/85 sm:text-lg md:grid-cols-4 md:py-9 md:text-[1.35rem]">
          {offerings.map((o, i) => (
            <li
              key={o}
              className={i > 0 ? "md:border-l md:border-gold/20" : ""}
            >
              {o}
            </li>
          ))}
        </ul>
        <div className="hairline" />
      </Reveal>
    </section>
  );
}
