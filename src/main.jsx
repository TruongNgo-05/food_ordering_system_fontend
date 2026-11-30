import "./styles/index.css";
import { StyleProvider } from "@ant-design/cssinjs";
import { desktopHoverTransformer, getDesktopHover, subscribeDesktopHover } from "./utils/desktopHover.js";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { CustomerDataProvider } from "./context/CustomerDataContext.jsx";

const syncHover = () => document.documentElement.toggleAttribute("data-jler-hover", getDesktopHover());
syncHover();
const unsubscribeHover = subscribeDesktopHover(syncHover);
if (import.meta.hot) import.meta.hot.dispose(unsubscribeHover);

createRoot(document.getElementById("root")).render(
  <StyleProvider transformers={[desktopHoverTransformer]}>
    <BrowserRouter>
      <AuthProvider>
        <CustomerDataProvider>
          <App />
        </CustomerDataProvider>
      </AuthProvider>
    </BrowserRouter>
  </StyleProvider>,
);
