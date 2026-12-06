import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { Package, Images, Wrench, Settings as Cog } from "lucide-react";
import { auth, firebaseReady } from "./firebase";
import Login from "./components/Login";
import Products from "./components/Products";
import Gallery from "./components/Gallery";
import Restorations from "./components/Restorations";
import Settings from "./components/Settings";
import { Spinner, useToast } from "./components/ui";
import { SiteProvider, useSite } from "./lib/site";

const TAB_IDS = ["products", "gallery", "restorations", "settings"];

function SetupNeeded() {
  return (
    <div className="flex min-h-full flex-col justify-center bg-ink p-8 text-paper">
      <h1 className="text-2xl">Almost there</h1>
      <p className="mt-3 text-paper/80">
        The Firebase details are missing. Copy{" "}
        <code className="rounded bg-white/10 px-1.5">.env.example</code> to{" "}
        <code className="rounded bg-white/10 px-1.5">.env</code>, fill in the
        values (README, section 4), then restart{" "}
        <code className="rounded bg-white/10 px-1.5">npm run dev</code>.
      </p>
    </div>
  );
}

function Shell({ user }) {
  const { siteName, features, labels } = useSite();

  // Only the sections this website really has, named the way the website names them
  const tabs = [
    { id: "products", label: labels.products.tab, Icon: Package },
    { id: "gallery", label: labels.gallery.tab, Icon: Images },
    ...(features.includes("restorations")
      ? [{ id: "restorations", label: labels.restorations.tab, Icon: Wrench }]
      : []),
    { id: "settings", label: "Settings", Icon: Cog },
  ];

  // Remember the tab, so a refresh keeps you where you were
  const [saved, setSaved] = useState(() => {
    try {
      const s = sessionStorage.getItem("storepilot-tab");
      return TAB_IDS.includes(s) ? s : "products";
    } catch {
      return "products";
    }
  });
  const tab = tabs.some((t) => t.id === saved) ? saved : "products";
  const setTab = (id) => {
    setSaved(id);
    try {
      sessionStorage.setItem("storepilot-tab", id);
    } catch {}
  };

  const [toastNode, notify] = useToast();
  const title = tabs.find((t) => t.id === tab)?.label || "";

  // Offline banner
  const [online, setOnline] = useState(() =>
    typeof navigator === "undefined" ? true : navigator.onLine !== false,
  );
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  return (
    <div className="flex h-full flex-col">
      <header className="safe-top border-b border-ink/10 bg-white">
        <div className="flex items-baseline justify-between gap-3 px-4 py-3">
          <h1 className="text-lg">{title}</h1>
          <p className="min-w-0 truncate text-xs font-medium text-ink/60">
            {siteName}
          </p>
        </div>
      </header>

      {!online && (
        <div
          role="alert"
          className="anim-fade bg-[#b4141a] px-4 py-2 text-center text-sm font-semibold text-white"
        >
          No internet. Saving and photo uploads need internet.
        </div>
      )}

      <main key={tab} className="anim-fade flex-1 overflow-y-auto">
        {tab === "products" && <Products notify={notify} />}
        {tab === "gallery" && <Gallery notify={notify} />}
        {tab === "restorations" && <Restorations notify={notify} />}
        {tab === "settings" && <Settings user={user} notify={notify} />}
      </main>

      <nav
        className="safe-bottom z-40 border-t border-ink/10 bg-white"
        aria-label="Sections"
      >
        <ul
          className={`grid ${tabs.length === 4 ? "grid-cols-4" : "grid-cols-3"}`}
        >
          {tabs.map(({ id, label, Icon }) => {
            const on = tab === id;
            return (
              <li key={id}>
                <button
                  onClick={() => setTab(id)}
                  aria-current={on ? "page" : undefined}
                  className={`flex w-full flex-col items-center gap-0.5 border-t-2 pb-2 pt-2 text-xs font-semibold transition ${
                    on
                      ? "border-brand-dark text-brand-dark"
                      : "border-transparent text-ink/60"
                  }`}
                >
                  <Icon className="h-6 w-6" strokeWidth={on ? 2.3 : 1.7} />
                  {label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      {toastNode}
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(undefined); // undefined = still checking

  useEffect(() => {
    if (!firebaseReady) return;
    return onAuthStateChanged(auth, (u) => setUser(u));
  }, []);

  if (!firebaseReady) return <SetupNeeded />;
  if (user === undefined) {
    return (
      <div className="flex h-full items-center justify-center bg-ink text-brand">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }
  if (!user) return <Login />;

  return (
    <SiteProvider key={user.uid} user={user}>
      <Shell user={user} />
    </SiteProvider>
  );
}
