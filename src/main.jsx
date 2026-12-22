import {installAudio} from './audio';
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./pages.css";
import "./mobile.css";
import "./showcase.css";
import "./about.css";
import App from "./App.jsx";

installAudio();
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
