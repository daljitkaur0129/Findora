import { create } from "zustand";
import {
  Backpack,
  Smartphone,
  Wallet,
  BottleWine,
  Headphones,
  KeyRound,
  Laptop,
  Notebook,
  IdCard,
  Umbrella,
  Watch,
  Calculator,
} from "lucide-react";
export const icons = [
  Backpack,
  Smartphone,
  Wallet,
  BottleWine,
  Headphones,
  KeyRound,
  Laptop,
  Notebook,
  IdCard,
  Umbrella,
  Watch,
  Calculator,
];
export const models = [
  "Backpack",
  "Smartphone",
  "Wallet",
  "Water bottle",
  "Headphones",
  "Keys",
  "Laptop",
  "Notebook",
  "ID card",
  "Umbrella",
  "Watch",
  "Calculator",
];
export const places = [
  "Clock Hall",
  "Library",
  "Cafeteria",
  "Oak Hostel",
  "Auditorium",
  "Sports Ground",
  "Parking",
  "Main Gate",
];
export type Point = [number, number, number];
export const centers: Point[] = [
  [0, 0, -2],
  [-5, 0, 0],
  [4.9, 0, 0],
  [-5, 0, -4.3],
  [5, 0, -4.3],
  [4.9, 0, 4.2],
  [-5, 0, 4.3],
  [0, 0, 5.8],
];
export function doorstep(p: number): Point {
  const [x, , z] = centers[p];
  return [x, 0.05, z + (p < 5 ? 1.7 : 0)];
}
export function date(days = 0) {
  let d = new Date();
  d.setDate(d.getDate() - days);
  return new Date(+d - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
export type Item = {
  id: string;
  name: string;
  color: string;
  desc: string;
  date: string;
  model: number;
  place: number;
  pos: Point;
  angle: number;
  status: "Lost" | "Found";
  photos: string[];
  mine: boolean;
};
export const blank = (): Item => ({
  id: "",
  name: "",
  color: "",
  desc: "",
  date: date(),
  model: 0,
  place: 0,
  pos: doorstep(0),
  angle: 0,
  status: "Lost",
  photos: [],
  mine: true,
});
export type Claim = {
  state: "Pending" | "Approved" | "Rejected" | "Reunited";
  answers: string[];
};
export type Data = {
  items: Item[];
  saved: string[];
  claims: Record<string, Claim>;
  user: string;
  alerts: boolean;
  activity: string[];
};
export function seed(): Data {
  const names = [
    "Midnight backpack",
    "Silver headphones",
    "Blue water bottle",
    "Brown leather wallet",
    "Graphite phone",
    "Brass keys",
    "Silver laptop",
    "Lavender notebook",
    "Blue student ID",
    "Red umbrella",
    "Black sports watch",
    "Grey calculator",
    "Olive hiking pack",
    "White headphones",
    "Mint flask",
    "Black card holder",
    "Pink smartphone",
    "Silver locker keys",
    "Grey ultrabook",
    "Green journal",
    "Purple lab pass",
    "Blue umbrella",
    "Rose gold watch",
    "Black calculator",
    "Navy daypack",
    "Black headphones",
    "Orange bottle",
    "Tan wallet",
    "White phone",
    "Gold bike key",
    "Black laptop",
    "Yellow sketchbook",
  ];
  const items = names.map((name, i): Item => {
    const model = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9, 10, 11][i % 12],
      place = [1, 5, 0, 4, 7, 2, 3, 6][(i + Math.floor(i / 8) * 3) % 8];
    const pos = doorstep(place);
    pos[0] += (Math.floor(i / 8) - 1.5) * 0.56;
    return {
      ...blank(),
      id: "FD-" + (8432 - i),
      name,
      model,
      place,
      pos,
      mine: i === 8 || i === 11 || i === 16,
      date: date(Math.floor(i * 0.68)),
      color: name.split(" ")[0],
      status: i % 2 ? "Found" : "Lost",
      desc:
        [
          "Front zip pocket and a small fabric patch.",
          "Clear case with a sticker on the back.",
          "Folded with a stitched edge.",
          "Insulated with a loop on the lid.",
          "Over-ear with padded ear cups.",
          "On a split ring with a small charm.",
          "Slim case with a scratch by the hinge.",
          "Hardcover with a ribbon bookmark.",
          "Plastic card in a clear sleeve.",
          "Compact with a curved handle.",
          "Round face with a soft strap.",
          "Scientific model with a sliding cover.",
        ][model] +
        " " +
        [
          "Near the main doors.",
          "Beside the walkway.",
          "Near the benches.",
          "By the entrance.",
        ][Math.floor(i / 8)],
    };
  });
  return {
    items,
    saved: [],
    claims: { "FD-8416": { state: "Reunited", answers: [] } },
    user: "Alex Morgan",
    alerts: true,
    activity: ["Demo reports added"],
  };
}
type Store = {
  data: Data;
  ready: boolean;
  error: string;
  toast: string;
  update: (patch: Partial<Data>, event?: string) => void;
};
let db: IDBDatabase, timer: number;
export const useApp = create<Store>((set, get) => ({
  data: seed(),
  ready: false,
  error: "",
  toast: "",
  update: (patch, event) => {
    const data = { ...get().data, ...patch };
    if (event) data.activity = [event, ...data.activity].slice(0, 40);
    set({ data });
    if (event && data.alerts) notify(event);
    try {
      const tx = db.transaction("app", "readwrite");
      tx.onabort = fail;
      tx.objectStore("app").put(data, 1);
    } catch {
      fail();
    }
  },
}));
export function notify(toast: string) {
  clearTimeout(timer);
  useApp.setState({ toast });
  timer = window.setTimeout(() => useApp.setState({ toast: "" }), 2800);
}
function fail() {
  useApp.setState({
    error: "Device storage unavailable. Changes may not persist.",
    ready: true,
  });
}
const req = indexedDB.open("findora", 1);
req.onupgradeneeded = () => req.result.createObjectStore("app");
req.onerror = fail;
req.onsuccess = () => {
  db = req.result;
  const read = db.transaction("app").objectStore("app").get(1);
  read.onerror = fail;
  read.onsuccess = () => {
    useApp.setState({ ready: true, data: read.result ?? seed() });
    if (!read.result) useApp.getState().update({});
  };
};
export const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
