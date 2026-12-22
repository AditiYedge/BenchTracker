
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function InterviewDetailsPage() {
  const { id } = useParams();
  const router = useRouter();

  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchInterview() {
      try {
        const response = await fetch(`/api/interviews/${id}`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load interview.");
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

  if (loading) return <main style={pageStyle}>Loading interview details...</main>;

  if (error) {
    return (
      <main style={pageStyle}>
        <p style={{ color: "#dc2626" }}>{error}</p>
        <button onClick={() => router.back()}>Go Back</button>
      </main>
    );
  }

  if (!interview) return <main style={pageStyle}>Interview not found.</main>;

  const employee = interview.employee;

  return (
    <main style={pageStyle}>
      <button onClick={() => router.back()} style={backButton}>
        ← Back to Client Interviews
      </button>

      <h1 style={{ fontSize: "26px", marginBottom: "8px" }}>
        Interview Details
      </h1>

      <p style={{ color: "#64748b", marginBottom: "25px" }}>
        Complete interview process and round-wise information.
      </p>

      <section style={sectionStyle}>
        <h2 style={headingStyle}>Employee Information</h2>

        <div style={gridStyle}>
          <Info label="Employee ID" value={employee?.employeeId} />
          <Info label="Employee Name" value={employee?.name} />
          <Info label="Email" value={employee?.email} />
          <Info label="Designation" value={employee?.designation} />
          <Info label="Employee Status" value={employee?.status} />
        </div>
      </section>

      <section style={sectionStyle}>
        <h2 style={headingStyle}>Client Interview Information</h2>

        <div style={gridStyle}>
          <Info label="Client Name" value={interview.clientName} />
          <Info label="Job Role" value={interview.jobRole} />
          <Info
            label="Process Start Date"
            value={formatDate(interview.processStartDate)}
          />
          <Info
            label="Process Status"
            value={interview.processStatus?.replaceAll("_", " ")}
          />
          <Info label="Total Rounds" value={interview.rounds?.length || 0} />
        </div>
      </section>

      <section style={sectionStyle}>
        <h2 style={headingStyle}>Interview Rounds</h2>

        {!interview.rounds?.length ? (
          <p style={{ color: "#64748b" }}>No interview rounds added yet.</p>
        ) : (
          interview.rounds.map((round, index) => (
            <div key={round._id || index} style={roundStyle}>
              <h3 style={{ marginTop: 0 }}>
                Round {index + 1}: {round.roundName}
              </h3>

              <div style={gridStyle}>
                <Info
                  label="Interview Date"
                  value={formatDate(round.interviewDate)}
                />
                <Info label="Interviewer" value={round.interviewerName} />
                <Info label="Interview Mode" value={round.interviewMode} />
                <Info
                  label="Result"
                  value={round.result?.replaceAll("_", " ")}
                />
              </div>

              <div style={{ marginTop: "15px" }}>
                <Info label="Feedback" value={round.feedback} />
                <Info label="Remarks" value={round.remarks} />
              </div>
            </div>
          ))
        )}
      </section>

      <section style={sectionStyle}>
        <h2 style={headingStyle}>Final Client Decision</h2>

        <div style={gridStyle}>
          <Info
            label="Final Decision"
            value={interview.processStatus?.replaceAll("_", " ")}
          />
          <Info
            label="Decision Date"
            value={formatDate(interview.finalDecisionDate)}
          />
        </div>

        <div style={{ marginTop: "15px" }}>
          <Info label="Final Feedback" value={interview.finalFeedback} />
          <Info label="Final Remarks" value={interview.finalRemarks} />
        </div>
      </section>
    </main>
  );
}

function Info({ label, value }) {
  return (
    <div style={{ marginBottom: "12px" }}>
      <p style={labelStyle}>{label}</p>
      <p style={valueStyle}>{value || "-"}</p>
    </div>
  );
}

const pageStyle = {
  padding: "30px",
  color: "#1f2937",
};

const sectionStyle = {
  background: "#ffffff",
  border: "1px solid #e5e7eb",
  borderRadius: "10px",
  padding: "22px",
  marginBottom: "20px",
};

const headingStyle = {
  fontSize: "18px",
  marginTop: 0,
  marginBottom: "20px",
};

const gridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: "12px",
};

const roundStyle = {
  border: "1px solid #e5e7eb",
  borderRadius: "8px",
  padding: "18px",
  marginBottom: "15px",
};

const labelStyle = {
  color: "#64748b",
  fontSize: "12px",
  margin: "0 0 5px",
};

const valueStyle = {
  fontSize: "14px",
  fontWeight: 600,
  margin: 0,
  overflowWrap: "anywhere",
};

const backButton = {
  background: "transparent",
  border: "none",
  color: "#15803d",
  cursor: "pointer",
  fontSize: "14px",
  marginBottom: "20px",
  padding: 0,
};
