import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Search,
  CheckCircle2,
  Undo2,
  RotateCw,
  Upload,
  X,
} from "lucide-react";
import {
  blank,
  useApp,
  date,
  models,
  places,
  doorstep,
  type Item,
  type Point,
} from "./data";
import { Campus, Thumb, Badge, format, Spin } from "./common";
const steps = [
  "What happened?",
  "Choose an object",
  "Item details",
  "Add photos",
  "Place your item",
  "Review report",
];
function read(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
export default function Report() {
  const { id } = useParams(),
    { data, update } = useApp(),
    original = data.items.find((a) => a.id === id && a.mine);
  const [item, set] = useState(original || blank()),
    [step, go] = useState(original ? 4 : 0),
    [error, warn] = useState(""),
    [prev, undo] = useState<Item>(),
    [busy, wait] = useState(false);
  function patch(changes: Partial<Item>) {
    set({ ...item, ...changes });
    warn("");
  }
  function move(pos: Point, place: number) {
    undo(item);
    patch({ pos, place });
  }
  async function upload(files: FileList | null) {
    if (!files?.length || busy) return;
    if (
      files.length + item.photos.length > 4 ||
      Array.from(files).some(
        (f) => !/^image\/(png|jpeg|webp)$/.test(f.type) || f.size > 3000000,
      )
    ) {
      warn("Choose up to four JPG, PNG or WebP photos under 3 MB each.");
      return;
    }
    wait(true);
    try {
      const photos = await Promise.all(Array.from(files).map(read));
      patch({ photos: item.photos.concat(photos) });
    } catch {
      warn("Unable to read that file.");
    } finally {
      wait(false);
    }
  }
  function next() {
    if (
      step === 2 &&
      (!item.name.trim() ||
        !item.color.trim() ||
        !item.desc.trim() ||
        !item.date ||
        item.date > date())
    ) {
      warn("Complete every field and choose today or an earlier date.");
      return;
    }
    if (step === 5) {
      const report = {
        ...item,
        id: item.id || "FD-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
      };
      update(
        {
          items: original
            ? data.items.map((a) => (a.id === id ? report : a))
            : [report, ...data.items],
        },
        (original ? "Updated " : "Reported ") + report.name,
      );
      set(report);
    }
    go(step + 1);
    warn("");
  }
  if (id && !original)
    return <Link to="/dashboard">Report unavailable · Dashboard</Link>;
  if (step === 6)
    return (
      <section className="page panel success">
        <CheckCircle2 size={56} />
        <h2>Report {original ? "updated" : "submitted"}</h2>
        <p>{item.id} · Local device demo</p>
        <Link className="btn primary" to={"/item/" + item.id}>
          View report
          <ArrowRight />
        </Link>
      </section>
    );
  return (
    <section className={"page panel report step" + step}>
      <div className="between">
        <small>Report an item · Step {step + 1} of 6</small>
        <Link to={original ? "/item/" + id : "/"}>Cancel</Link>
      </div>
      <progress value={step + 1} max={6} />
      <h2>{steps[step]}</h2>
      {step === 0 && (
        <div className="choices">
          {(["Lost", "Found"] as const).map((s) => (
            <button
              key={s}
              className={s}
              aria-pressed={item.status === s}
              onClick={() => patch({ status: s })}
            >
              {s === "Lost" ? <Search /> : <CheckCircle2 />}I {s.toLowerCase()}{" "}
              an item
            </button>
          ))}
        </div>
      )}
      {step === 1 && (
        <div className="library">
          <Spin item={item} />
          <div className="objects">
            {models.map((name, model) => (
              <button
                key={name}
                aria-pressed={model === item.model}
                onClick={() => patch({ model })}
              >
                <Thumb item={{ ...item, model }} force />
                {name}
              </button>
            ))}
          </div>
        </div>
      )}
      {step === 2 && (
        <div className="fields">
          {(["name", "color", "desc", "date"] as const).map((k, i) => (
            <label key={k}>
              {
                [
                  "Item name",
                  "Colour",
                  "Description",
                  "Date " + item.status.toLowerCase(),
                ][i]
              }
              {k === "desc" ? (
                <textarea
                  maxLength={600}
                  value={item.desc}
                  onChange={(e) => patch({ desc: e.target.value })}
                />
              ) : (
                <input
                  type={i === 3 ? "date" : "text"}
                  max={date()}
                  maxLength={i ? 32 : 70}
                  value={item[k]}
                  onChange={(e) => patch({ [k]: e.target.value })}
                />
              )}
            </label>
          ))}
        </div>
      )}
      {step === 3 && (
        <>
          <label
            className="drop"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              upload(e.dataTransfer.files);
            }}
          >
            <Upload />
            Drop photos or choose files · Optional
            <small>Up to 4 images, 3 MB each</small>
            <input
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp"
              disabled={busy}
              onChange={(e) => upload(e.target.files)}
            />
          </label>
          <div className="actions">
            {item.photos.map((url, i) => (
              <button
                key={i}
                disabled={busy}
                aria-label="Remove photo"
                onClick={() =>
                  patch({ photos: item.photos.filter((_, n) => n !== i) })
                }
              >
                <img width="90" src={url} />
                <X />
              </button>
            ))}
          </div>
        </>
      )}
      {step === 4 && (
        <>
          <p>
            Drag the object, tap the map or choose a location below. Drag the
            map to orbit.
          </p>
          <Campus draft={item} move={move} />
          <div className="actions">
            <select
              aria-label="Campus location"
              value={item.place}
              onChange={(e) => move(doorstep(+e.target.value), +e.target.value)}
            >
              {places.map((p, i) => (
                <option key={p} value={i}>
                  {p}
                </option>
              ))}
            </select>
            <button
              onClick={() => {
                undo(item);
                patch({ angle: item.angle + Math.PI / 4 });
              }}
            >
              <RotateCw />
              Rotate
            </button>
            <button
              disabled={!prev}
              onClick={() => {
                if (prev) set(prev);
                undo(undefined);
              }}
            >
              <Undo2 />
              Undo
            </button>
          </div>
        </>
      )}
      {step === 5 && (
        <>
          <Badge item={item} />
          <div className="review">
            <Thumb item={item} />
            <div>
              <h3>{item.name}</h3>
              <p>
                {item.color} · {models[item.model]} · {places[item.place]}
              </p>
              <p>{item.desc}</p>
              <small>
                {format(item.date)} · {item.photos.length} photos
              </small>
            </div>
          </div>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <div className="between bottom">
        <button
          disabled={!step || busy}
          onClick={() => {
            go(step - 1);
            warn("");
          }}
        >
          <ArrowLeft />
          Back
        </button>
        <button disabled={busy} className="primary" onClick={next}>
          {step === 5
            ? "Submit report"
            : step === 4
              ? "Confirm placement"
              : "Next"}
          <ArrowRight />
        </button>
      </div>
    </section>
  );
}
