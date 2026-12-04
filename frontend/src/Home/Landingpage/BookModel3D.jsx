import { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { Bounds, Center, Environment, OrbitControls, useAnimations, useGLTF } from "@react-three/drei";

const MODEL_URL = "/models/medieval_fantasy_book.glb"; 

const LOOK = {
  saturation: 1.85,   // 1 = original, higher = more colourful
  brightness: 1,   // 1 = original
  minRoughness: 1.8,  // higher = matte and natural, lower = shiny
  exposure: 1.2,      // overall light level
};

function Book() {
  const { scene, animations } = useGLTF(MODEL_URL);
  const { actions } = useAnimations(animations, scene);

  // Boost colour and remove the plastic shine, once
  useEffect(() => {
    const hsl = {};
    scene.traverse((o) => {
      if (!o.isMesh) return;
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
        if (m.userData.__tuned) return;
        m.userData.__tuned = true;
        if (m.color) {
          m.color.getHSL(hsl);
          m.color.setHSL(hsl.h, Math.min(1, hsl.s * LOOK.saturation), Math.min(1, hsl.l * LOOK.brightness));
        }
        if ("roughness" in m) m.roughness = Math.max(m.roughness ?? 1, LOOK.minRoughness);
        if ("metalness" in m) m.metalness = Math.min(m.metalness ?? 0, 0.1);
        m.needsUpdate = true;
      });
    });
  }, [scene]);

  // Play the model's built-in animation(s)
  useEffect(() => {
    Object.values(actions).forEach((a) => a?.reset().play());
  }, [actions]);

  return <primitive object={scene} />;
}

export default function BookModel3D() {
  return (
    <div style={{ width: "100%", height: 520 }}>
      <Canvas
        gl={{ alpha: true, toneMappingExposure: LOOK.exposure }}
        camera={{ position: [0, 2, 6], fov: 40 }}
        dpr={[1, 2]}
      >
        {/* Sky-and-grass light, like daylight outdoors */}
        <hemisphereLight args={["#bfe3ff", "#7c9a4d", 1.1]} />
        {/* Warm sun */}
        <directionalLight position={[6, 9, 4]} color="#fff1d6" intensity={2.2} />
        <Suspense fallback={null}>
          <Bounds fit clip observe margin={1.2}>
            <Center>
              <Book />
            </Center>
          </Bounds>
          <Environment preset="park" environmentIntensity={0.6} />
        </Suspense>
        <OrbitControls enablePan={false} autoRotate autoRotateSpeed={1} />
      </Canvas>
    </div>
  );
}

useGLTF.preload(MODEL_URL);