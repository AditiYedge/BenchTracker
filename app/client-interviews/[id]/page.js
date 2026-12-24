"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function InterviewDetailsPage() {
  const params = useParams();
  const id = params.id;

  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [editForm, setEditForm] = useState({
    clientName: "",
    jobRole: "",
    processStartDate: "",
  });

  const [round, setRound] = useState({
    roundName: "",
    interviewDate: "",
    interviewerName: "",
    interviewMode: "ONLINE",
    result: "SCHEDULED",
    feedback: "",
    remarks: "",
  });

  useEffect(() => {
    async function fetchInterview() {
      try {
        const response = await fetch(`/api/interviews/${id}`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load interview.");
        }

        setInterview(data.interview);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    if (id) fetchInterview();
  }, [id]);

  function formatDate(date) {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function handleRoundChange(event) {
    const { name, value } = event.target;

    setRound((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleAddRound(event) {
    event.preventDefault();
    setMessage("");
    setSaving(true);

    try {
      const response = await fetch(`/api/interviews/${id}/rounds`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(round),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to add interview round.");
      }

      setInterview(data.interview);

      setRound({
        roundName: "",
        interviewDate: "",
        interviewerName: "",
        interviewMode: "ONLINE",
        result: "SCHEDULED",
        feedback: "",
        remarks: "",
      });

      setMessage("Interview round added successfully.");
    } catch (err) {
      setMessage(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <main style={styles.main}>Loading interview details...</main>;
  }

  if (error) {
    return (
      <main style={styles.main}>
        <p style={{ color: "#dc2626" }}>{error}</p>
        <Link href="/client-interviews">Back to Client Interviews</Link>
      </main>
    );
  }

  if (!interview) {
    return <main style={styles.main}>Interview not found.</main>;
  }

  const employee = interview.employee || {};
  const canAddRound = interview.isActiveProcess !== false;

  return (
    <main style={styles.main}>
      <Link href="/client-interviews" style={styles.backLink}>
        ← Back to Client Interviews
      </Link>

      <h1 style={styles.heading}>Interview Details</h1>

      <section style={styles.card}>
        <h2 style={styles.subheading}>Employee Information</h2>
        <Info label="Employee ID" value={employee.employeeId} />
        <Info label="Employee Name" value={employee.name} />
        <Info label="Email" value={employee.email} />
        <Info label="Designation" value={employee.designation} />
        <Info label="Employee Status" value={employee.status} />
      </section>

      <section style={styles.card}>
        <h2 style={styles.subheading}>Client Interview Information</h2>
        <Info label="Client Name" value={interview.clientName} />
        <Info label="Job Role" value={interview.jobRole} />
        <Info
          label="Process Start Date"
          value={formatDate(interview.processStartDate)}
        />
        <Info label="Process Status" value={interview.processStatus} />
      </section>

      <section style={styles.card}>
        <h2 style={styles.subheading}>Interview Rounds</h2>

        {!interview.rounds?.length ? (
          <p style={styles.muted}>No interview rounds added yet.</p>
        ) : (
          interview.rounds.map((item, index) => (
            <div key={item._id || index} style={styles.round}>
              <h3 style={styles.roundHeading}>
                Round {index + 1}: {item.roundName}
              </h3>
              <Info
                label="Interview Date"
                value={formatDate(item.interviewDate)}
              />
              <Info label="Interviewer" value={item.interviewerName} />
              <Info label="Mode" value={item.interviewMode} />
              <Info label="Result" value={item.result} />
              <Info label="Feedback" value={item.feedback} />
              <Info label="Remarks" value={item.remarks} />
            </div>
          ))
        )}
      </section>

      {canAddRound && (
        <section style={styles.card}>
          <h2 style={styles.subheading}>Add Interview Round</h2>

          <form onSubmit={handleAddRound}>
            <div style={styles.formGrid}>
              <FormField label="Round Name">
                <input
                  name="roundName"
                  value={round.roundName}
                  onChange={handleRoundChange}
                  placeholder="Example: Technical Round 1"
                  required
                  style={styles.input}
                />
              </FormField>

              <FormField label="Interview Date">
                <input
                  type="date"
                  name="interviewDate"
                  value={round.interviewDate}
                  onChange={handleRoundChange}
                  required
                  style={styles.input}
                />
              </FormField>

              <FormField label="Interviewer Name">
                <input
                  name="interviewerName"
                  value={round.interviewerName}
                  onChange={handleRoundChange}
                  placeholder="Enter interviewer name"
                  style={styles.input}
                />
              </FormField>

              <FormField label="Interview Mode">
                <select
                  name="interviewMode"
                  value={round.interviewMode}
                  onChange={handleRoundChange}
                  style={styles.input}
                >
                  <option value="ONLINE">Online</option>
                  <option value="OFFLINE">Offline</option>
                  <option value="PHONE">Phone</option>
                </select>
              </FormField>

              <FormField label="Round Result">
                <select
                  name="result"
                  value={round.result}
                  onChange={handleRoundChange}
                  style={styles.input}
                >
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="SELECTED">Selected</option>
                  <option value="REJECTED">Rejected</option>
                  <option value="ON_HOLD">On Hold</option>
                  <option value="FEEDBACK_PENDING">Feedback Pending</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </FormField>

              <FormField label="Feedback">
                <textarea
                  name="feedback"
                  value={round.feedback}
                  onChange={handleRoundChange}
                  placeholder="Enter interview feedback"
                  style={styles.input}
                  rows={3}
                />
              </FormField>

              <FormField label="Remarks">
                <textarea
                  name="remarks"
                  value={round.remarks}
                  onChange={handleRoundChange}
                  placeholder="Additional remarks"
                  style={styles.input}
                  rows={3}
                />
              </FormField>
            </div>

            {message && (
              <p
                style={{
                  color: message.includes("successfully")
                    ? "#15803d"
                    : "#dc2626",
                }}
              >
                {message}
              </p>
            )}

            <button type="submit" disabled={saving} style={styles.button}>
              {saving ? "Saving..." : "+ Add Round"}
            </button>
          </form>
        </section>
      )}

      <section style={styles.card}>
        <h2 style={styles.subheading}>Final Client Decision</h2>
        <Info label="Decision" value={interview.processStatus} />
        <Info
          label="Decision Date"
          value={formatDate(interview.finalDecisionDate)}
        />
        <Info label="Final Feedback" value={interview.finalFeedback} />
        <Info label="Final Remarks" value={interview.finalRemarks} />
      </section>
    </main>
  );
}

function Info({ label, value }) {
  return (
    <div style={styles.info}>
      <span style={styles.label}>{label}</span>
      <span>{value || "-"}</span>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <label style={styles.formField}>
      <span style={styles.label}>{label}</span>
      {children}
    </label>
  );
}

const styles = {
  main: {
    padding: "30px",
    color: "#1f2937",
  },
  backLink: {
    color: "#15803d",
    textDecoration: "none",
    fontWeight: 600,
    fontSize: "14px",
  },
  heading: {
    fontSize: "26px",
    margin: "20px 0",
  },
  card: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    padding: "22px",
    marginBottom: "20px",
  },
  subheading: {
    fontSize: "18px",
    margin: "0 0 18px",
  },
  info: {
    display: "grid",
    gridTemplateColumns: "180px 1fr",
    gap: "12px",
    padding: "10px 0",
    borderBottom: "1px solid #f1f5f9",
    fontSize: "14px",
  },
  label: {
    color: "#64748b",
    fontWeight: 600,
  },
  round: {
    padding: "16px",
    marginBottom: "14px",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
  },
  roundHeading: {
    fontSize: "15px",
    margin: "0 0 10px",
  },
  muted: {
    color: "#64748b",
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "18px",
  },
  formField: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    fontSize: "14px",
  },
  input: {
    width: "100%",
    padding: "10px",
    border: "1px solid #d1d5db",
    borderRadius: "6px",
    fontSize: "14px",
    boxSizing: "border-box",
  },
  button: {
    marginTop: "20px",
    background: "#15803d",
    color: "#ffffff",
    border: "none",
    borderRadius: "7px",
    padding: "11px 18px",
    fontWeight: 600,
    cursor: "pointer",
  },
};
