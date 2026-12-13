import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useGLTF, Environment, Lightformer } from "@react-three/drei";

// Soft studio lighting made in code (no image downloads). Gives gold its deep, rich reflections.
export function Studio() {
  return (
    <>
      <ambientLight intensity={0.25} />
      <spotLight position={[4, 6, 5]} angle={0.5} penumbra={1} intensity={90} color="#ffe9bd" />
      <spotLight position={[-5, 2, 4]} angle={0.6} penumbra={1} intensity={45} color="#ffffff" />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#070604"]} />
        <Lightformer form="rect" intensity={5} position={[0, 5, -5]} scale={[14, 3, 1]} />
        <Lightformer form="rect" intensity={3.2} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[9, 2.5, 1]} />
        <Lightformer form="rect" intensity={4} position={[6, 1, 2]} rotation-y={-Math.PI / 2} scale={[9, 2.5, 1]} />
        <Lightformer form="circle" intensity={2.4} position={[0, -4, 3]} scale={5} />
        <Lightformer form="ring" color="#ffd98a" intensity={3} position={[0, 2, 7]} scale={7} />
      </Environment>
    </>
  );
}

// One bright, faceted material for every diamond. Cheap on phones and sparkles under the studio lights.
const GEM = new THREE.MeshPhysicalMaterial({
  color: "#ffffff",
  metalness: 0.68,
  roughness: 0.02,
  clearcoat: 1,
  ior: 2.4,
  specularIntensity: 1,
  flatShading: true,
  emissive: "#2a2a35",
  envMapIntensity: 1.65,
});

// Loads one .glb, centres it and scales it to a fixed size, so any file sits right.
// fade = give this copy its own materials, so it can fade in and out (matsRef receives them).
export function Jewel({ item, size = 2.2, fade = false, matsRef = null }) {
  const { scene } = useGLTF(item.file);

  const { obj, k, mats } = useMemo(() => {
    const o = scene.clone(true);
    o.rotation.set(...(item.rot ?? [0, 0, 0]));
    o.position.set(0, 0, 0);
    o.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(o);
    const s = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    o.position.copy(c).multiplyScalar(-1);
    const mats = [];
    o.traverse((m) => {
      if (!m.isMesh || !m.material) return;
      const fix = (mat) => {
        const isGem =
          item.gems !== false &&
          ((item.id === "engagement" && !mat.name) || /diamond|dimond|gem|stone/i.test(mat.name || "") || mat.transmission > 0 || mat.opacity < 1);
        let out;
        if (isGem && !/pearl/i.test(mat.name || "")) {
          out = fade ? GEM.clone() : GEM;
        } else {
          out = fade ? mat.clone() : mat;
          out.envMapIntensity = item.env ?? 1.4;
          if (item.id === "engagement" && mat.metalness > .8) {
            out.color.set("#e7bf79");
            out.roughness = .18;
            out.envMapIntensity = .95;
          }
        }
        if (fade) {
          out.userData.env = out.envMapIntensity;
          mats.push(out);
        }
        return out;
      };
      m.material = Array.isArray(m.material) ? m.material.map(fix) : fix(m.material);
    });

    return { obj: o, mats, k: size / Math.max(s.x, s.y, s.z) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, item, size, fade]);
  useEffect(() => {
    if (matsRef) matsRef.current = mats;
    return () => mats.forEach(material => material.dispose());
  }, [mats, matsRef]);

  return (
    <group scale={k}>
      <primitive object={obj} />
    </group>
  );
}
