import { Fragment, isValidElement } from "react";
import useReveal from "../lib/useReveal";

// Headings whose words rise out of a mask one after another when scrolled into view.
// Plain text is split into words; an element such as <em className="gold-text">…</em> rises as one piece.
function split(node, ctr) {
  if (typeof node === "string") {
    return node.split(/(\s+)/).map((part, i) => {
      if (!part) return null;
      if (/^\s+$/.test(part)) return " ";
      const n = ctr.n++;
      return (
        <span key={i} className="w">
          <span className="wi" style={{ "--wd": `${n * 70}ms` }}>
            {part}
          </span>
        </span>
      );
    });
  }
  if (Array.isArray(node)) {
    return node.map((n, i) => <Fragment key={i}>{split(n, ctr)}</Fragment>);
  }
  if (isValidElement(node)) {
    const n = ctr.n++;
    return (
      <span className="w">
        <span className="wi" style={{ "--wd": `${n * 70}ms` }}>
          {node}
        </span>
      </span>
    );
  }
  return node;
}

export default function SplitReveal({
  as: Tag = "h2",
  delay = 0,
  className = "",
  children,
  ...rest
}) {
  const ref = useReveal(0.2);
  return (
    <Tag
      ref={ref}
      className={`split ${className}`}
      style={{ "--base": `${delay}ms` }}
      {...rest}
    >
      {split(children, { n: 0 })}
    </Tag>
  );
}
