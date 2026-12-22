import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import DashboardShell from "@/components/layout/DashboardShell";

export default async function ClientInterviewsLayout({ children }) {
  const admin = await getCurrentAdmin();

  if (!admin) {
    redirect("/login");
  }

  return <DashboardShell admin={admin}>{children}</DashboardShell>;
}
