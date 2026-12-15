import Icon from "../components/ui/Icon.jsx";
import { useEffect, useState } from "react";
import AppShell from "../components/layout/AppShell.jsx";
import BlacklistEntryCard from "../components/blacklist/BlacklistEntryCard.jsx";
import LoadingRows from "../components/ui/LoadingRows.jsx";
import Card from "../components/ui/Card.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import {
  subscribeToBlacklist,
  subscribeToMembers,
  removeFromBlacklist,
} from "../firebase/firestore.js";

export default function Blacklist() {
  const { gymId } = useAuth();
  const [entries, setEntries] = useState(null);
  const [members, setMembers] = useState([]);

  useEffect(() => {
    if (gymId) return subscribeToBlacklist(gymId, setEntries);
  }, [gymId]);
  useEffect(() => {
    if (gymId) return subscribeToMembers(gymId, setMembers);
  }, [gymId]);

  const memberMap = Object.fromEntries(members.map((m) => [m.id, m]));

  const handleRemove = async (entry) => {
    if (confirm("Remove this member from the blacklist?")) {
      await removeFromBlacklist(gymId, entry.memberId);
    }
  };

  return (
    <AppShell>
      <h1 className="font-display text-2xl sm:text-3xl mb-6">Blacklist</h1>
      {!entries ? (
        <LoadingRows />
      ) : entries.length === 0 ? (
        <Card className="px-5 py-12 text-center text-ink-500 text-sm">
          <Icon name="ban" size={32} className="mx-auto text-copper-400 mb-3" />
          No blacklisted members. Blacklist entries are added from a member&apos;s
          profile page.
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {entries.map((e) => (
            <BlacklistEntryCard
              key={e.id}
              entry={e}
              member={memberMap[e.memberId]}
              onRemove={handleRemove}
            />
          ))}
        </div>
      )}
    </AppShell>
  );
}
