import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Edges } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Vector3,
  Mesh,
  MeshStandardMaterial,
  InstancedMesh,
  type Group,
} from "three";
import type { OrbitControls as Controls } from "three-stdlib";
import { world } from "./world";
import { model, dispose } from "./models";
import { centers, icons, places, reduced, type Item, type Point } from "./data";
import { useNavigate } from "react-router-dom";
export type View = { mode: "iso" | "top"; zoom: number; seq: number };
export type Props = {
  items: Item[];
  home?: boolean;
  selected: number;
  select: (i: number) => void;
  view: View;
  draft?: Item;
  move?: (p: Point, i: number) => void;
  mini?: boolean;
  labels: boolean;
};
const heights = [5.5, 2.7, 1.5, 3.65, 2.4, 0.6, 0.7, 1.6];
function ObjectMesh({
  item,
  ghost = false,
  viewer = false,
}: {
  item: Item;
  ghost?: boolean;
  viewer?: boolean;
}) {
  const obj = useMemo(
    () => model(item, ghost),
    [item.model, item.color, ghost],
  );
  useEffect(() => () => dispose(obj), [obj]);
  const ref = useRef<Group>(null!);
  useFrame(({ invalidate }, dt) => {
    if (!viewer && !reduced && ref.current.scale.x < 0.309) {
      ref.current.scale.lerp(
        new Vector3(0.31, 0.31, 0.31),
        1 - Math.exp(-dt * 12),
      );
      invalidate();
    }
  });
  return (
    <group
      ref={ref}
      position={
        viewer ? [0, 0, 0] : [item.pos[0], item.pos[1] + 0.33, item.pos[2]]
      }
      rotation-y={viewer ? 0 : item.angle}
      scale={viewer ? 1 : reduced ? 0.31 : 0.01}
    >
      <primitive object={obj} />
    </group>
  );
}
// Project marker positions into the DOM so each stays a keyboard-accessible button.
function Environment({
  items,
  home,
  selected,
  select,
  view,
  draft,
  move,
  mini,
  labels,
  overlay,
  hover,
  set,
}: Props & {
  overlay: React.RefObject<HTMLDivElement | null>;
  hover: number;
  set: (i: number) => void;
}) {
  const map = useMemo(world, []);
  const orbit = useRef<Controls>(null!),
    { camera, size, invalidate } = useThree();
  const target = useRef<{ pos: Vector3; focus: Vector3; zoom: number } | null>(
    null,
  );
  const [cursor, preview] = useState<Item>();
  const start = useRef(true);
  const dragging = useRef(false),
    latest = useRef<Item | undefined>(undefined);
  const index = hover >= 0 ? hover : selected;
  useEffect(() => {
    const building = map.children[index + 1];
    if (index < 0 || move || mini || !building) return;
    const restore: (() => void)[] = [];
    building.traverse((o) => {
      if (o instanceof Mesh && o.material instanceof MeshStandardMaterial) {
        const base = o.material,
          highlight = base.clone();
        highlight.emissive.set("#6941cc");
        highlight.emissiveIntensity = 0.64;
        o.material = highlight;
        restore.push(() => {
          o.material = base;
          highlight.dispose();
        });
      }
    });
    invalidate();
    return () => {
      restore.forEach((fn) => fn());
      invalidate();
    };
  }, [map, index, move !== undefined, mini]);
  useEffect(
    () => () =>
      map.traverse((o) => {
        if (o instanceof InstancedMesh) o.dispose();
        else if (o instanceof Mesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      }),
    [map],
  );
  useEffect(() => {
    function release(e: PointerEvent) {
      if (!dragging.current) return;
      dragging.current = false;
      if (orbit.current) orbit.current.enabled = true;
      const a = latest.current;
      if (a && e.type === "pointerup") move?.(a.pos, a.place);
      latest.current = undefined;
      preview(undefined);
    }
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => {
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, [move]);
  useEffect(() => {
    invalidate();
  }, [labels, hover, items, invalidate]);
  useFrame(() => {
    overlay.current
      ?.querySelectorAll<HTMLElement>("[data-point]")
      .forEach((el) => {
        const p = new Vector3()
          .fromArray(el.dataset.point!.split(",").map(Number))
          .project(camera);
        const value =
          "translate(" +
          Math.round(((1 + p.x) * size.width) / 2) +
          "px," +
          Math.round(((1 - p.y) * size.height) / 2) +
          "px) translate(-50%,-50%)";
        if (el.style.transform !== value) el.style.transform = value;
      });
  });
  useEffect(() => {
    const focus = new Vector3(0, home ? 0.69 : 0.75, 0);
    if (selected >= 0 && !move) focus.set(...centers[selected]).y = 1;
    if (mini && items[0]) focus.set(...items[0].pos);
    const top = view.mode === "top",
      pos = focus
        .clone()
        .add(top ? new Vector3(0, 32, 0.01) : new Vector3(15, 18, 29));
    const zoom =
      Math.min(
        size.width / (top ? 18 : 21.3),
        size.height / (top ? 15 : 15.7),
      ) *
      view.zoom *
      (selected >= 0 && !move ? (mini ? 1.65 : 1.85) : 1);
    target.current = { pos, focus, zoom };
    invalidate();
    if (start.current || reduced) {
      camera.position.copy(pos);
      orbit.current.target.copy(focus);
      camera.zoom = zoom;
      camera.updateProjectionMatrix();
      orbit.current.update();
      target.current = null;
      start.current = false;
    }
  }, [size, selected, view, home, move !== undefined, mini]);
  useFrame((_, dt) => {
    const dest = target.current;
    if (!dest) return;
    invalidate();
    const f = 1 - Math.exp(-Math.min(dt, 0.05) * 6);
    camera.position.lerp(dest.pos, f);
    orbit.current.target.lerp(dest.focus, f);
    camera.zoom += (dest.zoom - camera.zoom) * f;
    camera.updateProjectionMatrix();
    orbit.current.update();
    if (
      camera.position.distanceTo(dest.pos) < 0.012 &&
      Math.abs(dest.zoom - camera.zoom) < 0.02
    )
      target.current = null;
  });
  return (
    <>
      <OrbitControls
        ref={orbit}
        enableDamping={!reduced}
        enablePan={!home && !mini}
        enableZoom={!home && !mini}
        enabled={!mini}
        minZoom={Math.min(size.width, size.height) / 32}
        maxZoom={size.width / 3}
        maxPolarAngle={1.37}
        onStart={() => (target.current = null)}
      />
      <hemisphereLight args={["#c6d6ff", "#8284bc", 1.25]} />
      <directionalLight
        position={[-7, 15, 7]}
        color="#d2deff"
        intensity={1.85}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-normalBias={0.025}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
      />
      <directionalLight
        position={[0, 7, -9]}
        color="#9286ff"
        intensity={1.25}
      />
      <fog attach="fog" args={["#273361", 38, 88]} />
      <primitive
        object={map}
        onPointerMove={(e: any) => {
          e.stopPropagation();
          let i = e.object.parent.userData.index ?? -1;
          if (move && draft) {
            if (e.buttons && !dragging.current) return;
            const { x, y, z } = e.point;
            if (y < 0 || Math.abs(x) > 8.35 || Math.abs(z) > 6.79) {
              latest.current = undefined;
              preview(undefined);
              return;
            }
            if (i < 0) i = nearest(x, z);
            latest.current = { ...draft, pos: [x, y, z], place: i };
            preview(latest.current);
          }
          set(i);
        }}
        onPointerOut={() => {
          set(-1);
          preview(undefined);
          latest.current = undefined;
        }}
        onClick={(e: any) => {
          e.stopPropagation();
          if (e.delta > 5 || mini) return;
          const { x, y, z } = e.point,
            i = e.object.parent.userData.index;
          if (move) {
            if (y >= 0 && Math.abs(x) < 8.36 && Math.abs(z) < 6.8) {
              move([x, y, z], i ?? nearest(x, z));
              preview(undefined);
            }
          } else if (i !== undefined) select(i);
        }}
      />
      {index >= 0 && !move && !mini && (
        <mesh
          position={[centers[index][0], heights[index] / 2, centers[index][2]]}
        >
          <boxGeometry
            args={[
              index === 7 ? 2.3 : 4.25,
              heights[index],
              index === 7 ? 0.6 : 3,
            ]}
          />
          <meshBasicMaterial
            color="#9981ff"
            opacity={0.055}
            transparent
            depthWrite={false}
          />
          <Edges color="#baaaff" />
        </mesh>
      )}
      {!home &&
        items
          .filter((a) => a.mine || a.place === selected || mini)
          .map((a) => <ObjectMesh key={a.id} item={a} />)}
      {draft && (
        <group
          onPointerDown={(e) => {
            e.stopPropagation();
            dragging.current = true;
            latest.current = undefined;
            orbit.current.enabled = false;
          }}
        >
          <ObjectMesh item={draft} />
        </group>
      )}
      {cursor && <ObjectMesh item={cursor} ghost />}
    </>
  );
}
function nearest(x: number, z: number) {
  const ds = centers.map(([a, , b]) => Math.hypot(a - x, b - z));
  return ds.indexOf(Math.min(...ds));
}
export default function Scene(props: Props) {
  const { home, items, selected, select, move, mini, labels } = props,
    overlay = useRef<HTMLDivElement>(null),
    [hover, set] = useState(-1),
    nav = useNavigate();
  const displayed = home
    ? [1, 5, 0, 4].map((p) => items.find((a) => a.place === p))
    : items;
  return (
    <>
      <Canvas
        frameloop="demand"
        orthographic
        shadows="soft"
        dpr={[1, 1.6]}
        camera={{ position: [15, 18, 29], zoom: 35, near: 0.1, far: 120 }}
      >
        <Environment {...props} {...{ overlay, hover, set }} />
      </Canvas>
      <div ref={overlay}>
        {mini && items[0] && (
          <div
            className="project"
            data-point={[
              items[0].pos[0],
              items[0].pos[1] + 1,
              items[0].pos[2],
            ].join()}
          >
            <span className={"badge " + items[0].status}>
              {items[0].status}
            </span>
          </div>
        )}
        {!move &&
          !mini &&
          centers.map(([x, , z], i) => (
            <div key={i}>
              {(labels || hover === i) && (
                <div
                  className="project"
                  data-point={[x, heights[i] + 0.35, z].join()}
                >
                  <button className="label" onClick={() => select(i)}>
                    {places[i]}
                  </button>
                </div>
              )}
            </div>
          ))}
        {!move &&
          !mini &&
          displayed.map((a, i) => {
            if (
              !a ||
              (!home &&
                selected < 0 &&
                items.find((b) => b.place === a.place) !== a)
            )
              return null;
            const Icon = icons[a.model],
              p = a.place,
              [x, , z] = centers[p];
            const pos: Point = home
              ? (
                  [
                    [-5.85, 3.8, 0.6],
                    [5.7, 1.6, 4.3],
                    [-1.8, 5.7, -2.8],
                    [5.2, 4.1, -3.9],
                  ] as Point[]
                )[i]
              : selected < 0
                ? [x, heights[p] + 1.7, z]
                : [a.pos[0], a.pos[1] + 1.3, a.pos[2]];
            return (
              <div key={a.id} className="project" data-point={pos.join()}>
                <button
                  aria-label={a.status + " " + a.name}
                  title={a.status + " · " + a.name}
                  className={"pin " + a.status}
                  style={{ animationDelay: -i * 0.65 + "s" }}
                  onClick={() =>
                    home || selected >= 0 ? nav("/item/" + a.id) : select(p)
                  }
                >
                  <Icon size={home ? 21 : 16} />
                </button>
              </div>
            );
          })}
      </div>
    </>
  );
}
export function Viewer({ item }: { item: Item }) {
  return (
    <Canvas
      camera={{ position: [1.7, 1, 4], fov: 36 }}
      frameloop={reduced ? "demand" : "always"}
    >
      <ambientLight intensity={1.5} />
      <directionalLight position={[2, 5, 4]} intensity={3} />
      <directionalLight position={[-4, 1, -3]} intensity={3} color="#a498ff" />
      <ObjectMesh item={item} viewer />
      <OrbitControls
        enablePan={false}
        minDistance={3}
        maxDistance={8}
        autoRotate={!reduced}
        autoRotateSpeed={2}
      />
    </Canvas>
  );
}
