import DashboardHeader from "../components/layout/DashboardHeader";
import { useState } from "react";
import { Plus } from "lucide-react";
import AssignmentList from "../components/common/AssignmentList";
import AdminAssignmentCard from "../components/admin/AdminAssignmentCard";
import AssignmentForm from "../components/admin/AssignmentForm";
import { useApp } from "../context/useApp";
import { submittedCount } from "../utils/selectors";
export default function AdminDashboard() {
  const [creating, setCreating] = useState(false);
  const { assignments } = useApp();
  const pending = assignments.reduce(
    (total, a) => total + a.studentIds.length - submittedCount(a),
    0,
  );
  return (
    <>
      <DashboardHeader title="Class assignments">
        <p className="mt-2 text-sm sm:text-base text-teal-50">
          {assignments.length}{" "}
          {assignments.length === 1 ? "assignment" : "assignments"} · {pending}{" "}
          {pending === 1 ? "submission" : "submissions"} pending
        </p>
      </DashboardHeader>
      <AssignmentList
        Card={AdminAssignmentCard}
        action={
          <button className="btn primary w-full sm:w-auto" onClick={() => setCreating(true)}>
            <Plus size={18} />
            New assignment
          </button>
        }
      />
      {creating && <AssignmentForm onClose={() => setCreating(false)} />}
    </>
  );
}
