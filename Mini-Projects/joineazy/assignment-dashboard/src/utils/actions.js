export function updateAssignments(list, user, action) {
  const { id, fields, type } = action;
  if (user.role === "admin") {
    if (type === "create")
      return [{ ...fields, id, adminId: user.id, submissions: {} }, ...list];
    if (type === "delete")
      return list.filter((a) => a.id !== id || a.adminId !== user.id);
    if (type === "edit")
      return list.map((a) =>
        a.id === id && a.adminId === user.id
          ? { ...fields, id, adminId: user.id, submissions: a.submissions }
          : a,
      );
  }
  if (user.role === "student" && type === "submit")
    return list.map((a) =>
      a.id === id && a.studentIds.includes(user.id) && !a.submissions[user.id]
        ? {
            ...a,
            submissions: {
              ...a.submissions,
              [user.id]: { submittedAt: action.timestamp, url: action.url },
            },
          }
        : a,
    );
  return list;
}
