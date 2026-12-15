import { useEffect, useRef } from "react";

// Keep the underlying screen out of the tab sequence, including nested editors.
export default function ModalFrame({ children, role = "dialog", ...props }) {
  const ref = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const hidden = [];
    for (
      let node = ref.current;
      node && node.id !== "root";
      node = node.parentElement
    ) {
      for (const sibling of node.parentElement.children) {
        if (
          sibling === node ||
          sibling.inert ||
          sibling.querySelector('[role="status"]')
        )
          continue;
        sibling.inert = true;
        hidden.push(sibling);
      }
    }
    ref.current.focus({ preventScroll: true });
    return () => {
      hidden.forEach((element) => {
        element.inert = false;
      });
      previous?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <div ref={ref} tabIndex={-1} role={role} aria-modal="true" {...props}>
      {children}
    </div>
  );
}
