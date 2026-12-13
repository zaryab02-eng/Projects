import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Studio, Jewel } from "./Studio";
import { byId } from "../../data/models3d";
import { getSlots, onSlotsChange, pointer } from "../../lib/slots";

/*
  ONE 3D layer for the whole site, fixed over the page (it never blocks taps).
  Components leave "slots" (see JewelSlot.jsx). Each slot gets its own jewel:
   - hero slot : the big ring. Its size, turn and place follow the scroll progress of the hero.
   - hook slot : used by the photo viewer. A small ring flies in diagonally from the bottom-left of
                 the photo to its top-right corner, growing, and settles there.
  When nothing needs drawing the layer sleeps, so it costs nothing.
*/

const DIST = 6.4;
const TAN = Math.tan((30 * Math.PI) / 360); // camera fov is 30
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const clamp01 = (v) => clamp(v, 0, 1);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const ramp = (x, a, b) => smooth(clamp01((x - a) / (b - a)));
const backOut = (t) => {
  const c1 = 1.5;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
function kf(p, pts) {
  if (p <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (p <= pts[i][0]) {
      const [a, va] = pts[i - 1];
      const [b, vb] = pts[i];
      return lerp(va, vb, smooth((p - a) / (b - a)));
    }
  }
  return pts[pts.length - 1][1];
}
const act = { a: 0 }; // highest visibility of any jewel this frame (puts the layer to sleep)

/* ---------- HERO: the ring grows, turns and moves with the scroll ---------- */
function heroEval(s, vw, vh, now, calm) {
  const r = s.el.getBoundingClientRect();
  const p = calm ? 0 : clamp01(-r.top / Math.max(1, r.height - vh));
  const ready = calm ? 1 : ramp(now - s.readyAt, 0, 820);
  const phone = vw < 768;
  const t = now / 1000;
  const base = phone
    ? Math.min(vw * 0.92, vh * 0.5)
    : Math.min(vh * 0.74, vw * 0.5);
  const sc =
    kf(p, [
      [0, phone ? 0.83 : 0.68],
      [0.28, 0.88],
      [0.6, 1],
      [0.88, 0.9],
      [1, 0.7],
    ]) *
    (0.85 + 0.15 * ready);
  const dx = phone
    ? 0
    : vw *
      kf(p, [
        [0, 0],
        [0.3, 0],
        [0.42, 0.15],
        [0.58, 0.15],
        [0.7, -0.15],
        [0.86, -0.15],
        [1, 0],
      ]);
  const dy = phone
    ? vh *
      kf(p, [
        [0, 0.10],
        [0.3, -0.06],
        [0.6, -0.1],
        [1, -0.1],
      ])
    : vh *
      kf(p, [
        [0, 0.10],
        [0.3, 0],
        [1, 0],
      ]);
  const out = 1 - ramp(p, 0.9, 1);
  const vis = r.bottom > 0 && r.top < vh ? 1 : 0;
  return {
    a: ready * out * vis,
    x: vw / 2 + dx,
    y: (calm ? r.top : 0) + vh / 2 + dy + (calm ? 0 : Math.sin(t * 0.9) * 0.008 * base),
    size: base * sc,
    rotY:
      p * Math.PI * 2 +
      (calm ? 0 : Math.sin(t * 0.4) * 0.12 + pointer.x * 0.3),
    rotX: calm ? 0 : Math.sin(p * Math.PI * 2) * 0.18 - pointer.y * 0.12,
    rotZ: 0,
    arrive: ready > 0.6,
  };
}

/* ---------- WEAR: fly in diagonally (bottom-left to top-right) and settle on the photo's top-right corner ---------- */
function hookEval(s, vw, vh, now, item, calm) {
  const st = s.state;
  const key = s.ctl ? s.ctl.key : 0;
  if (st.key === undefined) st.key = key;
  else if (st.key !== key) {
    // another photo is showing: the ring flies in again for it
    st.key = key;
    st.t0 = null;
    st.sparked = false;
    s.readyAt = now + (calm ? 0 : 300);
  }
  const r = s.el.getBoundingClientRect();
  if (!r.width || s.el.isLoading?.()) return null;

  // fade away when asked (zoomed in, or the viewer is closing)
  if (s.ctl && s.ctl.hide) {
    if (st.hideAt == null) st.hideAt = now;
  } else st.hideAt = null;
  const hideK = st.hideAt == null ? 0 : clamp01((now - st.hideAt) / 260);

  const phone = vw < 768;
  // a small ring, sized from the photo: about 22% of its width (phones 44-64px, computers 44-96px)
  const base = clamp(r.width * 0.22, 44, phone ? 64 : 96);
  const size = Math.min(base * (item.hookScale ?? 1), r.width * 0.36);

  // resting centre: right on the top-right corner, a little inside it
  const rx = r.right - size * 0.2;
  const ry = r.top + size * 0.2;

  if (st.t0 == null) {
    if (now < s.readyAt) return null;
    st.t0 = now;
    // start just outside the photo's bottom-left corner (kept on screen)
    st.sx = clamp(r.left - size * 0.7, size * 0.5, vw - size * 0.5);
    st.sy = clamp(r.bottom + size * 0.4, size * 0.5, vh - size * 0.5);
  }

  const T = 1050;
  const k = calm ? 1 : clamp01((now - st.t0) / T);
  const u = 1 - Math.pow(1 - k, 3); // quick at first, slow as it lands
  // a gentle bow in the path, so it travels in an arc along the slant
  const mx = (st.sx + rx) / 2;
  const my = (st.sy + ry) / 2;
  const cx = mx - (ry - st.sy) * 0.14;
  const cy = my + (rx - st.sx) * 0.14;
  const bx = (1 - u) * (1 - u) * st.sx + 2 * (1 - u) * u * cx + u * u * rx;
  const by = (1 - u) * (1 - u) * st.sy + 2 * (1 - u) * u * cy + u * u * ry;

  const t = now / 1000;
  const tt = Math.max(0, (now - st.t0 - T * 0.82) / 1000);
  const settle = calm ? 0 : Math.sin(tt * 9) * Math.exp(-tt * 2.4) * 0.14; // a tiny wobble as it lands
  const grow = 0.2 + 0.8 * backOut(k); // small to full size, with a soft fit at the end

  return {
    a: ramp(k, 0, 0.12) * (1 - hideK),
    x: bx,
    y: by,
    size: size * grow,
    rotY:
      (1 - u) * Math.PI * 2.4 +
      (calm ? 0 : Math.sin(t * 0.7 + s.seed * 9) * 0.1 * u),
    rotX: calm ? 0 : 0.1 * u,
    rotZ: -0.55 * (1 - u) + settle,
    arrive: k > 0.85,
  };
}

/* ---------- sparkle texture (drawn once, no image files) ---------- */
let starTex;
function makeStar() {
  if (starTex) return starTex;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(255,246,214,1)");
  r.addColorStop(0.16, "rgba(246,231,180,0.55)");
  r.addColorStop(1, "rgba(246,231,180,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  g.globalCompositeOperation = "lighter";
  const v = g.createLinearGradient(0, 0, 0, 128);
  v.addColorStop(0, "rgba(255,246,214,0)");
  v.addColorStop(0.5, "rgba(255,246,214,1)");
  v.addColorStop(1, "rgba(255,246,214,0)");
  g.fillStyle = v;
  g.fillRect(62.5, 0, 3, 128);
  const h = g.createLinearGradient(0, 0, 128, 0);
  h.addColorStop(0, "rgba(255,246,214,0)");
  h.addColorStop(0.5, "rgba(255,246,214,1)");
  h.addColorStop(1, "rgba(255,246,214,0)");
  g.fillStyle = h;
  g.fillRect(0, 62.5, 128, 3);
  starTex = new THREE.CanvasTexture(c);
  return starTex;
}

// a small burst of sparkles when the ring lands, and a slow twinkle. No glow behind the piece.
function Sparks({ fx }) {
  const group = useRef();
  const dots = useRef([]);
  const glint = useRef();
  const burstMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: makeStar(),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0,
        toneMapped: false,
      }),
    [],
  );
  const glintMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: makeStar(),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0,
        toneMapped: false,
      }),
    [],
  );
  useEffect(() => () => { burstMat.dispose(); glintMat.dispose(); }, [burstMat, glintMat]);
  const parts = useMemo(
    () =>
      Array.from({ length: 14 }, () => {
        const a = Math.random() * Math.PI * 2;
        const r = 0.5 + Math.random() * 0.7;
        return {
          dx: Math.cos(a) * r,
          dy: Math.sin(a) * r,
          dz: (Math.random() - 0.5) * 0.4,
          s: 0.5 + Math.random() * 0.7,
        };
      }),
    [],
  );

  useFrame((state, dt) => {
    const S = fx.S;
    if (fx.t >= 0) {
      fx.t += dt;
      const k = fx.t / 1.3;
      if (k >= 1) {
        fx.t = -1;
        group.current.visible = false;
      } else {
        group.current.visible = true;
        const e = 1 - Math.pow(1 - k, 3);
        parts.forEach((p, i) => {
          const sp = dots.current[i];
          sp.position.set(
            p.dx * e * S * 0.75,
            p.dy * e * S * 0.75,
            p.dz * S * 0.4,
          );
          const sc = S * 0.14 * p.s * (1 - k * 0.6);
          sp.scale.set(sc, sc, 1);
        });
        burstMat.opacity = Math.pow(1 - k, 1.4);
      }
    }
    const tw =
      Math.pow(
        Math.max(0, Math.sin(state.clock.elapsedTime * 1.6 + fx.ph)),
        10,
      ) * fx.a;
    const gs = Math.max(0.0001, S * 0.4 * tw);
    glint.current.scale.set(gs, gs, 1);
    glint.current.position.set(S * 0.3, S * 0.3, S * 0.2);
    glintMat.opacity = tw;
  });

  return (
    <>
      <group ref={group} visible={false}>
        {parts.map((_, i) => (
          <sprite
            key={i}
            ref={(el) => (dots.current[i] = el)}
            material={burstMat}
          />
        ))}
      </group>
      <sprite ref={glint} material={glintMat} />
    </>
  );
}

/* ---------- one jewel for one slot ---------- */
function Piece({ slot, item, calm }) {
  const root = useRef();
  const spin = useRef();
  const mats = useRef([]);
  const fx = useRef({ t: -1, S: 1, a: 0, ph: slot.seed * 6.28 }).current;
  const st = useRef({ lastA: -1, flash: 0 }).current;

  useEffect(() => {
    slot.state.loaded = true;
    return () => {
      slot.state.loaded = false;
    };
  }, [slot]);

  useFrame((state, dt) => {
    const g = root.current;
    const vw = state.size.width;
    const vh = state.size.height;
    const now = performance.now();
    const e =
      slot.mode === "hero"
        ? heroEval(slot, vw, vh, now, calm)
        : hookEval(slot, vw, vh, now, item, calm);
    const a = e ? e.a : 0;
    act.a = Math.max(act.a, a);
    fx.a = a;
    if (!e || a < 0.003) {
      g.visible = false;
      return;
    }
    g.visible = true;

    const upp = (2 * DIST * TAN) / vh; // world units per screen pixel
    const S = e.size * upp;
    fx.S = S;
    g.position.set((e.x - vw / 2) * upp, -(e.y - vh / 2) * upp, 0);
    spin.current.scale.setScalar(S);
    spin.current.rotation.set(e.rotX, e.rotY, e.rotZ);

    // fade
    if (Math.abs(a - st.lastA) > 0.004) {
      st.lastA = a;
      const tr = a < 0.995;
      for (const m of mats.current) {
        if (m.transparent !== tr) {
          m.transparent = tr;
          m.needsUpdate = true;
        }
        m.opacity = a;
      }
    }

    // arrival: a gentle flash of extra shine and a burst of sparkles
    if (e.arrive && !slot.state.sparked) {
      slot.state.sparked = true;
      if (slot.mode === "hero") window.dispatchEvent(new Event("heroready"));
      if (!calm) {
        st.flash = 1;
        fx.t = 0;
      }
    }
    if (st.flash > 0) {
      st.flash = Math.max(0, st.flash - dt * 1.1);
      for (const m of mats.current)
        m.envMapIntensity = (m.userData.env ?? 1.4) * (1 + st.flash * 0.55);
    }
  });

  return (
    <group ref={root} visible={false}>
      <group ref={spin}>
        <Jewel item={item} size={1} fade matsRef={mats} />
      </group>
      {!calm && <Sparks fx={fx} />}
    </group>
  );
}

function Manager({ calm }) {
  const [mounted, setMounted] = useState(() => new Set());
  const mountedRef = useRef(mounted);
  const setFrameloop = useThree((s) => s.setFrameloop);
  const sleep = useRef({ idle: 0, on: false }).current;

  useEffect(() => {
    const check = () => {
      const vh = window.innerHeight;
      const next = new Set();
      let near = false;
      for (const s of getSlots()) {
        const r = s.el.getBoundingClientRect();
        const had = mountedRef.current.has(s.id);
        const inMount = r.bottom > -vh * 0.5 && r.top < vh * 1.6;
        const inKeep = r.bottom > -vh * 1.5 && r.top < vh * 3;
        const want = had ? inKeep : inMount;
        if (want) next.add(s.id);
        s.state.want = want;
        if (!want) s.state.loaded = false;
        if (r.bottom > -40 && r.top < vh + 40) near = true;
      }
      const prev = mountedRef.current;
      let same = prev.size === next.size;
      if (same)
        for (const id of next)
          if (!prev.has(id)) {
            same = false;
            break;
          }
      if (!same) {
        mountedRef.current = next;
        setMounted(next);
      }
      if (near || calm) {
        sleep.idle = 0;
        if (sleep.on) {
          sleep.on = false;
          setFrameloop("always");
        }
      }
    };
    const move = (e) => {
      pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    if (window.matchMedia("(pointer: fine)").matches)
      window.addEventListener("mousemove", move, { passive: true });
    const off = onSlotsChange(check);
    window.addEventListener("jewelchange", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      window.removeEventListener("mousemove", move);
      window.removeEventListener("jewelchange", check);
      off();
    };
  }, [setFrameloop, sleep, calm]);

  // nothing to draw for a few frames: stop drawing
  useFrame(() => {
    const now = performance.now();
    let waiting = false;
    for (const s of getSlots()) {
      if (s.state.want && (!s.state.loaded || now < s.readyAt + 1600))
        waiting = true;
      // a viewer ring that has not started flying yet (photo still loading): keep drawing
      if (s.mode === "hook" && s.state.t0 == null && now < s.readyAt + 8000)
        waiting = true;
    }
    if ((calm || act.a < 0.003) && !waiting) {
      if (++sleep.idle > 4 && !sleep.on) {
        sleep.on = true;
        setFrameloop("demand");
      }
    } else sleep.idle = 0;
    act.a = 0;
  });

  return [...getSlots()]
    .filter((s) => mounted.has(s.id) && byId[s.piece])
    .map((s) => (
      <Suspense key={s.id} fallback={null}>
        <Piece slot={s} item={byId[s.piece]} calm={calm} />
      </Suspense>
    ));
}

export default function Floaters({ calm = false }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, DIST], fov: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: "default" }}
      style={{ position: "fixed", inset: 0, zIndex: 60, pointerEvents: "none" }}
    >
      <Studio />
      <Manager calm={calm} />
    </Canvas>
  );
}
