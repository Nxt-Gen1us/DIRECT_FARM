import { AppRouter } from "./app/router/AppRouter";
import { useEffect } from "react";

export default function App() {
  useEffect(() => {
    console.log("[App] Component mounted");
  }, []);
  
  return <AppRouter />;
}
