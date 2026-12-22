"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AddInterviewPage() {
  const router = useRouter();

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    employeeId: "",
    clientName: "",
    jobRole: "",
    processStartDate: new Date().toISOString().split("T")[0],
  });

  useEffect(() => {
    async function fetchEmployees() {
      try {
        const response = await fetch("/api/employees");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load employees.");
        }

        const benchEmployees = (data.employees || []).filter(
          (employee) => employee.status === "BENCH",
        );

        setEmployees(benchEmployees);
      } catch (err) {
        setError(err.message || "Failed to load employees.");
      } finally {
        setLoading(false);
      }
    }

    fetchEmployees();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (
      !form.employeeId ||
      !form.clientName.trim() ||
      !form.jobRole.trim() ||
      !form.processStartDate
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch("/api/interviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to create interview.");
      }

      router.push("/client-interviews");
      router.refresh();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  const inputStyle = {
    width: "100%",
    padding: "11px 12px",
    border: "1px solid #d1d5db",
    borderRadius: "7px",
    fontSize: "14px",
    color: "#1f2937",
    background: "#ffffff",
    boxSizing: "border-box",
  };

  const labelStyle = {
    display: "block",
    marginBottom: "7px",
    fontSize: "13px",
    fontWeight: 600,
    color: "#374151",
  };

  if (loading) {
    return <main style={{ padding: "30px" }}>Loading employees...</main>;
  }

  return (
    <main style={{ padding: "30px", color: "#1f2937" }}>
      <button
        type="button"
        onClick={() => router.push("/client-interviews")}
        style={{
          border: "none",
          background: "transparent",
          color: "#15803d",
          cursor: "pointer",
          padding: 0,
          marginBottom: "20px",
          fontSize: "14px",
        }}
      >
        ← Back to Client Interviews
      </button>

      <h1 style={{ fontSize: "26px", marginBottom: "8px" }}>
        Start New Client Interview
      </h1>

      <p style={{ color: "#64748b", marginBottom: "25px" }}>
        Select an employee and enter the client interview details.
      </p>

      <form
        onSubmit={handleSubmit}
        style={{
          maxWidth: "750px",
          background: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "10px",
          padding: "25px",
        }}
      >
        <div style={{ marginBottom: "20px" }}>
          <label style={labelStyle}>Select Employee *</label>

          <select
            name="employeeId"
            value={form.employeeId}
            onChange={handleChange}
            required
            style={inputStyle}
          >
            <option value="">Select an employee</option>

            {employees.map((employee) => (
              <option key={employee._id} value={employee._id}>
                {employee.employeeId} - {employee.name}
              </option>
            ))}
          </select>

          {employees.length === 0 && (
            <p style={{ color: "#64748b", fontSize: "13px" }}>
              No employees currently have BENCH status.
            </p>
          )}
        </div>

        <div style={{ marginBottom: "20px" }}>
          <label style={labelStyle}>Client Name *</label>

          <input
            type="text"
            name="clientName"
            value={form.clientName}
            onChange={handleChange}
            placeholder="Enter client name"
            required
            style={inputStyle}
          />
        </div>

        <div style={{ marginBottom: "20px" }}>
          <label style={labelStyle}>Job Role *</label>

          <input
            type="text"
            name="jobRole"
            value={form.jobRole}
            onChange={handleChange}
            placeholder="Example: Java Developer"
            required
            style={inputStyle}
          />
        </div>

        <div style={{ marginBottom: "25px" }}>
          <label style={labelStyle}>Process Start Date *</label>

          <input
            type="date"
            name="processStartDate"
            value={form.processStartDate}
            onChange={handleChange}
            required
            style={inputStyle}
          />
        </div>

        {error && (
          <p
            style={{
              color: "#dc2626",
              background: "#fef2f2",
              padding: "10px",
              borderRadius: "6px",
              fontSize: "13px",
            }}
          >
            {error}
          </p>
        )}

        <div style={{ display: "flex", gap: "12px" }}>
          <button
            type="submit"
            disabled={saving || employees.length === 0}
            style={{
              padding: "11px 22px",
              background: "#15803d",
              color: "#ffffff",
              border: "none",
              borderRadius: "7px",
              cursor: saving ? "not-allowed" : "pointer",
              fontWeight: 600,
            }}
          >
            {saving ? "Creating..." : "Start Interview Process"}
          </button>

          <button
            type="button"
            onClick={() => router.push("/client-interviews")}
            style={{
              padding: "11px 22px",
              background: "#f1f5f9",
              color: "#374151",
              border: "none",
              borderRadius: "7px",
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
        </div>
      </form>
    </main>
  );
}
