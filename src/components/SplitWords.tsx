import { Fragment } from "react";

/**
 * Titre animé mot par mot (chaque mot monte depuis un masque).
 * Les mots entourés de *astérisques* reçoivent le dégradé de marque.
 * Le texte complet reste lisible par les lecteurs d'écran et les moteurs.
 */
export default function SplitWords({
  text,
  offset = 0,
  highlightClass = "text-gradient",
}: {
  text: string;
  offset?: number;
  highlightClass?: string;
}) {
  const words = text.split(" ");
  return (
    <span className="split-words">
      <span className="sr-only">{text.replace(/\*/g, "")}</span>
      <span aria-hidden="true">
        {words.map((raw, i) => {
          const highlighted = raw.startsWith("*") && raw.endsWith("*");
          const word = raw.replace(/\*/g, "");
          return (
            <Fragment key={i}>
              <span className="w">
                <span
                  style={{ ["--i" as string]: i + offset }}
                  className={highlighted ? highlightClass : undefined}
                >
                  {word}
                </span>
              </span>
              {i < words.length - 1 ? " " : null}
            </Fragment>
          );
        })}
      </span>
    </span>
  );
}
