import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { Catalogo } from "./features/catalogo/Catalogo";
import { store } from "./app/store";
import "./styles.css";

function App() {
  const cooperativaId = new URLSearchParams(window.location.search).get(
    "cooperativaId",
  );

  if (!cooperativaId) {
    return <p>Agregá el parámetro cooperativaId para ver sus productos.</p>;
  }

  return (
    <Provider store={store}>
      <Catalogo cooperativaId={cooperativaId} />
    </Provider>
  );
}

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("No se encontró el elemento raíz de la aplicación.");
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
