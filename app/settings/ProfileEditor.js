"use client";

import { useState } from "react";
import styles from "./settings.module.css";

export default function ProfileEditor({ admin }) {
  const [name, setName] = useState(admin.name || "");
  const [email, setEmail] = useState(admin.email || "");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to update profile.");
        return;
      }

      setName(data.admin.name);
      setEmail(data.admin.email);
      setMessage("Profile updated successfully!");
      setEditing(false);
    } catch (error) {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      {!editing ? (
        <button
          type="button"
          className={styles.editButton}
          onClick={() => {
            setMessage("");
            setEditing(true);
          }}
        >
          Edit Profile
        </button>
      ) : (
        <form onSubmit={handleSave} className={styles.editForm}>
          <div className={styles.inputGroup}>
            <label>Admin Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className={styles.inputGroup}>
            <label>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className={styles.formActions}>
            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              onClick={() => {
                setName(admin.name || "");
                setEmail(admin.email || "");
                setEditing(false);
                setMessage("");
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {message && <p className={styles.message}>{message}</p>}
    </div>
  );
}
