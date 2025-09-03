import { createContext, useContext, useState } from "react";

const LoaderContext = createContext();

export default function LoaderProvider({ children }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const showLoader = (msg) => {
    setMessage(msg);
    setLoading(true);
  };
  const hideLoader = () => {
    setLoading(false);
    setMessage("");
  };

  return (
    <LoaderContext.Provider
      value={{ loading, message, showLoader, hideLoader }}
    >
      {children}
    </LoaderContext.Provider>
  );
}

export function useLoader() {
  return useContext(LoaderContext);
}
