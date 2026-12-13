import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles.css";

// No StrictMode: the library loads and persists exactly once, and a double
// mounted effect would race itself against the file on disk.
ReactDOM.createRoot(document.getElementById("root")!).render(<App />);
