import { hydrateRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "./components/prism-signature.css";

hydrateRoot(document.getElementById("root")!, <App />);
