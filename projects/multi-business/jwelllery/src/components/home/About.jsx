import Reveal from "../Reveal";
import SplitReveal from "../SplitReveal";

// DRAFT wording. Replace with the owner's own words.
const offerings = ["Gold Jewellery", "Silver Jewellery", "Rings", "Earrings"];

export default function About() {
  return (
    <section id="story" className="scroll-mt-16 px-6 py-32 md:px-10 md:py-52">
      <div className="mx-auto max-w-[860px] text-center">
        <Reveal as="p" className="eyebrow">
          The house
        </Reveal>
        <SplitReveal
          as="h2"
          delay={120}
          className="mt-6 font-serif text-4xl leading-[1.12] text-cream [text-wrap:balance] md:text-6xl"
        >
          Jewellery with a name families <em className="gold-text">trust.</em>
        </SplitReveal>
        <div className="mx-auto mt-10 w-16 hairline" />
        <div className="mx-auto mt-10 max-w-xl space-y-6 text-[1.02rem] leading-[1.9] text-cream/70">
          <Reveal as="p" delay={150}>
            From our showroom at Ghantaghar, in the heart of Gorakhpur, we help
            families choose jewellery for the moments that matter: weddings,
            festivals, and the quiet milestones in between.
          </Reveal>
          <Reveal as="p" delay={250}>
            Every piece is chosen with care for its purity, its finish, and the
            way it feels when it is worn. Come in, take your time, and find
            something meant to be passed down.
          </Reveal>
        </div>
      </div>

      <Reveal delay={200} className="mx-auto mt-24 max-w-[1100px] md:mt-36">
        <div className="hairline" />
        <ul className="grid grid-cols-2 gap-y-6 py-9 text-center font-serif text-lg text-cream/85 md:grid-cols-4 md:text-xl">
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
