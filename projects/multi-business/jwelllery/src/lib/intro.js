import { prefersReduced } from "./device";

// The logo loading screen shows once per visit (per browser tab).
let seen = false;
try {
  seen = !!sessionStorage.getItem("gspsk-intro");
} catch {
  /* ignore */
}

export const INTRO_SECONDS = 1.85;
export const SHOW_INTRO = !seen && !prefersReduced();

let endsAt = 0;
export function startIntro() {
  endsAt = performance.now() + INTRO_SECONDS * 1000;
  try {
    sessionStorage.setItem("gspsk-intro", "1");
  } catch {
    /* ignore */
  }
}

// seconds the Hero must still wait for the loading screen to lift
export const introRemaining = () => Math.max(0, (endsAt - performance.now()) / 1000);

// set once the page curtain has played at least once (so Hero waits for it too)
export const nav = { navigated: false };
