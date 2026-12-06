import { doc, writeBatch } from "firebase/firestore";
import { db } from "../firebase";
import { friendlyError } from "../components/ui";

const SIZE = 400;

async function run(items, fn) {
  for (let i = 0; i < items.length; i += SIZE) {
    const batch = writeBatch(db);
    items.slice(i, i + SIZE).forEach((it) => fn(batch, it));
    await batch.commit();
  }
}

const ref = (siteId, col, id) => doc(db, "sites", siteId, col, id);
const stripId = ({ id: _id, ...data }) => data;

export function deleteMany(siteId, col, items) {
  return run(items, (b, it) => b.delete(ref(siteId, col, it.id)));
}

export function restoreMany(siteId, col, items) {
  return run(items, (b, it) => b.set(ref(siteId, col, it.id), stripId(it)));
}

export function setVisibleMany(siteId, col, items, visible) {
  return run(items, (b, it) => b.update(ref(siteId, col, it.id), { visible }));
}

/** Deletes, then shows a message with an Undo button that puts everything back. */
export async function deleteWithUndo({ siteId, col, items, notify, message }) {
  await deleteMany(siteId, col, items);
  notify(message, "ok", {
    label: "Undo",
    onClick: async () => {
      try {
        await restoreMany(siteId, col, items);
        notify("Restored");
      } catch (e) {
        notify(friendlyError(e), "error");
      }
    },
  });
}
