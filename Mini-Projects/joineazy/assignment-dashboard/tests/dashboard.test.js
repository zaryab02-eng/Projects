import test from "node:test";
import assert from "node:assert/strict";
import { seedAssignments as list, users } from "../src/data/seedData.js";
import {
  forAdmin,
  forStudent,
  submittedCount,
} from "../src/utils/selectors.js";
import { updateAssignments } from "../src/utils/actions.js";
import { validAssignments, isDriveUrl } from "../src/utils/validation.js";
const [owner, other, aman, priya, rahul] = users;
const assignment = list[1];
const id = assignment.id;
test("each account sees only its assignments", () => {
  assert.ok(forAdmin(list, owner.id).includes(assignment));
  assert.ok(!forAdmin(list, other.id).includes(assignment));
  assert.ok(forStudent(list, aman.id).includes(assignment));
  assert.ok(!forStudent(list, rahul.id).includes(assignment));
});
test("other accounts cannot modify the assignment", () => {
  for (const type of ["edit", "delete"])
    for (const user of [other, aman])
      assert.deepEqual(
        updateAssignments(list, user, {
          type,
          id,
          fields: { title: "changed" },
        }),
        list,
      );
});
test("only assigned students can confirm, once", () => {
  const submit = { type: "submit", id, timestamp: new Date().toISOString() };
  for (const user of [rahul, aman, owner])
    assert.deepEqual(updateAssignments(list, user, submit), list);
  const next = updateAssignments(list, priya, submit);
  assert.equal(submittedCount(next[1]), 2);
  assert.deepEqual(
    updateAssignments(next, priya, {
      ...submit,
      url: "https://drive.google.com/",
    }),
    next,
  );
});
test("editing the roster preserves history and counts current students only", () => {
  const edited = updateAssignments(list, owner, {
    type: "edit",
    id,
    fields: { ...assignment, studentIds: [priya.id] },
  });
  assert.equal(submittedCount(edited[1]), 0);
  assert.deepEqual(edited[1].submissions, assignment.submissions);
  assert.ok(
    !updateAssignments(edited, owner, { type: "delete", id }).some(
      (a) => a.id === id,
    ),
  );
});
test("invalid storage and spoofed links are rejected", () => {
  assert.ok(validAssignments(list, users));
  for (const invalid of [
    null,
    {},
    [null],
    [{ ...assignment, studentIds: [] }],
    [assignment, assignment],
  ])
    assert.equal(validAssignments(invalid, users), false);
  assert.ok(isDriveUrl("https://docs.google.com/document/d/example"));
  for (const url of [
    "http://drive.google.com",
    "https://drive.google.com.example.org",
    "javascript:alert(1)",
  ])
    assert.equal(isDriveUrl(url), false);
});

import { authenticate, demoPassword, accounts } from "../src/utils/auth.js";
test("issued teacher and student emails open their assigned roles", () => {
  for (const account of accounts) {
    const role = account.email.includes(".teacher@") ? "admin" : "student";
    assert.equal(authenticate(account.email, demoPassword).role, role);
    assert.equal(authenticate(account.email, "wrong"), null);
  }
  assert.equal(
    authenticate("unknown.teacher@demo.test", demoPassword),
    null,
  );
});
