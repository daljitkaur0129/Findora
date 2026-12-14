import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  HashRouter,
  Link,
  NavLink,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { MotionConfig, motion } from "motion/react";
import {
  ArrowRight,
  Plus,
  Compass,
  MapPin,
  Search,
  CheckCheck,
  Menu,
  X,
  LayoutGrid,
  List,
  Bookmark,
} from "lucide-react";
import { useApp, places, models, date } from "./data";
import { Boundary, Cards, Campus } from "./common";
import Report from "./Report";
import { Details, Dashboard } from "./Personal";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/inter";
import "./style.css";
function Logo() {
  return (
    <Link to="/" className="logo">
      <svg width="39" height="42" viewBox="0 0 40 44" fill="none">
        <defs>
          <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#c7adff" />
            <stop offset="1" stopColor="#7751fa" />
          </linearGradient>
        </defs>
        <path
          d="M20 43C17 39 3 26 3 18a17 17 0 1134 0c0 8-14 21-17 25Z"
          fill="url(#lg)"
        />
        <circle cx="20" cy="18" r="10" fill="#111527" />
        <path d="M13 25l5-10 10-5-5 10Z" fill="#ab94ff" />
        <path d="M28 10l-5 10-5-5Z" fill="white" />
      </svg>
      Findora
    </Link>
  );
}
function Header() {
  const [menu, set] = useState(false),
    user = useApp((s) => s.data.user);
  return (
    <header
      onClick={(e) => {
        if ((e.target as Element).closest("a")) set(false);
      }}
    >
      <Logo />
      <nav className={menu ? "show" : ""}>
        {["Home", "Campus Map", "Browse Items", "Dashboard"].map((n, i) => (
          <NavLink key={n} to={["/", "/campus", "/browse", "/dashboard"][i]}>
            {n}
          </NavLink>
        ))}
      </nav>
      <div className="flex items-center gap-3">
        <Link to="/report" className="btn primary">
          <Plus />
          Report Item
        </Link>
        <Link
          to="/dashboard/settings"
          className="avatar"
          aria-label="Profile settings"
        >
          {user
            .split(" ")
            .map((x) => x[0])
            .join("")
            .slice(0, 2)}
        </Link>
        <button className="mobile" aria-label="Menu" onClick={() => set(!menu)}>
          {menu ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
function Home() {
  const { items, claims } = useApp((s) => s.data),
    active = items.filter((a) => claims[a.id]?.state !== "Reunited");
  return (
    <>
      <section className="hero">
        <div className="intro">
          <div className="eyebrow">
            <span />
            Campus Lost &amp; Found
          </div>
          <h1>
            Lost something?
            <br />
            <em>Let’s find it.</em>
          </h1>
          <p>
            Explore your campus in 3D, report lost or found items, and reconnect
            with your belongings.
          </p>
          <div className="actions">
            <Link className="btn primary" to="/report">
              <Plus />
              Report an Item
            </Link>
            <Link className="btn" to="/campus">
              <Compass />
              Explore Campus
            </Link>
          </div>
          <div className="legend">
            <span className="Lost" />
            Lost items
            <span className="Found" />
            Found items
          </div>
        </div>
        <Campus home />
      </section>
      <section className="section recent">
        <div className="between">
          <h2>Recently reported</h2>
          <Link className="accent" to="/browse">
            View all <ArrowRight />
          </Link>
        </div>
        <Cards items={active.slice(0, 4)} />
      </section>
      <section className="section">
        <h2>How it works</h2>
        <div className="steps">
          {[MapPin, Search, CheckCheck].map((Icon, i) => (
            <div key={i}>
              <Icon />
              <h3>
                {
                  [
                    "Report an item",
                    "Explore the campus",
                    "Reunite belongings",
                  ][i]
                }
              </h3>
              <p>
                {
                  [
                    "Describe your item and mark where you last saw it.",
                    "Search reports or visit locations on the 3D map.",
                    "Submit a demo claim and simulate the handoff.",
                  ][i]
                }
              </p>
            </div>
          ))}
        </div>
        <div className="stats">
          {[
            items.length,
            active.filter((a) => a.status === "Found").length,
            items.length - active.length,
          ].map((v, i) => (
            <div key={i}>
              <strong>{v}</strong>
              {["Total reports", "Found items available", "Reunited"][i]}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
function Browse() {
  const { items, saved, claims } = useApp((s) => s.data);
  const clear = {
    q: "",
    model: "",
    place: "",
    status: "",
    day: "",
    sort: "Newest",
    saved: false,
  };
  const [f, set] = useState(clear),
    [list, toggle] = useState(false);
  const filtered = items
    .filter(
      (a) =>
        (
          a.name +
          " " +
          a.desc +
          " " +
          a.color +
          " " +
          models[a.model] +
          " " +
          a.id
        )
          .toLowerCase()
          .includes(f.q.toLowerCase()) &&
        (!f.model || models[a.model] === f.model) &&
        (!f.place || places[a.place] === f.place) &&
        (!f.status ||
          (claims[a.id]?.state === "Reunited" ? "Reunited" : a.status) ===
            f.status) &&
        (!f.day || a.date === f.day) &&
        (!f.saved || saved.includes(a.id)),
    )
    .sort((a, b) =>
      f.sort === "Name"
        ? a.name.localeCompare(b.name)
        : a.date.localeCompare(b.date) * (f.sort === "Newest" ? -1 : 1),
    );
  return (
    <section className="page">
      <h2>Browse items</h2>
      <div className="filters">
        <label className="search">
          <Search />
          <input
            placeholder="Search by item, colour or ID"
            value={f.q}
            onChange={(e) => set({ ...f, q: e.target.value })}
          />
        </label>
        {(["model", "place", "status", "sort"] as const).map((k, i) => (
          <select
            key={k}
            aria-label={k}
            value={f[k]}
            onChange={(e) => set({ ...f, [k]: e.target.value })}
          >
            {i < 3 && (
              <option value="">
                {["All categories", "All locations", "All statuses"][i]}
              </option>
            )}
            {[
              models,
              places,
              ["Lost", "Found", "Reunited"],
              ["Newest", "Oldest", "Name"],
            ][i].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        ))}
        <input
          type="date"
          max={date()}
          aria-label="Report date"
          value={f.day}
          onChange={(e) => set({ ...f, day: e.target.value })}
        />
        <button
          aria-pressed={f.saved}
          onClick={() => set({ ...f, saved: !f.saved })}
        >
          <Bookmark />
          Saved
        </button>
        <button onClick={() => set(clear)}>Clear filters</button>
      </div>
      <div className="between">
        <p>{filtered.length} reports</p>
        <button onClick={() => toggle(!list)}>
          {list ? <LayoutGrid /> : <List />}
          {list ? "Grid" : "List"}
        </button>
      </div>
      <motion.div
        key={JSON.stringify(f)}
        initial={{ opacity: 0.5 }}
        animate={{ opacity: 1 }}
      >
        <Cards items={filtered} list={list} />
      </motion.div>
      {!filtered.length && (
        <p>No matching items. Try another search or clear filters.</p>
      )}
    </section>
  );
}
function App() {
  const { ready, error, toast } = useApp(),
    loc = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [loc.pathname]);
  if (!ready) return <div className="skeleton" />;
  return (
    <MotionConfig reducedMotion="user">
      <Header />
      {error && <div role="alert">{error}</div>}
      <main key={loc.pathname}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/campus" element={<Campus />} />
          <Route path="/browse" element={<Browse />} />
          <Route path="/report/:id?" element={<Report />} />
          <Route path="/item/:id" element={<Details />} />
          <Route path="/dashboard/:tab?" element={<Dashboard />} />
          <Route path="*" element={<Link to="/">Return home</Link>} />
        </Routes>
      </main>
      <footer>
        <Logo />
        <small>Frontend demo · Reports stay on this device</small>
        <Link to="/dashboard/settings">Settings</Link>
      </footer>
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </MotionConfig>
  );
}
createRoot(document.getElementById("root")!).render(
  <Boundary fallback={<a href="./">Reload Findora</a>}>
    <HashRouter>
      <App />
    </HashRouter>
  </Boundary>,
);
