import Reveal from "../Reveal";
import SplitReveal from "../SplitReveal";

// DRAFT wording. Replace with the owner's own words.
const offerings = ["Gold Jewellery", "Silver Jewellery", "Rings", "Earrings"];

export default function About() {
  return (
    <section
      id="story"
      className="scroll-mt-16 px-5 py-24 sm:px-6 md:px-10 md:py-40"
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
          Jewellery with a name families <em className="gold-text">trust.</em>
        </SplitReveal>
        <div className="mx-auto mt-8 w-16 hairline md:mt-10" />
        <div className="body-text mx-auto mt-8 max-w-xl space-y-5 md:mt-10 md:space-y-6">
          <Reveal as="p" delay={100}>
            From our showroom at Ghantaghar, in the heart of Gorakhpur, we help
            families choose jewellery for the moments that matter: weddings,
            festivals, and the quiet milestones in between.
          </Reveal>
          <Reveal as="p" delay={180}>
            Every piece is chosen with care for its purity, its finish, and the
            way it feels when it is worn. Come in, take your time, and find
            something meant to be passed down.
          </Reveal>
        </div>
      </div>

      <Reveal delay={120} className="mx-auto mt-16 max-w-[1100px] md:mt-28">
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
