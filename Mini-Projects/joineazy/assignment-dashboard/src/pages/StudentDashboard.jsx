import DashboardHeader from "../components/layout/DashboardHeader";
import AssignmentList from "../components/common/AssignmentList";
import ProgressBar from "../components/common/ProgressBar";
import StudentAssignmentCard from "../components/student/StudentAssignmentCard";
import { useApp } from "../context/useApp";
export default function StudentDashboard() {
  const { assignments, user } = useApp();
  return (
    <>
      <DashboardHeader title="My assignments">
        <div className="mt-4 w-full sm:w-80">
          <ProgressBar
            count={assignments.filter((a) => a.submissions[user.id]).length}
            total={assignments.length}
          />
        </div>
      </DashboardHeader>
      <AssignmentList Card={StudentAssignmentCard} />
    </>
  );
}
