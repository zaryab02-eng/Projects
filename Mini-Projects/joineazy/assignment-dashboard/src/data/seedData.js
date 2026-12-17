import { localDate } from "../utils/dates.js";
export const users = [
  { id: "a1", name: "Prof. Sharma", role: "admin" },
  { id: "a2", name: "Prof. Iyer", role: "admin" },
  { id: "s1", name: "Aman", role: "student" },
  { id: "s2", name: "Priya", role: "student" },
  { id: "s3", name: "Rahul", role: "student" },
  { id: "s4", name: "Sara", role: "student" },
  { id: "s5", name: "Vikram", role: "student" },
];

export const students = users.filter((user) => user.role === "student");

function example(
  id,
  adminId,
  title,
  description,
  offset,
  done,
  studentIds = students.map((s) => s.id),
) {
  return {
    id,
    adminId,
    title,
    description,
    dueDate: localDate(offset),
    driveLink: "https://drive.google.com/drive/my-drive",
    studentIds,
    submissions: Object.fromEntries(
      done.map((id) => [
        id,
        { submittedAt: new Date(Date.now() - 5 * 86400000).toISOString() },
      ]),
    ),
  };
}
export const seedAssignments = [
  example(
    "ui",
    "a1",
    "Responsive portfolio",
    "Build a mobile-first portfolio with a project gallery. Upload screenshots of both layouts.",
    2,
    ["s2", "s3", "s5"],
  ),
  example(
    "js",
    "a1",
    "JavaScript array methods",
    "Solve the cart exercises using map, filter and reduce. Include a short explanation for each solution.",
    5,
    ["s1"],
    ["s1", "s2", "s4"],
  ),
  example(
    "audit",
    "a1",
    "Accessibility audit",
    "Review the campus website with a keyboard and document three fixes.",
    9,
    [],
  ),
  example(
    "css",
    "a1",
    "CSS grid study",
    "Recreate a magazine spread using named grid areas.",
    -2,
    ["s2", "s4", "s5", "s3"],
  ),
  example(
    "html",
    "a1",
    "Semantic HTML",
    "Mark up the course syllabus with headings, lists and a timetable.",
    -4,
    students.map((s) => s.id),
  ),
  example(
    "sql",
    "a2",
    "Library database",
    "Draw an entity relationship diagram for books, members and loans.",
    3,
    ["s3"],
    ["s1", "s3", "s5"],
  ),
];
