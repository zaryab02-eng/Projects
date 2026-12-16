// A local 10-digit number can itself start with 91.
function phoneDigits(value) {
  const compact = String(value ?? "").replace(/[\s().-]/g, "");
  if (!/^\+?\d+$/.test(compact)) return "";
  return compact.replace(/^(?:\+91|91(?=\d{10}$)|\+)/, "");
}

export function memberMatchesSearch(search) {
  const query = search.trim().toLowerCase();
  const digits = phoneDigits(query);
  return (member) =>
    member.fullName?.toLowerCase().includes(query) ||
    (digits.length > 0 && phoneDigits(member.phone).includes(digits));
}
