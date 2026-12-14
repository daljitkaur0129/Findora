import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { centers } from "./data";
const cube = new T.BoxGeometry(),
  cone = new T.ConeGeometry(0.5, 1, 8),
  ball = new T.DodecahedronGeometry(0.5),
  cylinder = new T.CylinderGeometry(0.5, 0.5, 1, 24);
const light = new T.MeshBasicMaterial(),
  standard = new T.MeshStandardMaterial({ roughness: 0.84 });
const halo = document.createElement("canvas");
halo.width = halo.height = 128;
const ctx = halo.getContext("2d")!,
  grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
grad.addColorStop(0, "#fff");
grad.addColorStop(0.24, "#ffffff55");
grad.addColorStop(1, "#ffffff00");
ctx.fillStyle = grad;
ctx.fillRect(0, 0, 128, 128);
const texture = new T.CanvasTexture(halo);
export function world() {
  let seed = 41;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const root = new T.Group();
  function batch(index: number) {
    const g = new T.Group();
    if (index >= 0) {
      g.position.set(...centers[index]);
      g.userData.index = index;
    }
    root.add(g);
    const batches = new Map<
      T.BufferGeometry,
      { m: T.Matrix4; c: T.Color; l: boolean }[]
    >();
    function add(
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      c: string,
      geo: T.BufferGeometry = cube,
      l = false,
      ry = 0,
      rz = 0,
      rx = 0,
    ) {
      if (!batches.has(geo)) batches.set(geo, []);
      batches
        .get(geo)!
        .push({
          m: new T.Matrix4().compose(
            new T.Vector3(x, y, z),
            new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)),
            new T.Vector3(w, h, d),
          ),
          c: new T.Color(c),
          l,
        });
    }
    function glow(
      x: number,
      y: number,
      z: number,
      size: number,
      ground = false,
    ) {
      const opt = {
        map: texture,
        color: 0xffab45,
        transparent: true,
        opacity: ground ? 0.68 : 0.52,
        depthWrite: false,
        blending: T.AdditiveBlending,
      };
      const mesh = ground
        ? new T.Mesh(new T.PlaneGeometry(), new T.MeshBasicMaterial(opt))
        : new T.Sprite(new T.SpriteMaterial(opt));
      if (ground) mesh.rotation.x = -Math.PI / 2;
      mesh.raycast = () => {};
      mesh.position.set(x, y, z);
      mesh.scale.setScalar(size);
      g.add(mesh);
    }
    const warm = "#ffda8a",
      trim = "#b5c5e1",
      roof = "#354775",
      ink = "#172849";
    function finish() {
      for (const [geo, entries] of batches)
        for (const lit of [true, false]) {
          const arr = entries.filter((a) => a.l === lit);
          if (!arr.length) continue;
          const mesh = new T.InstancedMesh(
            geo,
            lit ? light : standard,
            arr.length,
          );
          arr.forEach(({ m, c }, i) => {
            mesh.setMatrixAt(i, m);
            mesh.setColorAt(i, c);
          });
          mesh.castShadow = !lit;
          mesh.receiveShadow = true;
          g.add(mesh);
        }
    }
    if (index < 0) {
      for (const [y, w, h, d, c] of [
        [-0.53, 16.8, 0.88, 13.7, "#243357"],
        [-0.32, 16.94, 0.09, 13.84, "#6579bf"],
        [-0.16, 17, 0.3, 13.9, "#46577f"],
        [-0.055, 16.82, 0.11, 13.72, "#246258"],
      ] as const) {
        const m = new T.Mesh(
          new RoundedBoxGeometry(w, h, d, 3, Math.min(h / 2, 0.32)),
          new T.MeshStandardMaterial({ color: c }),
        );
        m.position.y = y;
        m.receiveShadow = true;
        g.add(m);
      }
      function path(x: number, z: number, w: number, d: number) {
        add(x, 0.012, z, w, 0.03, d, "#928984");
      }
      path(0, 1.99, 16.6, 0.93);
      path(0, -2.17, 16.6, 0.62);
      path(0, 3.45, 1.65, 6.66);
      for (let s of [-1, 1]) {
        path(s * 2.63, 0, 0.7, 13.35);
        path(s * 1.65, 4, 0.5, 4.45);
        path(s * 5, -5.96, 5, 0.5);
        for (let z = 0; z < 6.8; z += 0.38)
          add(s * 0.76, 0.036, z, 0.032, 0.016, 0.32, warm, cube, true);
      }
      function tree(x: number, z: number, h: number) {
        add(x, h * 0.23, z, 0.105, h * 0.46, 0.105, "#563c3c");
        const c = ["#177567", "#225755", "#318466", "#245e50"][
          Math.floor(rand() * 4)
        ];
        if (rand() < 0.55)
          for (let j = 0; j < 3; j++)
            add(
              x,
              h * (0.47 + j * 0.21),
              z,
              h * (0.59 - j * 0.105),
              h * 0.61,
              h * (0.59 - j * 0.105),
              c,
              cone,
            );
        else add(x, h * 0.69, z, 0.67 * h, h * 0.88, 0.67 * h, c, ball);
      }
      for (let i = 0; i < 23; i++)
        tree(-7.8 + i * 0.71, -6.45, 0.76 + rand() * 1.36);
      for (let s of [-1, 1]) {
        for (let i = 0; i < 17; i++)
          if (i !== 5 && i !== 11)
            tree(7.87 * s, -5.77 + i * 0.73, 0.78 + rand() * 1.22);
        for (let i of [0, 1, 2, 3, 4, 5, 6, 7])
          tree(s * (2.14 + i * 0.73), 6.43, 0.7 + rand() * 0.68);
        for (let z of [-5, -3.4, -1.45, 0.25, 1.2, 3, 4.35, 5.44])
          tree(s * 2.04, z, 0.76 + rand() * 0.71);
        for (let x of [3.3, 6.86])
          for (let z of [1.23, -1.45, -5.56]) tree(x * s, z, 1 + rand() * 0.74);
        for (let [x, z] of [
          [1, 2.95],
          [1, 4.8],
          [1, 6.3],
          [3.13, 2.56],
          [5.1, 1.47],
          [7.46, 2.58],
          [3.1, -1.76],
          [6.96, -2.58],
          [1.3, 0.38],
          [3.06, -5.54],
        ]) {
          x *= s;
          add(x, 0.41, z, 0.048, 0.82, 0.048, ink);
          add(x, 0.87, z, 0.15, 0.23, 0.15, warm, cylinder, true);
          add(x, 1, z, 0.23, 0.1, 0.23, ink, cone);
          glow(x, 0.86, z, 1.3);
          glow(x, 0.055, z, 2.25, true);
        }
        for (let z of [3.65, 5.32]) {
          add(s * 1.25, 0.21, z, 0.32, 0.1, 0.9, "#cf8555");
          add(s * 1.4, 0.36, z, 0.07, 0.27, 0.9, "#cf8555");
          for (let a of [-0.32, 0.32])
            add(s * 1.25, 0.1, z + a, 0.23, 0.21, 0.05, ink);
        }
      }
      finish();
      return;
    }
    if (index === 5) {
      add(0, 0.05, 0, 4.45, 0.09, 3, "#b86255");
      for (let i = 0; i < 10; i++)
        add(
          -1.8 + i * 0.4,
          0.11,
          0,
          0.401,
          0.04,
          2.55,
          i % 2 ? "#259564" : "#278658",
        );
      for (let s of [-1, 1]) {
        add(0, 0.14, s * 1.15, 3.8, 0.02, 0.04, "white");
        add(s * 1.89, 0.14, 0, 0.04, 0.02, 2.33, "white");
        add(s * 1.47, 0.14, 0, 0.036, 0.02, 1.24, "white");
        for (let k of [-1, 1]) {
          add(s * 1.68, 0.14, k * 0.61, 0.46, 0.02, 0.035, "white");
          add(s * 1.93, 0.34, k * 0.45, 0.048, 0.45, 0.048, "white");
        }
        add(s * 1.93, 0.56, 0, 0.05, 0.05, 0.96, "white");
      }
      add(0, 0.14, 0, 0.035, 0.02, 2.3, "white");
      add(
        0,
        0.155,
        0,
        1,
        1,
        1,
        "white",
        new T.TorusGeometry(0.44, 0.021, 6, 32),
        false,
        0,
        0,
        Math.PI / 2,
      );
    } else if (index === 6) {
      add(0, 0.046, 0, 4.24, 0.07, 3.24, "#424d64");
      for (let i = 0; i < 6; i++) {
        add(-1.9 + i * 0.76, 0.09, 0, 0.03, 0.02, 3, trim);
        for (let z of [-0.82, 0.82])
          if (rand() > 0.23) {
            let x = -1.52 + i * 0.76;
            add(
              x,
              0.26,
              z,
              0.54,
              0.26,
              1.09,
              [trim, roof, "#bd5154", "#5994cf"][Math.floor(rand() * 4)],
            );
            add(x, 0.46, z, 0.46, 0.18, 0.58, ink);
            add(x, 0.56, z, 0.44, 0.035, 0.4, trim);
            add(x, 0.27, z + 0.55, 0.36, 0.08, 0.02, warm, cube, true);
          }
      }
    } else if (index === 7) {
      for (let s of [-1, 1]) {
        add(s * 0.93, 0.57, 0, 0.34, 1.14, 0.4, trim);
        add(s * 0.93, 1.14, 0, 0.45, 0.12, 0.52, roof);
        add(s * 0.93, 1.34, 0, 0.24, 0.31, 0.24, warm, ball, true);
      }
      add(0, 1.05, 0, 1.8, 0.23, 0.23, roof);
      for (let i = -4; i <= 4; i++)
        add(i * 0.14, 1.06, 0.122, 0.082, 0.1, 0.02, warm, cube, true);
    } else {
      function block(
        x: number,
        z: number,
        w: number,
        d: number,
        stories: number,
        pitched: boolean,
      ) {
        let h = stories * 0.65 + 0.3;
        add(
          x,
          h / 2,
          z,
          w,
          h,
          d,
          index === 2 ? "#cd967b" : index === 3 ? "#ae8392" : "#909fc1",
        );
        for (let k = 0; k < stories; k++) {
          let y = 0.5 + k * 0.65;
          for (let s of [-1, 1]) {
            for (let i = 0.31; i < w - 0.16; i += 0.48) {
              let a = x - w / 2 + i;
              add(a, y, z + (s * d) / 2, 0.33, 0.46, 0.052, ink);
              add(
                a,
                y,
                z + s * (d / 2 + 0.031),
                0.238,
                0.36,
                0.024,
                rand() < 0.72 ? (rand() < 0.5 ? warm : "#ffb863") : "#50709c",
                cube,
                true,
              );
              add(a, y, z + s * (d / 2 + 0.05), 0.024, 0.38, 0.02, ink);
            }
            for (let j = 0.31; j < d - 0.1; j += 0.49)
              add(
                x + s * (w / 2 + 0.018),
                y,
                z - d / 2 + j,
                0.05,
                0.38,
                0.26,
                rand() < 0.61 ? warm : ink,
                cube,
                true,
              );
          }
          add(x, y - 0.32, z, w + 0.12, 0.072, d + 0.12, trim);
        }
        add(x, h, z, w + 0.24, 0.16, d + 0.22, trim);
        if (pitched) {
          for (let s of [-1, 1])
            add(
              x,
              h + 0.29,
              z + s * d * 0.25,
              w + 0.32,
              0.15,
              d * 0.59,
              roof,
              cube,
              false,
              0,
              0,
              s * 0.42,
            );
          add(x, h + 0.5, z, w + 0.36, 0.12, 0.17, ink);
        } else {
          add(x, h + 0.12, z, w + 0.18, 0.13, d + 0.16, roof);
          add(x - 0.5, h + 0.29, z, 0.68, 0.27, 0.61, "#8595ab");
        }
      }
      if (index === 0) {
        block(0, 0, 3.93, 2.12, 3, true);
        for (let s of [-1, 1]) block(s * 1.64, 0.36, 0.86, 2.33, 3, true);
        add(0, 2, 0.68, 1.27, 4, 1.27, "#bbc2dc");
        for (let y of [2.6, 3.85, 4.03])
          add(0, y, 0.68, 1.36, 0.13, 1.44, roof);
        add(
          0,
          4.61,
          0.68,
          1.88,
          1.23,
          1.88,
          roof,
          new T.ConeGeometry(0.5, 1, 4),
          false,
          Math.PI / 4,
        );
        add(0, 5.34, 0.68, 0.07, 0.43, 0.07, warm, cylinder, true);
        for (let i = 0; i < 4; i++) {
          let a = (i * Math.PI) / 2;
          for (let r of [0.72, 0.76])
            add(
              Math.sin(a) * r,
              3.31,
              0.68 + Math.cos(a) * r,
              r === 0.72 ? 0.91 : 0.74,
              0.035,
              r === 0.72 ? 0.91 : 0.74,
              r === 0.72 ? ink : warm,
              cylinder,
              true,
              a,
              0,
              Math.PI / 2,
            );
          for (let s of [-1, 1])
            add(
              Math.sin(a) * 0.81 + s * 0.08 * Math.cos(a),
              3.4,
              0.68 + Math.cos(a) * 0.81 - s * 0.08 * Math.sin(a),
              0.046,
              0.28,
              0.04,
              ink,
              cube,
              false,
              a,
              -s * 0.72,
            );
        }
        for (let x of [-0.56, -0.28, 0.28, 0.56])
          add(x, 0.78, 1.51, 0.12, 1.56, 0.14, trim, cylinder);
        add(0, 1.61, 1.42, 1.53, 0.19, 0.68, roof);
        add(0, 0.6, 1.33, 0.69, 1.16, 0.04, warm, cube, true);
      } else {
        block(
          0,
          0,
          3.53,
          2.18,
          [0, 3, 1, 4, 2][index],
          index === 3 || index === 4,
        );
        if (index === 1 || index === 4)
          for (let i = -3; i <= 3; i++)
            add(i * 0.48, 1.05, 1.19, 0.14, 2.1, 0.24, trim);
        add(0, 0.55, 1.17, 0.78, 1.06, 0.12, warm, cube, true);
        add(0, 1.17, 1.28, 1.36, 0.13, 0.63, roof);
      }
    }
    finish();
  }
  for (let i = -1; i < 8; i++) batch(i);
  return root;
}
