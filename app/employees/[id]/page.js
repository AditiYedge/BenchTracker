"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import styles from "./employee.module.css";

export default function ViewEmployeePage() {
  const { id } = useParams();
  const router = useRouter();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchEmployee() {
      try {
        const response = await fetch(`/api/employees/${id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch employee.");
        }

        setEmployee(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (id) fetchEmployee();
  }, [id]);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>Employee Details</h1>
          <p>View complete employee information</p>
        </div>

        <div className={styles.actions}>
          {!loading && employee && (
            <button onClick={() => router.push(`/employees/${id}/edit`)}>
              Edit Employee
            </button>
          )}

          <button onClick={() => router.push("/employees")}>Back</button>
        </div>
      </div>

      {loading ? (
        <div className={styles.card}>
          <p>Loading employee details...</p>
        </div>
      ) : error ? (
        <div className={styles.card}>
          <p>{error}</p>
        </div>
      ) : !employee ? (
        <div className={styles.card}>
          <p>Employee not found.</p>
        </div>
      ) : (
        <div className={styles.card}>
          <h2>Personal Information</h2>

          <div className={styles.detailsGrid}>
            <Detail label="Employee ID" value={employee.employeeId} />
            <Detail label="Full Name" value={employee.name} />
            <Detail label="Email" value={employee.email} />
            <Detail label="Contact Number" value={employee.contactNumber} />
            <Detail label="Blood Group" value={employee.bloodGroup} />
          </div>

          <h2>Address Information</h2>

          <div className={styles.detailsGrid}>
            <Detail
              label="Current Address"
              value={formatAddress(employee.currentAddress)}
            />
            <Detail
              label="Permanent Address"
              value={formatAddress(employee.permanentAddress)}
            />
          </div>

          <h2>Professional Information</h2>

          <div className={styles.detailsGrid}>
            <Detail
              label="Experience"
              value={`${employee.experience ?? 0} years`}
            />
            <Detail
              label="Skills"
              value={
                Array.isArray(employee.skills)
                  ? employee.skills.join(", ")
                  : employee.skills
              }
            />
            <Detail label="Designation" value={employee.designation} />
          </div>

          <h2>Employment Information</h2>

          <div className={styles.detailsGrid}>
            <Detail
              label="Joining Date"
              value={formatDate(employee.joiningDate)}
            />
            <Detail
              label="Bench Start Date"
              value={formatDate(employee.benchStartDate)}
            />
            <Detail label="Employee Status" value={employee.status} />
          </div>
        </div>
      )}
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className={styles.detailItem}>
      <span>{label}</span>
      <strong>{value || "Not provided"}</strong>
    </div>
  );
}

function formatDate(date) {
  if (!date) return "Not provided";
  return new Date(date).toLocaleDateString("en-IN");
}

function formatAddress(address) {
  if (!address) return "Not provided";
  if (typeof address === "string") return address;

  return (
    [
      address.roadNumber,
      address.street,
      address.village,
      address.district,
      address.pincode,
    ]
      .filter(Boolean)
      .join(", ") || "Not provided"
  );
}
