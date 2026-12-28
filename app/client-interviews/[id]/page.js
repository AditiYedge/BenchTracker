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
  const [decisionSaving, setDecisionSaving] = useState(false);

  const [decisionForm, setDecisionForm] = useState({
    decision: "",
    finalFeedback: "",
    remarks: "",
  });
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
  const [editingRoundId, setEditingRoundId] = useState(null);
  const [roundEditSaving, setRoundEditSaving] = useState(false);

  const [editRoundForm, setEditRoundForm] = useState({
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
  function startEditing() {
    const date = interview.processStartDate
      ? new Date(interview.processStartDate)
      : null;

    const formattedDate = date
      ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
      : "";

    setEditForm({
      clientName: interview.clientName || "",
      jobRole: interview.jobRole || "",
      processStartDate: formattedDate,
    });

    setMessage("");
    setEditing(true);
  }

  function handleEditChange(event) {
    const { name, value } = event.target;

    setEditForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSaveEdit(event) {
    event.preventDefault();
    setEditSaving(true);
    setMessage("");

    try {
      const response = await fetch(`/api/interviews/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editForm),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update interview.");
      }

      setInterview(data.interview);
      setEditing(false);
      setMessage("Interview details updated successfully.");
    } catch (err) {
      setMessage(err.message || "Something went wrong.");
    } finally {
      setEditSaving(false);
    }
  }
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
  function startEditingRound(item) {
    const date = item.interviewDate
      ? new Date(item.interviewDate)
      : null;

    const formattedDate = date
      ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
      : "";

    setEditingRoundId(item._id);

    setEditRoundForm({
      roundName: item.roundName || "",
      interviewDate: formattedDate,
      interviewerName: item.interviewerName || "",
      interviewMode: item.interviewMode || "ONLINE",
      result: item.result || "SCHEDULED",
      feedback: item.feedback || "",
      remarks: item.remarks || "",
    });

    setMessage("");
  }

  function handleEditRoundChange(event) {
    const { name, value } = event.target;

    setEditRoundForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function cancelEditingRound() {
    setEditingRoundId(null);
  }

  function handleDecisionChange(event) {
    const { name, value } = event.target;

    setDecisionForm((previous) => ({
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

  async function handleSaveRoundEdit(event) {
    event.preventDefault();

    if (!editingRoundId) return;

    try {
      setRoundEditSaving(true);
      setMessage("");

      const response = await fetch(
        `/api/interviews/${id}/rounds/${editingRoundId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(editRoundForm),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update interview round.");
      }

      setInterview(data.interview);
      setEditingRoundId(null);
      setMessage("Interview round updated successfully.");
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
    } finally {
      setRoundEditSaving(false);
    }
  }
  async function handleSaveDecision(event) {
    event.preventDefault();

    setDecisionSaving(true);
    setMessage("");

    try {
      const response = await fetch(
        `/api/interviews/${id}/decision`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(decisionForm),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to save final decision."
        );
      }

      setInterview(data.interview);

      setDecisionForm({
        decision: "",
        finalFeedback: "",
        remarks: "",
      });

      setMessage("Final client decision saved successfully.");
    } catch (err) {
      setMessage(err.message || "Something went wrong.");
    } finally {
      setDecisionSaving(false);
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

        {editing ? (
          <form onSubmit={handleSaveEdit}>
            <div style={styles.formGrid}>
              <FormField label="Client Name">
                <input
                  name="clientName"
                  value={editForm.clientName}
                  onChange={handleEditChange}
                  required
                  style={styles.input}
                />
              </FormField>

              <FormField label="Job Role">
                <input
                  name="jobRole"
                  value={editForm.jobRole}
                  onChange={handleEditChange}
                  required
                  style={styles.input}
                />
              </FormField>

              <FormField label="Process Start Date">
                <input
                  type="date"
                  name="processStartDate"
                  value={editForm.processStartDate}
                  onChange={handleEditChange}
                  required
                  style={styles.input}
                />
              </FormField>
            </div>

            <button
              type="submit"
              disabled={editSaving}
              style={styles.button}
            >
              {editSaving ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              onClick={() => setEditing(false)}
              style={{
                ...styles.button,
                background: "#64748b",
                marginLeft: "10px",
              }}
            >
              Cancel
            </button>
          </form>
        ) : (
          <>
            <Info label="Client Name" value={interview.clientName} />
            <Info label="Job Role" value={interview.jobRole} />
            <Info
              label="Process Start Date"
              value={formatDate(interview.processStartDate)}
            />
            <Info label="Process Status" value={interview.processStatus} />

            {["ACTIVE", "ON_HOLD"].includes(interview.processStatus) && (
              <button
                type="button"
                onClick={startEditing}
                style={styles.button}
              >
                Edit Interview
              </button>
            )}
          </>
        )}
      </section>

      <section style={styles.card}>
        <h2 style={styles.subheading}>Interview Rounds</h2>

        {!interview.rounds?.length ? (
          <p style={styles.muted}>No interview rounds added yet.</p>
        ) : (
          interview.rounds.map((item, index) => (
            <div key={item._id || index} style={styles.round}>
              {editingRoundId === item._id ? (
                <>
                  <h3 style={styles.roundHeading}>
                    Edit Round {index + 1}
                  </h3>

                  <form onSubmit={handleSaveRoundEdit}>
                    <div style={styles.formGrid}>
                      <FormField label="Round Name">
                        <input
                          name="roundName"
                          value={editRoundForm.roundName}
                          onChange={handleEditRoundChange}
                          required
                          style={styles.input}
                        />
                      </FormField>

                      <FormField label="Interview Date">
                        <input
                          type="date"
                          name="interviewDate"
                          value={editRoundForm.interviewDate}
                          onChange={handleEditRoundChange}
                          required
                          style={styles.input}
                        />
                      </FormField>

                      <FormField label="Interviewer Name">
                        <input
                          name="interviewerName"
                          value={editRoundForm.interviewerName}
                          onChange={handleEditRoundChange}
                          style={styles.input}
                        />
                      </FormField>

                      <FormField label="Interview Mode">
                        <select
                          name="interviewMode"
                          value={editRoundForm.interviewMode}
                          onChange={handleEditRoundChange}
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
                          value={editRoundForm.result}
                          onChange={handleEditRoundChange}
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
                          value={editRoundForm.feedback}
                          onChange={handleEditRoundChange}
                          rows={3}
                          style={styles.input}
                        />
                      </FormField>

                      <FormField label="Remarks">
                        <textarea
                          name="remarks"
                          value={editRoundForm.remarks}
                          onChange={handleEditRoundChange}
                          rows={3}
                          style={styles.input}
                        />
                      </FormField>
                    </div>

                    <button
                      type="submit"
                      disabled={roundEditSaving}
                      style={styles.button}
                    >
                      {roundEditSaving ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                      type="button"
                      onClick={cancelEditingRound}
                      disabled={roundEditSaving}
                      style={{
                        ...styles.button,
                        marginLeft: "10px",
                        background: "#64748b",
                      }}
                    >
                      Cancel
                    </button>
                  </form>
                </>
              ) : (
                <>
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

                  <button
                    type="button"
                    onClick={() => startEditingRound(item)}
                    style={styles.button}
                  >
                    Edit Round
                  </button>
                </>
              )}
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

        <Info
          label="Current Decision"
          value={
            interview.processStatus === "ACTIVE"
              ? "Not submitted"
              : interview.processStatus
          }
        />

        <Info
          label="Decision Date"
          value={formatDate(interview.finalDecisionDate)}
        />

        <Info label="Final Feedback" value={interview.finalFeedback} />
        <Info label="Final Remarks" value={interview.finalRemarks} />

        <h3 style={styles.roundHeading}>
          Submit or Update Final Decision
        </h3>

        <form onSubmit={handleSaveDecision}>
          <div style={styles.formGrid}>
            <FormField label="Final Decision">
              <select
                name="decision"
                value={decisionForm.decision}
                onChange={handleDecisionChange}
                required
                style={styles.input}
              >
                <option value="">Select Final Decision</option>
                <option value="SELECTED">Selected</option>
                <option value="REJECTED">Rejected</option>
                <option value="ON_HOLD">On Hold</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </FormField>

            <FormField label="Final Feedback">
              <textarea
                name="finalFeedback"
                value={decisionForm.finalFeedback}
                onChange={handleDecisionChange}
                placeholder="Enter client's final feedback"
                rows={3}
                style={styles.input}
              />
            </FormField>

            <FormField label="Final Remarks">
              <textarea
                name="remarks"
                value={decisionForm.remarks}
                onChange={handleDecisionChange}
                placeholder="Enter additional remarks"
                rows={3}
                style={styles.input}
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

          <button
            type="submit"
            disabled={decisionSaving}
            style={styles.button}
          >
            {decisionSaving ? "Saving..." : "Save Final Decision"}
          </button>
        </form>
      </section>

      <section style={styles.card}>
        <h2 style={styles.subheading}>Decision History</h2>

        {!interview.decisionHistory?.length ? (
          <p style={styles.muted}>
            No decision history available yet.
          </p>
        ) : (
          [...interview.decisionHistory]
            .reverse()
            .map((item) => (
              <div
                key={item._id}
                style={styles.round}
              >
                <h3 style={styles.roundHeading}>
                  {item.decision}
                </h3>

                <Info
                  label="Decision Date"
                  value={formatDate(item.decisionDate)}
                />

                <Info
                  label="Feedback"
                  value={item.feedback}
                />

                <Info
                  label="Remarks"
                  value={item.remarks}
                />
              </div>
            ))
        )}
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
