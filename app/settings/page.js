import styles from "./settings.module.css";
import { getCurrentAdmin } from "@/lib/auth";
import ProfileEditor from "./ProfileEditor";

export default async function SettingsPage() {
  const admin = await getCurrentAdmin();

  return (
    <div className={styles.container}>
      <div className={styles.heading}>
        <h1>Admin Settings</h1>
        <p>Manage your administrator account information.</p>
      </div>

      <section className={styles.card}>
        <div className={styles.cardHeader}>
          <div>
            <h2>Admin Profile</h2>
            <p>Your account details</p>
          </div>
        </div>

        <div className={styles.details}>
          <div className={styles.field}>
            <label>Admin Name</label>
            <p>{admin?.name || "Not available"}</p>
          </div>

          <div className={styles.field}>
            <label>Email Address</label>
            <p>{admin?.email || "Not available"}</p>
          </div>

          <div className={styles.field}>
            <label>Role</label>
            <p>{admin?.role || "ADMIN"}</p>
          </div>

          <div className={styles.field}>
            <label>Account Status</label>
            <span className={styles.active}>
              {admin?.isActive ? "Active" : "Inactive"}
            </span>
          </div>
        </div>

        <ProfileEditor
          admin={{
            name: admin?.name || "",
            email: admin?.email || "",
          }}
        />
      </section>
    </div>
  );
}
