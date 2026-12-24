
"use client";

import { useEffect, useState } from "react";

export default function InterviewHistoryPage() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchInterviewHistory() {
      try {
        const response = await fetch("/api/interviews");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load interview history.");
        }

        const completedInterviews = (data.interviews || []).filter(
          (interview) =>
            ["SELECTED", "REJECTED", "CANCELLED"].includes(
              interview.processStatus
            )
        );

        setInterviews(completedInterviews);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    fetchInterviewHistory();
  }, []);

  function formatDate(date) {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function getStatusColor(status) {
    switch (status) {
      case "SELECTED":
        return "#15803d";
      case "REJECTED":
        return "#dc2626";
      case "CANCELLED":
        return "#6b7280";
      default:
        return "#374151";
    }
  }

  return (
    <div style={{ padding: "28px" }}>
      <h1 style={{ fontSize: "26px", marginBottom: "8px" }}>
        Interview History
      </h1>

      <p style={{ color: "#6b7280", marginBottom: "24px" }}>
        View completed client interview processes and their final decisions.
      </p>

      {loading && <p>Loading interview history...</p>}

      {error && (
        <p style={{ color: "#dc2626" }}>
          {error}
        </p>
      )}

      {!loading && !error && interviews.length === 0 && (
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #e5e7eb",
            borderRadius: "10px",
            padding: "30px",
            textAlign: "center",
            color: "#6b7280",
          }}
        >
          No completed interviews found.
        </div>
      )}

      {!loading && !error && interviews.length > 0 && (
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #e5e7eb",
            borderRadius: "10px",
            overflowX: "auto",
          }}
        >
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              minWidth: "850px",
            }}
          >
            <thead>
              <tr style={{ background: "#f0fdf4" }}>
                {[
                  "Employee",
                  "Client",
                  "Job Role",
                  "Start Date",
                  "Rounds",
                  "Final Decision",
                  "Action",
                ].map((heading) => (
                  <th
                    key={heading}
                    style={{
                      padding: "14px",
                      textAlign: "left",
                      borderBottom: "1px solid #e5e7eb",
                      color: "#166534",
                    }}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {interviews.map((interview) => (
                <tr key={interview._id}>
                  <td style={{ padding: "14px", borderBottom: "1px solid #eee" }}>
                    <strong>
                      {interview.employee?.employeeId || "-"}
                    </strong>
                    <br />
                    {interview.employee?.name || "-"}
                  </td>

                  <td style={{ padding: "14px", borderBottom: "1px solid #eee" }}>
                    {interview.clientName}
                  </td>

                  <td style={{ padding: "14px", borderBottom: "1px solid #eee" }}>
                    {interview.jobRole}
                  </td>

                  <td style={{ padding: "14px", borderBottom: "1px solid #eee" }}>
                    {formatDate(interview.processStartDate)}
                  </td>

                  <td style={{ padding: "14px", borderBottom: "1px solid #eee" }}>
                    {interview.rounds?.length || 0}
                  </td>

                  <td style={{ padding: "14px", borderBottom: "1px solid #eee" }}>
                    <span
                      style={{
                        color: getStatusColor(interview.processStatus),
                        fontWeight: "600",
                      }}
                    >
                      {interview.processStatus}
                    </span>
                  </td>

                  <td style={{ padding: "14px", borderBottom: "1px solid #eee" }}>
                    <a
                      href={`/client-interviews/${interview._id}`}
                      style={{
                        color: "#15803d",
                        fontWeight: "600",
                        textDecoration: "none",
                      }}
                    >
                      View Details
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
