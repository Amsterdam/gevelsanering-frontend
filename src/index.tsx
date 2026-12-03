import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
// First, so the CSS Modules of the components come after (and can override) the ADS CSS.
import "./index.css"
import App from "./App"

const container = document.getElementById("root")!
const root = createRoot(container)

root.render(
  <StrictMode>
    <App />
  </StrictMode>,
)
