export function load(key, fallback, validate = () => true) {
  try {
    const raw = localStorage.getItem(key);
    const data = raw === null ? fallback : JSON.parse(raw);
    if (!validate(data)) throw new Error("Invalid saved data");
    return { data, error: "" };
  } catch {
    return { data: fallback, error: "Saved data could not be read." };
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
