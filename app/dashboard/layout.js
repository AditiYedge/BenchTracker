import DashboardShell from "@/components/layout/DashboardShell";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";



export default async function DashboardLayout({ children }) {
  const admin = await getCurrentAdmin();

  if (!admin) {
    redirect("/login");
  }

  return (
    <DashboardShell admin={admin}>
      {children}
    </DashboardShell>
  );
}