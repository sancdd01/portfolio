import React from "react";
import ReactDOM from "react-dom/client";
import PortfolioExperience from "./pages/PortfolioExperience";
// v2 ships its own fonts; it does not need v1's global CSS (which also pulled a render-blocking Google Fonts file).
import "@fontsource-variable/inter";
import "@fontsource-variable/fraunces";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <PortfolioExperience />
  </React.StrictMode>
);
