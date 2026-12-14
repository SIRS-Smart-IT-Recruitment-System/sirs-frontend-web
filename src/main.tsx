import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App";
import { installSessionExpiry } from "./services/sessionExpiry";
import "./index.css";

const stopSessionExpiry = installSessionExpiry();
if (import.meta.hot) import.meta.hot.dispose(stopSessionExpiry);

ReactDOM.createRoot(
    document.getElementById("root")!
).render(
    <React.StrictMode>
        <BrowserRouter>
            <App />
        </BrowserRouter>
    </React.StrictMode>
);
