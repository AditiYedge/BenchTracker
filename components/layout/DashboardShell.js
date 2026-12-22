"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import styles from "./DashboardShell.module.css";


const iconPaths = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </>
  ),
  employees: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.500 2.4 6.500 6" />
      <path d="M16 4.500a3.500 3.500 0 0 1 0 7M18 14.500c2 .7 3.500 2.500 3.500 5.500" />
    </>
  ),
  bench: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.500 2" />
    </>
  ),
  clients: (
    <>
      <path d="M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16" />
      <path d="M14 10h5a1 1 0 0 1 1 1v10M2 21h20M8 8h2M8 12h2M8 16h2" />
    </>
  ),
  interviews: (
    <>
      <rect x="3" y="4.500" width="18" height="16" rx="2" />
      <path d="M3 9.500h18M8 2.500v4M16 2.500v4" />
      <path d="m9 15 2 2 4-4" />
    </>
  ),
  history: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.700L3 8" />
      <path d="M3 3v5h5M12 8v4l3 2" />
    </>
  ),
  allocations: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" />
    </>
  ),
  reports: (
    <>
      <path d="M4 20V4M4 20h16" />
      <path d="M8 16v-4M12 16V8M16 16v-6" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.400 15a1.700 1.700 0 0 0 .3 1.800l.1.1a2 2 0 1 1-2.800 2.800l-.1-.1a1.700 1.700 0 0 0-1.800-.3 1.700 1.700 0 0 0-1 1.500V21a2 2 0 1 1-4 0v-.1a1.700 1.700 0 0 0-1.100-1.500 1.700 1.700 0 0 0-1.800.3l-.1.1a2 2 0 1 1-2.800-2.800l.1-.1a1.700 1.700 0 0 0 .3-1.800 1.700 1.700 0 0 0-1.500-1H3a2 2 0 1 1 0-4h.1a1.700 1.700 0 0 0 1.500-1.100 1.700 1.700 0 0 0-.3-1.800l-.1-.1a2 2 0 1 1 2.800-2.800l.1.1a1.700 1.700 0 0 0 1.800.3H9a1.700 1.700 0 0 0 1-1.500V3a2 2 0 1 1 4 0v.1a1.700 1.700 0 0 0 1 1.500 1.700 1.700 0 0 0 1.800-.3l.1-.1a2 2 0 1 1 2.800 2.800l-.1.100a1.700 1.700 0 0 0-.3 1.800V9a1.700 1.700 0 0 0 1.500 1H21a2 2 0 1 1 0 4h-.1a1.700 1.700 0 0 0-1.500 1Z" />
    </>
  ),
  logout: (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5M21 12H9" />
    </>
  ),
  bell: (
    <>
      <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.300 21a1.900 1.900 0 0 0 3.400 0" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.300-4.300" />
    </>
  ),
};

function Icon({ name, className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconPaths[name]}
    </svg>
  );
}

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: "dashboard", subtitle: "Overview of your workforce and bench activity" },
  { name: "Employees", href: "/employees", icon: "employees", subtitle: "Manage your team members" },
  { name: "Employee Management", href: "/bench", icon: "bench", subtitle: "Track employees available for allocation" },
  { name: "Clients", href: "/clients", icon: "clients", subtitle: "Manage client accounts and contacts" },
  {
    name: "Client Interviews",
    href: "/client-interviews",
    icon: "interviews",
    subtitle: "Schedule and track upcoming interviews"
  }, { name: "Interview History", href: "/interview-history", icon: "history", subtitle: "Review past interviews and outcomes" },
  { name: "Project Allocation", href: "/allocations", icon: "allocations", subtitle: "Assign employees to projects" },
  { name: "Reports", href: "/reports", icon: "reports", subtitle: "Insights and workforce analytics" },
];

export default function DashboardShell({ children, admin }) {
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (href) =>
    pathname === href || pathname.startsWith(href + "/");

  const current =
    navigation.find((item) => isActive(item.href)) ||
    (pathname.startsWith("/settings")
      ? { name: "Settings", subtitle: "Manage your account and preferences" }
      : navigation[0]);

  const isDashboard = current.href === "/dashboard";

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });

      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  return (
    <div className={styles.container}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <div className={styles.brandLogo}>
            <Image src="/clover.png" alt="Clover logo" width={30} height={30} />
          </div>
          <div className={styles.brandText}>
            <h2>Clover</h2>
            <span>BENCH TRACKER</span>
          </div>
        </div>

        <div className={styles.menuLabel}>MAIN MENU</div>

        <nav className={styles.navigation}>
          {navigation.map((item) => (
            <button
              key={item.name}
              className={`${styles.navItem} ${isActive(item.href) ? styles.active : ""
                }`}
              onClick={() => router.push(item.href)}
              title={item.name}
            >
              <Icon name={item.icon} className={styles.navIcon} />
              <span className={styles.navText}>{item.name}</span>
            </button>
          ))}
        </nav>

        <div className={styles.sidebarBottom}>
          <div className={styles.menuLabel}>ACCOUNT</div>

          <button
            className={`${styles.navItem} ${pathname.startsWith("/settings") ? styles.active : ""
              }`}
            onClick={() => router.push("/settings")}
            title="Settings"
          >
            <Icon name="settings" className={styles.navIcon} />
            <span className={styles.navText}>Settings</span>
          </button>

          <button
            className={`${styles.navItem} ${styles.logout}`}
            onClick={handleLogout}
            title="Logout"
          >
            <Icon name="logout" className={styles.navIcon} />
            <span className={styles.navText}>Logout</span>
          </button>

          <div className={styles.sidebarFooter}>
            <div className={styles.footerAvatar}>CI</div>
            <div className={styles.footerText}>
              <strong>Clover Infotech</strong>
              <span>Management Portal</span>
            </div>
          </div>
        </div>
      </aside>

      <main className={styles.main}>
        <header className={styles.header}>
          {isDashboard ? (
            <div className={`${styles.search} ${styles.searchLeft}`}>
              <Icon name="search" className={styles.searchIcon} />
              <input type="text" placeholder="Search employees, clients..." aria-label="Search" />
            </div>
          ) : (
            <div className={styles.headerTitle}>
              <h1>{current.name}</h1>
              <p>{current.subtitle}</p>
            </div>
          )}

          <div className={styles.headerRight}>
            {!isDashboard && (
              <div className={styles.search}>
                <Icon name="search" className={styles.searchIcon} />
                <input type="text" placeholder="Search..." aria-label="Search" />
              </div>
            )}

            <button className={styles.notification} aria-label="Notifications">
              <Icon name="bell" className={styles.bellIcon} />
              <span className={styles.badge} />
            </button>

            <div className={styles.divider} />

            <div className={styles.profileAvatar}>
              {admin.name.charAt(0).toUpperCase()}
            </div>

            <div className={styles.profileText}>
              <strong>{admin.name}</strong>
              <span>{admin.email}</span>
            </div>
          </div>
        </header>

        <section className={styles.content}>{children}</section>
      </main>
    </div >
  );
}
