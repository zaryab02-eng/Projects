import { useState } from "react";
import { signOut } from "firebase/auth";
import { doc, writeBatch, collection, getDocs } from "firebase/firestore";
import {
  ChevronDown,
  ChevronRight,
  Download,
  ExternalLink,
  Share,
  Tags,
  Globe,
  LogOut,
  UserRound,
} from "lucide-react";
import { auth, db, siteUrl, cloudinaryReady } from "../firebase";
import {
  products as sampleProducts,
  categories as defaultCategories,
} from "../data/products";
import { useSite } from "../lib/site";
import Categories from "./Categories";
import useInstall from "../lib/useInstall";
import { Spinner, Notice, friendlyError, useConfirm } from "./ui";

function Row({ icon: Icon, label, hint, onClick, href }) {
  const cls =
    "flex w-full border-b border-ink/10 hover:bg-paper items-center gap-3 px-4 py-3.5 text-left transition active:scale-[0.99]";
  const inner = (
    <>
      <Icon className="h-10 w-10 shrink-0 rounded-xl bg-mist p-2.5 text-brand-dark" />
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold">{label}</span>
        {hint && <span className="block text-xs text-ink/65">{hint}</span>}
      </span>
      <ChevronRight className="h-5 w-5 shrink-0 text-ink/40" />
    </>
  );
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {inner}
    </a>
  ) : (
    <button onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}

export default function Settings({ user, notify }) {
  const { canInstall, install, installed, isIOS } = useInstall();
  const { siteId, siteName, hasCustomCategories, categories, labels, options } =
    useSite();
  const [confirmNode, ask] = useConfirm();
  const [seeding, setSeeding] = useState(false);
  const [editCats, setEditCats] = useState(false);
  const [more, setMore] = useState(false);

  const seed = async () => {
    const snap = await getDocs(collection(db, "sites", siteId, "products"));
    if (snap.size > 0) {
      const yes = await ask(
        `You already have ${labels.products.many}. Loading the samples will ADD them to your list. Continue?`,
        { yes: "Yes, add samples", no: "Cancel", danger: false },
      );
      if (!yes) return;
    }
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      const base = Date.now();
      if (!hasCustomCategories)
        batch.set(
          doc(db, "sites", siteId),
          { categories: defaultCategories },
          { merge: true },
        );
      sampleProducts.forEach((p, i) => {
        batch.set(doc(db, "sites", siteId, "products", p.id), {
          ...p,
          visible: true,
          image: "",
          order: base + i,
        });
      });
      await batch.commit();
      notify("Samples added");
    } catch (e) {
      notify(friendlyError(e), "error");
    }
    setSeeding(false);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 pb-10 pt-5">
      <h1 className="text-2xl">Settings</h1>
      <section className="card overflow-hidden">
        <div className="flex items-center gap-3 bg-deep p-5 text-white">
          <Globe className="h-11 w-11 shrink-0 rounded-xl bg-white/10 p-2.5" />
          <div className="min-w-0">
            <p className="text-sm text-paper/80">Your website</p>
            <h2 className="break-words text-xl">{siteName}</h2>
          </div>
        </div>

        <Row
          icon={Tags}
          label="Categories"
          hint={`${categories.length} on your website`}
          onClick={() => setEditCats(true)}
        />

        {siteUrl && (
          <Row icon={ExternalLink} label="See my website" href={siteUrl} />
        )}
      </section>
      {!cloudinaryReady && (
        <Notice kind="error">
          Photo uploads are not set up yet. Please contact the person who made
          your website.
        </Notice>
      )}

      <h2 className="pt-2 text-lg">Account</h2>
      <div className="card p-4">
        <p className="flex items-center gap-2 text-sm text-ink/75">
          <UserRound size={17} /> Signed in as
        </p>
        <p className="mt-0.5 break-all text-[15px] font-semibold">
          {user.email}
        </p>
        <button
          onClick={() => signOut(auth)}
          className="btn-danger btn-sm mt-3 w-full"
        >
          <LogOut size={17} /> Sign out
        </button>
      </div>

      {/* Rarely needed things are tucked away here */}
      <div>
        <button
          onClick={() => setMore((m) => !m)}
          aria-expanded={more}
          className="flex w-full items-center justify-between px-1 py-3 font-bold text-ink/80"
        >
          More options
          <ChevronDown
            className={`h-5 w-5 transition ${more ? "rotate-180" : ""}`}
          />
        </button>

        {more && (
          <div className="space-y-3">
            <div className="card p-4">
              <h3 className="text-[15px]">Put this app on your phone</h3>
              {installed && (
                <p className="mt-1.5 text-sm text-ink/65">
                  It is already installed on this phone.
                </p>
              )}
              {!installed && canInstall && (
                <button
                  onClick={install}
                  className="btn-primary btn-sm mt-3 w-full"
                >
                  <Download className="h-4 w-4" /> Install app
                </button>
              )}
              {!installed && !canInstall && isIOS && (
                <p className="mt-1.5 text-sm text-ink/65">
                  On iPhone: tap <Share className="mx-1 inline h-4 w-4" /> Share
                  in Safari, then <b>Add to Home Screen</b>.
                </p>
              )}
              {!installed && !canInstall && !isIOS && (
                <p className="mt-1.5 text-sm text-ink/65">
                  In Chrome, open the ⋮ menu and tap <b>Install app</b> (or{" "}
                  <b>Add to Home screen</b>).
                </p>
              )}
            </div>

            {options.samples && (
              <div className="card p-4">
                <h3 className="text-[15px]">
                  Add sample {labels.products.many}
                </h3>
                <p className="mt-1.5 text-sm text-ink/65">
                  Adds a ready-made list that you can edit or delete.
                </p>
                <button
                  onClick={seed}
                  disabled={seeding}
                  className="btn-ghost btn-sm mt-3 w-full"
                >
                  {seeding ? <Spinner /> : "Add samples"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {editCats && (
        <Categories onClose={() => setEditCats(false)} notify={notify} />
      )}
      {confirmNode}
    </div>
  );
}
