export const forAdmin = (assignments, adminId) =>
  assignments.filter((a) => a.adminId === adminId);

export const forStudent = (assignments, studentId) =>
  assignments.filter((a) => a.studentIds.includes(studentId));

export const submittedCount = (assignment) =>
  assignment.studentIds.filter((id) => assignment.submissions[id]).length;
