import useMedia from "../lib/useMedia";
import { Component, lazy, Suspense, useEffect, useState } from "react";
import { canWebGL } from "../lib/device";

import { getSlots, onSlotsChange } from "../lib/slots";

const Floaters = lazy(() => import("./three/Floaters"));

class CanvasBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function FloatersMount() {
  const calm = useMedia("(prefers-reduced-motion: reduce), (max-height: 360px)");
  const [on, setOn] = useState(false);
  useEffect(() => {
    const check = () => {
      if (getSlots().size && canWebGL()) setOn(true);
    };
    check();
    return onSlotsChange(check);
  }, []);
  if (!on) return null;
  return (
    <CanvasBoundary>
      <Suspense fallback={null}>
        <Floaters calm={calm} />
      </Suspense>
    </CanvasBoundary>
  );
}
