"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import styles from "../employee.module.css";

const emptyAddress = {
  roadNumber: "",
  street: "",
  village: "",
  district: "",
  pincode: "",
};

export default function EditEmployeePage() {
  const { id } = useParams();
  const router = useRouter();

  const [formData, setFormData] = useState({
    employeeId: "",
    name: "",
    email: "",
    contactNumber: "",
    bloodGroup: "",
    currentAddress: { ...emptyAddress },
    permanentAddress: { ...emptyAddress },
    experience: "",
    skills: "",
    designation: "",
    joiningDate: "",
    benchStartDate: "",
    status: "BENCH",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fetch employee details
  useEffect(() => {
    async function fetchEmployee() {
      try {
        const response = await fetch(`/api/employees/${id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load employee.");
        }

        setFormData({
          employeeId: data.employeeId || "",
          name: data.name || "",
          email: data.email || "",
          contactNumber: data.contactNumber || "",
          bloodGroup: data.bloodGroup || "",

          currentAddress: {
            ...emptyAddress,
            ...(typeof data.currentAddress === "object" &&
              data.currentAddress !== null
              ? data.currentAddress
              : {}),
          },

          permanentAddress: {
            ...emptyAddress,
            ...(typeof data.permanentAddress === "object" &&
              data.permanentAddress !== null
              ? data.permanentAddress
              : {}),
          },

          experience: data.experience ?? "",
          skills: Array.isArray(data.skills)
            ? data.skills.join(", ")
            : data.skills || "",
          designation: data.designation || "",
          joiningDate: formatDate(data.joiningDate),
          benchStartDate: formatDate(data.benchStartDate),
          status: data.status || "BENCH",
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (id) fetchEmployee();
  }, [id]);

  // Handle normal fields
  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Handle address fields
  function handleAddressChange(e, addressType) {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [addressType]: {
        ...previous[addressType],
        [name]: value,
      },
    }));
  }

  // Save updated employee
  async function handleSubmit(e) {
    e.preventDefault();

    setSaving(true);
    setError("");

    try {
      const response = await fetch(`/api/employees/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          experience: Number(formData.experience) || 0,
          skills: formData.skills
            .split(",")
            .map((skill) => skill.trim())
            .filter(Boolean),
          benchStartDate: formData.benchStartDate || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update employee.");
      }

      alert("Employee updated successfully!");

      router.push(`/employees/${id}`);
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className={styles.page}>Loading employee...</div>;
  }

  if (error && !formData.employeeId) {
    return <div className={styles.page}>{error}</div>;
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>Update Employee</h1>
          <p>Edit employee information</p>
        </div>

        <div className={styles.actions}>
          <button type="button" onClick={() => router.push(`/employees/${id}`)}>
            Cancel
          </button>
        </div>
      </div>

      <form className={styles.card} onSubmit={handleSubmit}>
        {error && <p style={{ color: "red" }}>{error}</p>}

        {/* PERSONAL INFORMATION */}
        <h2>Personal Information</h2>

        <div className={styles.detailsGrid}>
          <Field
            label="Employee ID"
            name="employeeId"
            value={formData.employeeId}
            onChange={handleChange}
            required
          />

          <Field
            label="Full Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <Field
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <Field
            label="Contact Number"
            name="contactNumber"
            value={formData.contactNumber}
            onChange={handleChange}
          />

          <Field
            label="Blood Group"
            name="bloodGroup"
            value={formData.bloodGroup}
            onChange={handleChange}
          />
        </div>

        {/* ADDRESS INFORMATION */}
        <h2>Address Information</h2>

        <h3>Current Address</h3>

        <AddressFields
          address={formData.currentAddress}
          addressType="currentAddress"
          onChange={handleAddressChange}
        />

        <h3>Permanent Address</h3>

        <AddressFields
          address={formData.permanentAddress}
          addressType="permanentAddress"
          onChange={handleAddressChange}
        />

        {/* PROFESSIONAL INFORMATION */}
        <h2>Professional Information</h2>

        <div className={styles.detailsGrid}>
          <Field
            label="Experience (Years)"
            name="experience"
            type="number"
            value={formData.experience}
            onChange={handleChange}
          />

          <Field
            label="Skills (comma separated)"
            name="skills"
            value={formData.skills}
            onChange={handleChange}
          />

          <Field
            label="Designation"
            name="designation"
            value={formData.designation}
            onChange={handleChange}
          />
        </div>

        {/* EMPLOYMENT INFORMATION */}
        <h2>Employment Information</h2>

        <div className={styles.detailsGrid}>
          <Field
            label="Joining Date"
            name="joiningDate"
            type="date"
            value={formData.joiningDate}
            onChange={handleChange}
            required
          />

          <Field
            label="Bench Start Date"
            name="benchStartDate"
            type="date"
            value={formData.benchStartDate}
            onChange={handleChange}
          />

          <div className={styles.detailItem}>
            <label htmlFor="status">Employee Status</label>

            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              required
            >
              <option value="BENCH">Bench</option>
              <option value="ALLOCATED">Allocated</option>
              <option value="RESERVED">Reserved</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>

        {/* BUTTONS */}
        <div className={styles.actions} style={{ marginTop: "25px" }}>
          <button type="submit" disabled={saving}>
            {saving ? "Updating..." : "Save Changes"}
          </button>

          <button type="button" onClick={() => router.push(`/employees/${id}`)}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

// Reusable normal input
function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
}) {
  return (
    <div className={styles.detailItem}>
      <label htmlFor={name}>{label}</label>


      <input
        id={name}
        name={name}
        type={type}
        value={value ?? ""} 
        onChange={onChange}
        required={required}
      />
    </div>
  );
}

// Reusable address fields
function AddressFields({ address, addressType, onChange }) {
  return (
    <div className={styles.detailsGrid}>
      <Field
        label="Road Number"
        name="roadNumber"
        value={address.roadNumber}
        onChange={(e) => onChange(e, addressType)}
      />

      <Field
        label="Street"
        name="street"
        value={address.street}
        onChange={(e) => onChange(e, addressType)}
      />

      <Field
        label="Village"
        name="village"
        value={address.village}
        onChange={(e) => onChange(e, addressType)}
      />

      <Field
        label="District"
        name="district"
        value={address.district}
        onChange={(e) => onChange(e, addressType)}
      />

      <Field
        label="Pincode"
        name="pincode"
        value={address.pincode}
        onChange={(e) => onChange(e, addressType)}
      />
    </div>
  );
}

function formatDate(date) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  const year = parsedDate.getFullYear();
  const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
  const day = String(parsedDate.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}
