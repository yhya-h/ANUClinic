import { Outlet } from "react-router-dom";
import "@/styles/account.css";

export default function AccountLayout() {
  return (
    <main className="account-page">
      <Outlet />
    </main>
  );
}