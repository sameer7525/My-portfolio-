// Renders text as individually animatable words (each in its own clipping mask),
// so the intro timeline can slide them up. Looks identical to a normal paragraph.
import { Fragment } from "react";

export default function SplitWords({ text, as: Tag = "p", className = "" }) {
  return (
    <Tag className={className}>
      {/* Screen readers get the sentence once, as plain text */}
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, i) => (
          <Fragment key={i}>
            <span className="-mb-[0.1em] inline-block overflow-hidden pb-[0.1em] align-top">
              <span data-headline-word className="inline-block will-change-transform">
                {word}
              </span>
            </span>{" "}
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}