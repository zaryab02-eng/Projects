import { useState } from "react";
import { seedAssignments, users } from "../data/seedData";
import { load, save } from "../utils/storage";
import { validAssignments } from "../utils/validation";
import { updateAssignments } from "../utils/actions";
import { forAdmin, forStudent } from "../utils/selectors";

import { AppContext } from "./useApp";
const DATA_KEY = "joineazy.assignments";
import { authenticate, currentAccount, rememberAccount } from "../utils/auth";

// Read and initialize the demo once, outside React's render cycle.
const initial = load(DATA_KEY, seedAssignments, (data) =>
  validAssignments(data, users),
);
const temporary =
  "Changes are temporary. Check browser storage permissions or available space.";
const seedFailed =
  initial.data === seedAssignments &&
  !initial.error &&
  !save(DATA_KEY, initial.data);
export function AppProvider({ children }) {
  const [list, setList] = useState(initial.data);
  const [user, setUser] = useState(currentAccount);
  const [error, setError] = useState(seedFailed ? temporary : "");
  function login(email, password) {
    const account = authenticate(email, password);
    if (!account) return false;
    if (!rememberAccount(account))
      setError("Session storage unavailable. Refreshing will sign you out.");
    setUser(account);
    return true;
  }
  function logout() {
    rememberAccount(null);
    setUser(null);
  }
  function dispatch(action) {
    const next = updateAssignments(list, user, action);
    setList(next);
    if (!initial.error) setError(save(DATA_KEY, next) ? "" : temporary);
  }
  const assignments = !user
    ? []
    : user.role === "admin"
      ? forAdmin(list, user.id)
      : forStudent(list, user.id);
  return (
    <AppContext.Provider
      value={{
        user,
        login,
        logout,
        assignments,
        dispatch,
        error: initial.error
          ? "Saved assignments could not be read. Showing temporary examples. Your stored data is untouched."
          : error,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
