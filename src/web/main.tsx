import { createRoot } from "react-dom/client";
import { Router } from "wouter";
import "./styles.css";
import App from "./app.tsx";
createRoot(document.getElementById("root")!).render(
	<Router>
		<App />
	</Router>
);
