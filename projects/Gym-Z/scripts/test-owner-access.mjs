// Use only the loopback emulator. Load the real app helpers with a fake config.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { initializeApp, deleteApp } from "firebase/app";
import {
  connectFirestoreEmulator,
  getFirestore,
  doc,
  getDoc,
  getDocs,
  collection,
  setDoc,
  updateDoc,
  deleteDoc,
  deleteField,
  disableNetwork,
  enableNetwork,
  terminate,
  waitForPendingWrites,
} from "firebase/firestore";
import { build } from "esbuild";

const projectId = "demo-gym-z";
const host = "127.0.0.1:8799";
const base = "http://" + host;
const emulator = async (path, options, retry = true) => {
  const response = await fetch(base + path, options);
  if (retry && response.status === 499 && options.method === "DELETE")
    return emulator(path, options, false);
  if (!response.ok) throw new Error(await response.text());
};
const bundle = await build({
  entryPoints: ["src/firebase/firestore.js"],
  bundle: true,
  write: false,
  format: "esm",
  platform: "node",
  packages: "external",
  plugins: [
    {
      name: "fake-config",
      setup(builder) {
        builder.onLoad({ filter: /firebase\/config.js$/ }, () => ({
          contents: "export const db = globalThis.testDb;",
        }));
      },
    },
  ],
});
const apps = [];
async function client(uid) {
  const app = initializeApp({ projectId, apiKey: "fake" }, uid || "guest");
  const db = getFirestore(app);
  connectFirestoreEmulator(
    db,
    "127.0.0.1",
    8799,
    uid ? { mockUserToken: { sub: uid } } : {},
  );
  apps.push({ app, db });
  globalThis.testDb = db;
  const source = bundle.outputFiles[0].text.replaceAll(
    '"firebase/firestore"',
    JSON.stringify(import.meta.resolve("firebase/firestore")),
  );
  return {
    db,
    ...(await import(
      "data:text/javascript;base64," +
        Buffer.from(source).toString("base64") +
        "#" +
        app.name
    )),
  };
}
const denied = (p) => assert.rejects(p, (e) => e.code === "permission-denied");
const data = {
  gymName: "Test",
  city: "City",
  state: "State",
  activeMemberCount: 20,
};
const profile = {
  ...data,
  phone: "fake",
  ownerEmail: "fake@example.invalid",
  shortAddress: "private",
};
const member = {
  planName: "Basic",
  membershipFee: 5,
  joiningDate: "2026-01-01",
  expiryDate: "2026-02-01",
};
const rules = async (file) =>
  emulator("/emulator/v1/projects/" + projectId + ":securityRules", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      rules: {
        files: [
          { name: "firestore.rules", content: await readFile(file, "utf8") },
        ],
      },
    }),
  });
try {
  await emulator(
    "/emulator/v1/projects/" + projectId + "/databases/(default)/documents",
    { method: "DELETE" },
  );
  await rules("firestore.rules");
  const guest = await client(),
    a = await client("alice"),
    b = await client("bob");
  const fresh = await client("fresh"),
    legacy = await client("legacy");
  // Seed old records through the local emulator only.
  const documents =
    "/v1/projects/" + projectId + "/databases/(default)/documents/";
  const headers = {
    Authorization: "Bearer owner",
    "Content-Type": "application/json",
  };
  async function seed(path, fields) {
    await emulator(documents + path, {
      method: "PATCH",
      headers,
      body: JSON.stringify({
        fields: Object.fromEntries(
          Object.entries(fields).map(([key, value]) => [
            key,
            typeof value === "number"
              ? { integerValue: value }
              : { stringValue: value },
          ]),
        ),
      }),
    });
  }
  await seed("gyms/a", { ...profile, ownerUid: "alice" });
  await seed("gyms/b", { ...profile, ownerUid: "bob", activeMemberCount: 72 });
  await seed("gyms/legacy", profile);
  await seed("gymRankings/b", data);
  const retired = async () =>
    (await fetch(base + documents + "gymRankings/b", { headers })).json();
  const before = await retired();
  assert.equal(before.fields.gymName.stringValue, "Test");

  for (const [owner, uid, id] of [
    [a, "alice", "a"],
    [b, "bob", "b"],
    [legacy, "legacy", "legacy"],
  ]) {
    assert.equal((await owner.getOwnerPrimaryGym(uid)).id, id);
    assert.deepEqual(
      (await owner.listOwnerGyms(uid)).map((g) => g.id),
      [id],
    );
    assert.equal((await owner.getGym(id)).phone, "fake");
    await getDocs(collection(owner.db, "gyms", id, "members"));
  }
  for (const who of [guest, a, b, legacy, fresh]) {
    const ref = doc(who.db, "gymRankings/b");
    await denied(getDoc(ref));
    await denied(getDocs(collection(who.db, "gymRankings")));
    await denied(setDoc(doc(who.db, "gymRankings/new"), data));
    await denied(updateDoc(ref, { city: "Other" }));
    await denied(deleteDoc(ref));
    await denied(getDocs(collection(who.db, "gyms")));
    for (const [owner, id] of [
      [a, "a"],
      [b, "b"],
      [legacy, "legacy"],
    ]) {
      if (who === owner) continue;
      const gym = doc(who.db, "gyms", id);
      await denied(getDoc(gym));
      await denied(updateDoc(gym, { ownerUid: who.db.app.name }));
      await denied(deleteDoc(gym));
      await denied(getDocs(collection(gym, "members")));
    }
  }
  await denied(setDoc(doc(a.db, "gyms/forged"), { ownerUid: "bob" }));
  await denied(updateDoc(doc(a.db, "gyms/a"), { ownerUid: "bob" }));
  await denied(updateDoc(doc(a.db, "gyms/a"), { ownerUid: deleteField() }));
  await denied(updateDoc(doc(legacy.db, "gyms/legacy"), { ownerUid: "bob" }));
  await legacy.updateGym("legacy", { city: "Old" });
  await legacy.addMember("legacy", member);
  await legacy.updateGym("legacy", { ownerUid: "legacy" });
  await denied(
    updateDoc(doc(legacy.db, "gyms/legacy"), { ownerUid: deleteField() }),
  );
  assert.equal((await legacy.getGym("legacy")).activeMemberCount, 21);
  console.log(
    "PASS private lookups, isolation, immutable ownership, legacy access and retired collection denial",
  );

  assert.equal(await fresh.getOwnerPrimaryGym("fresh"), null);
  assert.deepEqual(await fresh.listOwnerGyms("fresh"), []);
  const created = await fresh.createGymDoc("fresh", {
    ...profile,
    activeMemberCount: 0,
  });
  assert.equal((await fresh.getOwnerPrimaryGym("fresh")).id, created.id);
  await fresh.updateGym(created.id, { city: "Changed" });
  assert.equal((await fresh.getGym(created.id)).city, "Changed");
  await fresh.deleteGym(created.id, "fresh");
  assert.equal(await fresh.getOwnerPrimaryGym("fresh"), null);
  console.log("PASS new owner, gym create, edit, delete without ranking");

  const m = await a.addMember("a", member);
  assert.equal((await a.getGym("a")).activeMemberCount, 21);
  await a.renewExpiredMembership("a", m.id, member, {
    name: "Plus",
    durationDays: 30,
    fee: 10,
  });
  assert.equal((await getDoc(m)).data().lifetimeAmountPaid, 15);
  assert.equal((await a.getMemberRenewals("a", m.id)).length, 2);
  for (const who of [guest, b]) {
    await denied(getDoc(doc(who.db, m.path)));
    await denied(updateDoc(doc(who.db, m.path), { phone: "fake" }));
    await denied(getDocs(collection(who.db, m.path + "/renewals")));
  }
  await a.deleteMember("a", m.id);
  await a.deleteMember("a", m.id);
  assert.equal((await getDoc(m)).exists(), false);
  assert.equal((await a.getGym("a")).activeMemberCount, 20);
  console.log(
    "PASS member add, renewal, nested isolation, removal and duplicate removal",
  );

  Object.defineProperty(navigator, "onLine", {
    value: false,
    configurable: true,
  });
  await disableNetwork(a.db);
  const queued = await a.addMember("a", member);
  Object.defineProperty(navigator, "onLine", {
    value: true,
    configurable: true,
  });
  await enableNetwork(a.db);
  await waitForPendingWrites(a.db);
  assert.equal((await getDoc(queued)).exists(), true);
  const synced = await a.getGym("a");
  assert.equal(synced.activeMemberCount, 21);
  assert.ok(!("rankingPending" in synced));
  console.log("PASS offline queue and reconnect");

  await Promise.all([b.addMember("b", member), b.addMember("b", member)]);
  assert.equal((await b.getGym("b")).activeMemberCount, 74);
  await b.updateGym("b", { gymName: "Updated" });
  await b.deleteGym("b", "bob");
  assert.equal(await b.getOwnerPrimaryGym("bob"), null);
  assert.deepEqual(await retired(), before);
  console.log(
    "PASS concurrent member adds, gym deletion with children, old ranking untouched",
  );
} finally {
  for (const { app, db } of apps) {
    await terminate(db);
    await deleteApp(app);
  }
}
