import "./styles/index.css";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { CustomerDataProvider } from "./context/CustomerDataContext.jsx";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <AuthProvider>
      <CustomerDataProvider>
        <App />
      </CustomerDataProvider>
    </AuthProvider>
  </BrowserRouter>,
);
