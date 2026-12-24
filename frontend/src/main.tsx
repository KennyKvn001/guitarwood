// Copyright 2026 Earwood
import { createRoot } from "react-dom/client";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource-variable/fraunces/index.css";
import "@app/themes/theme.css";
import App from "@app/App";
import "@app/themes/studio.css";
import "@app/themes/mySong.css";
import "@app/themes/workshop.css";
import "@app/themes/controls.css";
import "@app/themes/video.css";
import "@app/themes/styles.css";
import "@app/themes/layout.css";

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(<App />);
}
