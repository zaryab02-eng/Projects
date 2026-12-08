import { lazy, Suspense, useEffect, useState } from "react";
import { canWebGL, prefersReduced } from "../lib/device";

// The 3D layer is its own file; it is downloaded a moment after the page is already showing.
const Floaters = lazy(() => import("./three/Floaters"));

export default function FloatersMount() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!canWebGL()) return;
    const id = window.setTimeout(() => setOn(true), 250);
    return () => window.clearTimeout(id);
  }, []);
  if (!on) return null;
  return (
    <Suspense fallback={null}>
      <Floaters calm={prefersReduced()} />
    </Suspense>
  );
}
