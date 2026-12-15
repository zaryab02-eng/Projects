import Card from "../ui/Card.jsx";

const MEMBER_COUNT_CAP = 20;

// Shows the real count up to 20, then "20+" so exact sizes stay private.
function formatMemberCount(count) {
  const n = count || 0;
  return n > MEMBER_COUNT_CAP ? `${MEMBER_COUNT_CAP}+` : n;
}

export default function GymRankCard({ gym, rank }) {
  return (
    <Card className="p-4 sm:p-5 flex items-center gap-3 sm:gap-5">
      <div className={`h-11 w-11 rounded-2xl flex items-center justify-center font-mono font-semibold shrink-0 ${rank === 1 ? "bg-copper-600 text-white" : rank <= 3 ? "bg-copper-500/10 text-copper-400" : "bg-ink-900 text-ink-300"}`}>
        #{rank}
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-display text-base truncate">{gym.gymName}</h4>
        <p className="text-xs text-ink-500 mt-0.5">
          {gym.shortAddress ? `${gym.shortAddress}, ` : ""}
          {gym.city}, {gym.state}
        </p>
      </div>
      <div className="text-right shrink-0">
        <p className="font-mono text-xl font-semibold text-copper-400">
          {formatMemberCount(gym.activeMemberCount)}
        </p>
        <p className="text-xs text-ink-500">Active</p>
      </div>
    </Card>
  );
}
