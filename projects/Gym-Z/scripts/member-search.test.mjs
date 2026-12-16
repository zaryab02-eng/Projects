import test from "node:test";
import assert from "node:assert/strict";
import { memberMatchesSearch } from "../src/utils/memberSearch.js";

test("Indian phone searches match across storage and input formats", () => {
  const forms = ["9876543210", "+919876543210", "919876543210", "+91 98765-43210"];
  for (const phone of forms) {
    for (const query of [...forms, "+91 987", "5432"]) {
      const members = [{ phone }, { phone: "+919123456789" }, {}];
      assert.deepEqual(members.filter(memberMatchesSearch(query)), [members[0]]);
    }
  }
});

test("local 91 prefix, name searches and non-phone input", () => {
  const member = { fullName: "Aman Kumar", phone: "9123456789" };
  for (const query of ["9123456789", "+91 9123456789", " AMAN "]) {
    assert.ok(memberMatchesSearch(query)(member));
  }
  for (const query of ["+91", "Aman123", "+91 9923456789", "9912345678"]) {
    assert.ok(!memberMatchesSearch(query)(member));
  }
});
