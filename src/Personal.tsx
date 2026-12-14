import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, MapPin, CheckCircle2 } from "lucide-react";
import { useApp, seed, places, models, type Claim, type Item } from "./data";
import { Badge, Cards, Campus, Spin, Save, Modal, format } from "./common";
function ClaimPanel({ item }: { item: Item }) {
  const { data, update } = useApp(),
    [open, show] = useState(false),
    claim = data.claims[item.id];
  function decide(state: Claim["state"], answers = claim.answers) {
    update(
      { claims: { ...data.claims, [item.id]: { state, answers } } },
      item.name + " · " + state,
    );
    show(false);
  }
  return (
    <div className="claim">
      <small>Demo mode · Local simulation</small>
      {claim && <h3>Claim · {claim.state}</h3>}
      {claim?.answers.map((v, i) => (
        <p key={i}>{v}</p>
      ))}
      <div className="actions">
        {(!claim || claim.state === "Rejected") && (
          <button className="primary" onClick={() => show(true)}>
            Claim item
          </button>
        )}
        {claim?.state === "Pending" && (
          <>
            <button onClick={() => decide("Approved")}>Approve</button>
            <button onClick={() => decide("Rejected")}>Reject</button>
          </>
        )}
        {claim?.state === "Approved" && (
          <button onClick={() => decide("Reunited")}>
            <CheckCircle2 />
            Mark reunited
          </button>
        )}
      </div>
      {open && (
        <Modal close={() => show(false)}>
          <h2>Claim item</h2>
          <p>
            Demo mode. Use fictional details only. Leave out personal or
            sensitive information.
          </p>
          <form
            className="fields"
            onSubmit={(e) => {
              e.preventDefault();
              decide(
                "Pending",
                Array.from(new FormData(e.currentTarget).values()).map(String),
              );
            }}
          >
            {[
              "Identifying details",
              "Distinguishing characteristics",
              "Additional information (optional)",
            ].map((k, i) => (
              <label key={k}>
                {k}
                <input
                  name={k}
                  maxLength={160}
                  required={i < 2}
                  pattern={i < 2 ? ".*\\S.*" : undefined}
                />
              </label>
            ))}
            <button className="primary">Submit claim</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
export function Details() {
  const { id } = useParams(),
    { data, update } = useApp(),
    nav = useNavigate(),
    item = data.items.find((a) => a.id === id);
  const [picture, set] = useState(-1);
  if (!item)
    return (
      <Link className="btn" to="/browse">
        Report unavailable · Browse items
      </Link>
    );
  function remove() {
    if (!item || !confirm("Delete this report and its local claim?")) return;
    const claims = { ...data.claims };
    delete claims[item.id];
    update(
      {
        claims,
        items: data.items.filter((a) => a !== item),
        saved: data.saved.filter((v) => v !== id),
      },
      "Deleted " + item.name,
    );
    nav("/dashboard");
  }
  return (
    <section className="page">
      <Link className="accent" to="/browse">
        <ArrowLeft />
        Browse items
      </Link>
      <div className="detail">
        <div>
          {picture < 0 ? (
            <Spin item={item} />
          ) : (
            <div className="viewer">
              <img src={item.photos[picture]} alt={item.name} />
            </div>
          )}
          <div className="actions">
            <button onClick={() => set(-1)}>360° view</button>
            {item.photos.map((url, i) => (
              <button key={i} onClick={() => set(i)}>
                <img width={55} alt={"Photo " + (i + 1)} src={url} />
              </button>
            ))}
          </div>
          <Campus mini={item} />
        </div>
        <div className="panel">
          <Badge item={item} />
          <h2>{item.name}</h2>
          <small>
            {item.id} · {format(item.date)}
          </small>
          <p>
            {models[item.model]} · {item.color}
          </p>
          <p>{item.desc}</p>
          <p>
            <MapPin />
            {places[item.place]}
          </p>
          <div className="actions">
            <Save item={item} full />
            {item.mine && (
              <>
                <Link className="btn" to={"/report/" + id}>
                  Edit / move
                </Link>
                <button onClick={remove}>Remove</button>
              </>
            )}
          </div>
          <ClaimPanel item={item} />
        </div>
      </div>
      <h2>Similar reports</h2>
      <Cards
        items={data.items
          .filter(
            (a) =>
              a !== item && (a.model === item.model || a.place === item.place),
          )
          .slice(0, 4)}
      />
    </section>
  );
}
const tabs = [
  "Reports",
  "Lost",
  "Found",
  "Saved",
  "Claims",
  "Recovered",
  "Activity",
  "Settings",
];
export function Dashboard() {
  const { tab = "reports" } = useParams(),
    { data, update } = useApp(),
    [user, set] = useState(data.user);
  const mine = data.items.filter((a) => a.mine);
  const sets = [
    mine,
    mine.filter((a) => a.status === "Lost"),
    mine.filter((a) => a.status === "Found"),
    data.items.filter((a) => data.saved.includes(a.id)),
    data.items.filter((a) => data.claims[a.id]),
    data.items.filter((a) => data.claims[a.id]?.state === "Reunited"),
  ];
  const i = Math.max(
    0,
    tabs.findIndex((t) => t.toLowerCase() === tab),
  );
  return (
    <section className="page">
      <h2>{data.user}’s dashboard</h2>
      <div className="chart">
        {sets.slice(0, 6).map((arr, n) => (
          <Link key={n} to={"/dashboard/" + tabs[n].toLowerCase()}>
            {tabs[n]} · {arr.length}
            <div
              style={{
                width:
                  (100 * arr.length) /
                    Math.max(1, ...sets.map((s) => s.length)) +
                  "%",
              }}
            />
          </Link>
        ))}
      </div>
      <div className="actions tabs">
        {tabs.map((t, n) => (
          <Link
            className={"btn " + (i === n ? "active" : "")}
            key={t}
            to={"/dashboard/" + t.toLowerCase()}
          >
            {t}
          </Link>
        ))}
      </div>
      {i === 7 ? (
        <div className="fields panel">
          <label>
            Display name
            <input
              value={user}
              maxLength={32}
              onChange={(e) => set(e.target.value)}
            />
          </label>
          <button
            disabled={!user.trim()}
            onClick={() => update({ user: user.trim() }, "Profile updated")}
          >
            Save profile
          </button>
          <label>
            <input
              type="checkbox"
              checked={data.alerts}
              onChange={() => update({ alerts: !data.alerts })}
            />{" "}
            Show activity notifications
          </label>
          <p>Frontend demo. All data is stored in this browser.</p>
          <button
            onClick={() => {
              if (
                confirm(
                  "Permanently replace all local reports, photos, claims and preferences with demo data?",
                )
              ) {
                const fresh = seed();
                update(fresh);
                set(fresh.user);
              }
            }}
          >
            Reset demo data
          </button>
        </div>
      ) : i === 6 ? (
        data.activity.map((event, k) => <p key={k}>{event}</p>)
      ) : !sets[i].length ? (
        <p>
          No items here yet.{" "}
          <Link className="accent" to="/browse">
            Browse items
          </Link>
        </p>
      ) : i === 4 ? (
        sets[i].map((a) => (
          <div key={a.id} className="panel">
            <Link className="accent" to={"/item/" + a.id}>
              {a.name}
            </Link>
            <ClaimPanel item={a} />
          </div>
        ))
      ) : (
        <Cards items={sets[i]} />
      )}
    </section>
  );
}
