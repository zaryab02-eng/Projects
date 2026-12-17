import { users } from "../data/seedData.js";

// Public demo credentials only. Replace this module with the institution's login API.
export const demoPassword = "Class123";
export const accounts = users.map((user) => {
  const name = user.name.replace("Prof. ", "").toLowerCase();
  const type = user.role === "admin" ? "teacher" : "student";
  return { ...user, email: name + "." + type + "@demo.test" };
});

export function authenticate(email, password) {
  if (password !== demoPassword) return null;
  return accounts.find((account) => account.email === email) ?? null;
}

const sessionKey = "joineazy.session";
export function currentAccount() {
  try {
    const id = sessionStorage.getItem(sessionKey);
    return accounts.find((account) => account.id === id) ?? null;
  } catch {
    return null;
  }
}
export function rememberAccount(account) {
  try {
    if (account) sessionStorage.setItem(sessionKey, account.id);
    else sessionStorage.removeItem(sessionKey);
    return true;
  } catch {
    return false;
  }
}
