import Icon from "../ui/Icon.jsx";
import Card from "../ui/Card.jsx";
import UrgencyMemberGroups from "../members/UrgencyMemberGroups.jsx";
import { groupByUrgency } from "../../utils/membershipUtils.js";

const ATTENTION_ORDER = [
  "expired",
  "expires_today",
  "expires_tomorrow",
  "within_3_days",
  "within_7_days",
];

export default function ExpiryAttentionList({ members }) {
  const groups = groupByUrgency(members);
  const hasAny = ATTENTION_ORDER.some((k) => groups[k].length > 0);

  if (!hasAny) {
    return (
      <Card className="p-8 text-center text-ink-500">
        <Icon name="check" size={30} className="mx-auto text-vitality-full mb-2" />
        <p className="section-title">All caught up</p>
        <p className="text-sm mt-1">No memberships need attention right now.</p>
      </Card>
    );
  }

  return <UrgencyMemberGroups members={members} includeHealthy={false} />;
}
