import { Toaster } from "@/components/ui/sonner";
import { useEffect, useState } from "react";
import AdminPage from "./pages/AdminPage";
import ShopPage from "./pages/ShopPage";

function getRoute(): string {
  const hash = window.location.hash;
  if (hash === "#/admin" || hash.startsWith("#/admin/")) return "admin";
  return "shop";
}

export default function App() {
  const [route, setRoute] = useState<string>(getRoute);

  useEffect(() => {
    const handleHashChange = () => setRoute(getRoute());
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  return (
    <>
      <Toaster position="top-right" richColors />
      {route === "admin" ? <AdminPage /> : <ShopPage />}
    </>
  );
}
