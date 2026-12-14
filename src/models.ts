import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Item } from "./data";
const tones: Record<string, string> = {
  midnight: "#273458",
  silver: "#bcc7d5",
  blue: "#328bf0",
  brown: "#a1512a",
  graphite: "#474859",
  brass: "#ffcc64",
  lavender: "#aa8dfa",
  red: "#e44b54",
  black: "#313443",
  grey: "#84869a",
  olive: "#668556",
  white: "#eeeaff",
  mint: "#42dbb7",
  pink: "#fa8db5",
  green: "#2c9978",
  purple: "#986aff",
  rose: "#ecae90",
  navy: "#364c84",
  orange: "#f9743b",
  tan: "#d5a270",
  gold: "#ffd263",
  yellow: "#facc47",
};
export function model(item: Pick<Item, "model" | "color">, ghost = false) {
  const g = new T.Group(),
    c = tones[item.color.toLowerCase().split(" ")[0]] || "#8e80ed",
    dark = "#191f32",
    silver = "#becadf";
  function part(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color = c,
    r = 0.05,
    geo?: T.BufferGeometry,
    rz = 0,
    rx = 0,
  ) {
    let mesh = new T.Mesh(
      geo || new RoundedBoxGeometry(w, h, d, 3, r),
      new T.MeshStandardMaterial({
        color: ghost ? "#22d3ee" : color,
        metalness: color === silver ? 0.56 : 0.1,
        roughness: 0.45,
        transparent: ghost,
        opacity: ghost ? 0.6 : 1,
      }),
    );
    if (geo) mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, 0, rz);
    g.add(mesh);
  }
  const cyl = new T.CylinderGeometry(0.5, 0.5, 1, 40);
  function ring(
    x: number,
    y: number,
    r: number,
    t: number,
    color: string,
    arc = Math.PI * 2,
  ) {
    part(x, y, 0, 1, 1, 1, color, 0, new T.TorusGeometry(r, t, 12, 48, arc));
  }
  switch (item.model) {
    case 0:
      ring(0, 0.71, 0.21, 0.052, dark);
      part(0, 0, 0, 1.39, 1.65, 0.76, c, 0.34);
      part(0, 0.05, 0.11, 1.32, 1.57, 0.66, dark, 0.32);
      part(0, 0.04, 0.18, 1.31, 1.55, 0.58, c, 0.29);
      part(0, -0.31, 0.49, 1.12, 0.76, 0.32, c, 0.15);
      part(0, -0.13, 0.65, 0.89, 0.04, 0.02, dark);
      part(0.32, -0.21, 0.68, 0.05, 0.17, 0.03, silver);
      part(0, 0.38, 0.48, 0.25, 0.25, 0.04, "#d59556", 0.035, undefined, 0.785);
      for (let s of [-1, 1]) {
        part(s * 0.065, 0.38, 0.51, 0.026, 0.12, 0.01, dark);
        part(s * 0.4, 0, -0.4, 0.21, 1.56, 0.38, dark, 0.1);
        part(s * 0.668, -0.39, 0, 0.19, 0.64, 0.56, c, 0.09);
      }
      break;
    case 4:
      ring(0, 0.12, 0.79, 0.101, c, Math.PI);
      ring(0, 0.12, 0.71, 0.063, dark, Math.PI);
      for (let s of [-1, 1]) {
        part(s * 0.79, -0.04, 0, 0.15, 0.48, 0.16, silver);
        for (let j = 0; j < 3; j++)
          part(
            s * (0.54 + 0.16 * j),
            -0.4,
            0,
            0.93 - j * 0.1,
            0.23,
            0.8 - j * 0.08,
            j === 0 ? dark : c,
            0.11,
            cyl,
            -Math.PI / 2 + s * 0.22,
          );
      }
      g.rotation.y = -0.36;
      break;
    case 3:
      part(0, -0.12, 0, 0.82, 1.49, 0.82, c, 0, cyl);
      part(0, 0.59, 0, 0.8, 0.42, 0.8, c, 0, new T.SphereGeometry(0.5));
      part(0, 0.81, 0, 0.54, 0.29, 0.54, dark, 0, cyl);
      part(0, 0.71, 0, 0.55, 0.06, 0.55, silver, 0, cyl);
      part(0, -0.77, 0, 0.83, 0.15, 0.83, dark, 0, cyl);
      ring(0.22, 0.87, 0.16, 0.041, dark);
      break;
    case 2:
      part(0, 0, 0, 1.73, 1.25, 0.42, c, 0.18);
      part(0, 0, 0.03, 1.65, 1.13, 0.08, dark);
      part(0.63, 0, 0.22, 0.55, 0.36, 0.1, c);
      part(0.53, 0, 0.29, 0.15, 0.04, 0.15, "#eab566", 0, cyl, 0, Math.PI / 2);
      for (let s of [-1, 1])
        for (let i = -7; i <= 7; i++)
          part(i * 0.1, 0.52 * s, 0.215, 0.056, 0.014, 0.01, "#e3aa72");
      break;
    case 5:
      ring(0, 0.58, 0.38, 0.06, silver);
      for (let s of [-1, 1]) {
        ring(s * 0.26, 0.15, 0.21, 0.09, c);
        part(s * 0.26, -0.45, 0, 0.14, 1, 0.09, c);
        for (let j = 0; j < 3; j++)
          part(s * 0.36, -0.88 + j * 0.18, 0, 0.23, 0.1, 0.09, c);
      }
      break;
    case 6:
      part(0, 0.13, 0, 1.94, 1.26, 0.1, c);
      part(0, 0.13, 0.06, 1.84, 1.16, 0.03, "#373273");
      part(0, -0.5, 0.57, 1.94, 0.1, 1.31, c);
      part(0, -0.44, 0.45, 1.66, 0.03, 0.61, dark);
      break;
    case 7:
      part(0, 0, 0, 1.32, 1.72, 0.26, c);
      part(0.05, 0, 0, 1.25, 1.64, 0.18, "white");
      part(0.42, 0, 0.14, 0.07, 1.71, 0.02, dark);
      break;
    case 8:
      part(0, 0, 0, 1.95, 1.24, 0.06, "white");
      part(0, 0.43, 0.04, 1.94, 0.31, 0.02, c);
      part(-0.52, -0.09, 0.04, 0.55, 0.59, 0.02, c);
      for (let i = 0; i < 4; i++)
        part(0.34, 0.1 - i * 0.14, 0.04, 0.8, 0.06, 0.02, dark);
      break;
    case 9:
      part(0, 0.08, 0, 0.05, 1.59, 0.05, silver);
      part(
        0,
        0.25,
        0,
        2,
        1.46,
        2,
        c,
        0,
        new T.SphereGeometry(0.5, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
      );
      ring(-0.16, -0.72, 0.16, 0.04, dark, Math.PI);
      g.children.at(-1)!.rotation.z = Math.PI;
      break;
    case 10:
      part(0, 0, 0, 0.61, 2, 0.17, c);
      part(0, 0, 0.16, 1.1, 0.24, 1.1, silver, 0, cyl, 0, Math.PI / 2);
      part(0, 0, 0.3, 1, 0.08, 1, dark, 0, cyl, 0, Math.PI / 2);
      for (let s of [-1, 1])
        part(
          s * 0.1,
          0.11,
          0.36,
          0.04,
          0.34,
          0.02,
          "white",
          0,
          undefined,
          -s * 0.75,
        );
      break;
    case 11:
      part(0, 0, 0, 1.07, 1.76, 0.21, c, 0.1);
      part(0, 0.55, 0.11, 0.89, 0.36, 0.03, "#98cfbb");
      for (let i = 0; i < 20; i++)
        part(
          (i % 4) * 0.23 - 0.345,
          0.18 - Math.floor(i / 4) * 0.21,
          0.14,
          0.19,
          0.15,
          0.06,
          i === 19 ? "orange" : dark,
        );
      break;
    default:
      part(0, 0, 0, 0.97, 1.88, 0.15, c, 0.1);
      part(0, 0, 0.08, 0.89, 1.79, 0.025, "#434197");
      part(0, 0.79, 0.1, 0.31, 0.075, 0.02, dark);
      for (let i = 0; i < 3; i++)
        part(
          -0.26 + (i % 2) * 0.22,
          0.67 - Math.floor(i / 2) * 0.22,
          -0.1,
          0.18,
          0.07,
          0.18,
          dark,
          0,
          cyl,
          0,
          Math.PI / 2,
        );
  }
  return g;
}
export function dispose(g: T.Object3D) {
  g.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.geometry.dispose();
      o.material.dispose();
    }
  });
}
let renderer: T.WebGLRenderer;
const cache = new Map<string, string>();
export function thumbnail(item: Item) {
  const key = item.model + item.color;
  if (!cache.has(key)) {
    renderer ??= new T.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(320, 280);
    const scene = new T.Scene(),
      cam = new T.OrthographicCamera(-1.49, 1.49, 1.3, -1.3, 0.1, 30);
    cam.position.set(3, 2, 7);
    cam.lookAt(0, 0, 0);
    const obj = model(item),
      sun = new T.DirectionalLight(0xfff4ea, 3),
      rim = new T.DirectionalLight(0xaaaaff, 4);
    sun.position.set(-3, 6, 4);
    rim.position.set(2, 3, -4);
    obj.rotation.z = -0.15;
    scene.add(obj, sun, rim, new T.HemisphereLight(0xfafaff, 0xb7b6e6, 1.6));
    renderer.render(scene, cam);
    cache.set(key, renderer.domElement.toDataURL());
    dispose(obj);
  }
  return cache.get(key);
}
