import SplitWords from "./SplitWords";

/** En-tête animé commun aux pages intérieures. */
export default function PageHero({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  /** Les mots entre *astérisques* reçoivent le dégradé de marque. */
  title: string;
  intro?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative -mt-[84px] overflow-hidden pb-14 pt-[132px] sm:pb-20 sm:pt-[150px]">
      <div className="aurora" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="container-x relative">
        <p className="eyebrow animate-fade-up">{eyebrow}</p>
        <h1 className="max-w-4xl text-[34px] leading-[1.05] text-ink sm:text-5xl lg:text-[58px]">
          <SplitWords text={title} />
        </h1>
        {intro && (
          <p className="mt-5 max-w-2xl animate-fade-up text-[17px] leading-relaxed text-ink-dim" style={{ animationDelay: "500ms" }}>
            {intro}
          </p>
        )}
        {children && (
          <div className="animate-fade-up" style={{ animationDelay: "650ms" }}>
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
