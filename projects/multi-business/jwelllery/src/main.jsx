import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";

// Decide once before the router reads the URL. Keep shared category links intact.
function startVisit() {
  try {
    const firstVisit = !sessionStorage.getItem("gspsk-visit");
    sessionStorage.setItem("gspsk-visit", "1");
    const url = new URL(window.location.href);
    if (firstVisit && /^\/collection\/?$/i.test(url.pathname) && !url.searchParams.get("c")) {
      url.pathname = "/";
      window.history.replaceState(window.history.state, "", url);
    }
  } catch {
    // Keep normal routing when the browser blocks session storage.
  }
}

startVisit();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
