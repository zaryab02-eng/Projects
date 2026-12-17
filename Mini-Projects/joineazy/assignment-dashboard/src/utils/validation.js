export function isDriveUrl(value) {
  try {
    const url = new URL(value.trim());
    const hosts = ["drive.google.com", "docs.google.com"];
    return url.protocol === "https:" && hosts.includes(url.hostname);
  } catch {
    return false;
  }
}

export function validAssignments(list, users) {
  const roleOf = (id) => users.find((u) => u.id === id)?.role;
  return (
    Array.isArray(list) &&
    list.every(
      (a) =>
        typeof a?.id === "string" &&
        a.id &&
        roleOf(a.adminId) === "admin" &&
        [a.title, a.description].every(
          (t) => typeof t === "string" && t.trim(),
        ) &&
        /^\d{4}-\d{2}-\d{2}$/.test(a.dueDate) &&
        Number.isFinite(Date.parse(a.dueDate)) &&
        isDriveUrl(a.driveLink) &&
        Array.isArray(a.studentIds) &&
        a.studentIds.length &&
        a.studentIds.every((id) => roleOf(id) === "student") &&
        a.submissions &&
        typeof a.submissions === "object" &&
        !Array.isArray(a.submissions) &&
        Object.values(a.submissions).every(
          (s) =>
            typeof s?.submittedAt === "string" && (!s.url || isDriveUrl(s.url)),
        ),
    ) &&
    new Set(list.map((a) => a.id)).size === list.length
  );
}
