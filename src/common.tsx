import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Bookmark,
  MapPin,
  Search,
  CheckCircle2,
  Plus,
  Minus,
  RotateCcw,
  Maximize,
  Minimize,
  Layers,
  Tags,
  PanelLeft,
  X,
  List,
  Box,
} from "lucide-react";
import { useApp, icons, places, models, type Item, type Point } from "./data";
import type { View } from "./Scene";
const Scene = lazy(() => import("./Scene")),
  Viewer = lazy(() => import("./Scene").then((m) => ({ default: m.Viewer })));
const webgl = !!document.createElement("canvas").getContext("webgl2");
export class Boundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
export function Thumb({
  item,
  force = false,
}: {
  item: Item;
  force?: boolean;
}) {
  const [url, set] = useState<string>();
  const Icon = icons[item.model],
    photo = !force && item.photos[0];
  useEffect(() => {
    if (webgl && !photo)
      import("./models")
        .then((m) => set(m.thumbnail(item)))
        .catch(() => set(undefined));
  }, [item.model, item.color, photo]);
  return photo || url ? (
    <img
      className={photo ? "photo" : "thumb"}
      src={photo || url}
      alt={models[item.model]}
    />
  ) : (
    <Icon size={44} />
  );
}
export function Spin({ item }: { item: Item }) {
  const fallback = <Thumb item={item} force />;
  return (
    <div className="viewer">
      {webgl ? (
        <Boundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <Viewer item={item} />
          </Suspense>
        </Boundary>
      ) : (
        fallback
      )}
    </div>
  );
}
export function Badge({ item }: { item: Item }) {
  const done = useApp((s) => s.data.claims[item.id]?.state === "Reunited");
  return (
    <span className={"badge " + (done ? "Found" : item.status)}>
      {done || item.status === "Found" ? <CheckCircle2 /> : <Search />}
      {done ? "Reunited" : item.status}
    </span>
  );
}
export function Save({ item, full = false }: { item: Item; full?: boolean }) {
  const {
      data: { saved },
      update,
    } = useApp(),
    on = saved.includes(item.id);
  return (
    <button
      aria-label="Save item"
      aria-pressed={on}
      className={full ? "" : "save"}
      onClick={() =>
        update(
          {
            saved: on
              ? saved.filter((x) => x !== item.id)
              : [item.id, ...saved],
          },
          on ? "Removed bookmark" : "Saved " + item.name,
        )
      }
    >
      <Bookmark fill={on ? "currentColor" : "none"} />
      {full && (on ? "Saved" : "Save item")}
    </button>
  );
}
export const format = (d: string) =>
  new Date(d + "T12:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
export function Cards({
  items,
  list = false,
}: {
  items: Item[];
  list?: boolean;
}) {
  return (
    <div className={list ? "cards rows" : "cards"}>
      {items.map((item) => (
        <article key={item.id}>
          <Link
            aria-label={"View details for " + item.name}
            to={"/item/" + item.id}
          >
            <div className={"art tone" + (item.model % 4)}>
              <Thumb item={item} />
              <Badge item={item} />
            </div>
            <div className="info">
              <h3>
                {item.name}
                <ArrowUpRight />
              </h3>
              <p>
                <MapPin />
                {places[item.place]}
              </p>
              <small>{format(item.date)}</small>
            </div>
          </Link>
          <Save item={item} />
        </article>
      ))}
    </div>
  );
}
export function Modal({
  close,
  children,
}: {
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} onCancel={close}>
      <button aria-label="Close" className="float-right" onClick={close}>
        <X />
      </button>
      {children}
    </dialog>
  );
}
export function Campus({
  home = false,
  draft,
  move,
  mini,
  items: given,
}: {
  home?: boolean;
  draft?: Item;
  move?: (p: Point, i: number) => void;
  mini?: Item;
  items?: Item[];
}) {
  const { items, claims } = useApp((s) => s.data),
    active = given ?? items.filter((a) => claims[a.id]?.state !== "Reunited");
  const [selected, select] = useState(mini?.place ?? -1),
    [labels, label] = useState(false),
    [open, toggle] = useState(false),
    [full, expand] = useState(false),
    [list, show] = useState(!webgl);
  const [view, set] = useState<View>({ mode: "iso", zoom: 1, seq: 0 });
  function pick(i: number) {
    select(i);
    toggle(false);
  }
  const [q, search] = useState("");
  const visible = active.filter(
    (a) =>
      (selected < 0 || a.place === selected) &&
      (a.name + " " + places[a.place]).toLowerCase().includes(q.toLowerCase()),
  );
  const locations = (
    <div className="locations">
      {places.map((p, i) => (
        <button key={p} onClick={() => pick(i)}>
          <MapPin />
          {p}
          <small>{active.filter((a) => a.place === i).length}</small>
        </button>
      ))}
    </div>
  );
  useEffect(() => {
    function exit(e: KeyboardEvent) {
      if (e.key === "Escape") expand(false);
    }
    window.addEventListener("keydown", exit);
    return () => window.removeEventListener("keydown", exit);
  }, []);
  const fallback =
    mini || draft ? (
      <p>
        <MapPin />
        {places[(mini || draft)!.place]}
      </p>
    ) : (
      locations
    );
  const controls = [
    [
      "Zoom in",
      Plus,
      () => set({ ...view, zoom: Math.min(4, view.zoom * 1.23) }),
    ],
    [
      "Zoom out",
      Minus,
      () => set({ ...view, zoom: Math.max(0.55, view.zoom / 1.23) }),
    ],
    [
      view.mode === "iso" ? "Top view" : "Isometric view",
      view.mode === "iso" ? Layers : Box,
      () => set({ ...view, mode: view.mode === "iso" ? "top" : "iso" }),
    ],
    [
      "Reset camera",
      RotateCcw,
      () => {
        pick(-1);
        set({ mode: "iso", zoom: 1, seq: view.seq + 1 });
      },
    ],
    ["Location labels", Tags, () => label(!labels)],
    ["Fullscreen", full ? Minimize : Maximize, () => expand(!full)],
  ] as const;
  return (
    <div
      className={
        "campus " +
        (home ? "heroScene " : mini ? "mini " : draft ? "placing " : "map ") +
        (full ? "expanded" : "")
      }
    >
      {!home && !mini && !draft && (
        <div className="mapnav">
          <button
            aria-label="Locations"
            onClick={() => {
              select(-1);
              toggle(!open);
            }}
          >
            <PanelLeft />
          </button>
          <label className="search">
            <Search />
            <input
              placeholder="Search campus"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          {webgl && (
            <button onClick={() => show(!list)}>
              {list ? <Box /> : <List />}
              {list ? "Map" : "List"}
            </button>
          )}
        </div>
      )}
      {list && !home && !draft && !mini ? (
        <div className="maplist">
          {selected >= 0 && (
            <button onClick={() => pick(-1)}>All locations</button>
          )}
          <Cards items={visible} list />
          {!visible.length && "No reports here"}
        </div>
      ) : webgl ? (
        <Boundary fallback={fallback}>
          <Suspense fallback={<div className="skeleton" />}>
            <Scene
              {...{ home, selected, select: pick, view, draft, move, labels }}
              mini={!!mini}
              items={mini ? [mini] : draft ? [] : visible}
            />
          </Suspense>
        </Boundary>
      ) : (
        fallback
      )}
      {!mini && !list && (
        <div className="tools">
          {controls.map(([name, Icon, click], i) =>
            draft && i >= 4 ? null : (
              <button
                key={name}
                title={name}
                aria-label={name}
                className={labels && i === 4 ? "active" : ""}
                onClick={click}
              >
                <Icon />
              </button>
            ),
          )}
        </div>
      )}
      {!draft &&
        !mini &&
        (open || (selected >= 0 && (!list || home)) || (q && !list)) && (
          <aside>
            <button
              aria-label="Close panel"
              className="float-right"
              onClick={() => {
                pick(-1);
                search("");
              }}
            >
              <X />
            </button>
            <h3>{open ? "Locations" : places[selected] || "Reports"}</h3>
            {open ? (
              locations
            ) : visible.length ? (
              <Cards list items={visible} />
            ) : (
              <p>No matching reports</p>
            )}
          </aside>
        )}
    </div>
  );
}
