export default function PageHeader({ title, intro }) {
  return (
    <section className="bg-deep text-paper">
      <div className="container-x grid items-end gap-5 pb-9 pt-36 sm:pb-14 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
        <h1 className="text-balance text-[clamp(2.4rem,5vw,4.6rem)] leading-[1.04]">
          {title}
        </h1>
        {intro && (
          <p className="max-w-lg border-l-2 border-brand/50 pl-5 leading-relaxed text-paper/85 sm:text-lg">
            {intro}
          </p>
        )}
      </div>
    </section>
  );
}
