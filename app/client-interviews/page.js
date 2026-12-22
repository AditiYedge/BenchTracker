"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function ClientInterviewsPage() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchInterviews() {
      try {
        const response = await fetch("/api/interviews");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load interviews.");
        }

        setInterviews(data.interviews || []);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    fetchInterviews();
  }, []);

  function formatDate(date) {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  const statusStyle = {
    ACTIVE: { background: "#e0f2fe", color: "#0369a1" },
    SELECTED: { background: "#dcfce7", color: "#15803d" },
    REJECTED: { background: "#fee2e2", color: "#b91c1c" },
    ON_HOLD: { background: "#fef3c7", color: "#92400e" },
    CANCELLED: { background: "#f1f5f9", color: "#475569" },
  };

  return (
    <main style={{ padding: "30px", color: "#1f2937" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "24px",
        }}
      >
        <div>
          <h1 style={{ fontSize: "26px", margin: "0 0 8px" }}>
            Client Interviews
          </h1>

          <p style={{ color: "#64748b", margin: 0 }}>
            Manage employee interviews with different clients.
          </p>
        </div>

        <Link
          href="/client-interviews/add"
          style={{
            background: "#15803d",
            color: "#ffffff",
            padding: "11px 18px",
            borderRadius: "7px",
            textDecoration: "none",
            fontSize: "14px",
            fontWeight: 600,
          }}
        >
          + Start New Interview
        </Link>
      </div>

      {loading ? (
        <p>Loading interviews...</p>
      ) : error ? (
        <p style={{ color: "#dc2626" }}>{error}</p>
      ) : interviews.length === 0 ? (
        <div
          style={{
            padding: "40px 20px",
            textAlign: "center",
            border: "1px solid #e5e7eb",
            borderRadius: "10px",
            background: "#ffffff",
          }}
        >
          <h3 style={{ marginBottom: "8px" }}>No interviews found</h3>
          <p style={{ color: "#64748b", margin: 0 }}>
            Client interview processes will appear here once added.
          </p>
        </div>
      ) : (
        <div
          style={{
            overflowX: "auto",
            background: "#ffffff",
            border: "1px solid #e5e7eb",
            borderRadius: "10px",
          }}
        >
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              textAlign: "left",
              minWidth: "850px",
            }}
          >
            <thead>
              <tr style={{ background: "#f8fafc" }}>
                {[
                  "Employee ID",
                  "Employee Name",
                  "Client",
                  "Job Role",
                  "Process Start Date",
                  "Rounds",
                  "Status",
                  "Action",
                ].map((heading) => (
                  <th
                    key={heading}
                    style={{
                      padding: "14px",
                      borderBottom: "1px solid #e5e7eb",
                      fontSize: "13px",
                      color: "#475569",
                      fontWeight: 600,
                    }}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {interviews.map((interview) => {
                const employee = interview.employee;

                return (
                  <tr key={interview._id}>
                    <td style={cellStyle}>{employee?.employeeId || "-"}</td>

                    <td style={cellStyle}>{employee?.name || "-"}</td>

                    <td style={cellStyle}>{interview.clientName}</td>

                    <td style={cellStyle}>{interview.jobRole}</td>

                    <td style={cellStyle}>
                      {formatDate(interview.processStartDate)}
                    </td>

                    <td style={cellStyle}>{interview.rounds?.length || 0}</td>

                    <td style={cellStyle}>
                      <span
                        style={{
                          display: "inline-block",
                          padding: "5px 10px",
                          borderRadius: "20px",
                          fontSize: "12px",
                          fontWeight: 600,
                          ...(statusStyle[interview.processStatus] ||
                            statusStyle.ACTIVE),
                        }}
                      >
                        {interview.processStatus?.replaceAll("_", " ")}
                      </span>
                    </td>

                    <td style={cellStyle}>
                      <Link
                        href={`/client-interviews/${interview._id}`}
                        style={{
                          color: "#15803d",
                          fontWeight: 600,
                          textDecoration: "none",
                        }}
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

const cellStyle = {
  padding: "14px",
  borderBottom: "1px solid #e5e7eb",
  fontSize: "13px",
};
