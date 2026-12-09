import { Fragment } from "react";

/**
 * Titre de page : apparition douce d'un bloc.
 * Les mots entourés de *astérisques* sont mis en valeur dans la couleur de marque.
 */
export default function SplitWords({
  text,
  highlightClass = "text-gradient",
}: {
  text: string;
  offset?: number;
  highlightClass?: string;
}) {
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <span className="inline-block animate-fade-up">
      {parts.map((part, i) =>
        part.startsWith("*") && part.endsWith("*") ? (
          <span key={i} className={highlightClass}>
            {part.slice(1, -1)}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </span>
  );
}
