"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./employees.module.css";

export default function EmployeesPage() {
  const router = useRouter();

  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [deleting, setDeleting] = useState(false);

  // Fetch employees
  useEffect(() => {
    let ignore = false;

    fetch("/api/employees")
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load employees.");
        }

        return data;
      })
      .then((data) => {
        if (!ignore) {
          setEmployees(data.employees || []);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);
  // Search and filter
  const filteredEmployees = useMemo(() => {
    return employees.filter((employee) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        employee.name?.toLowerCase().includes(searchText) ||
        employee.employeeId?.toLowerCase().includes(searchText) ||
        employee.email?.toLowerCase().includes(searchText);

      const matchesStatus = status === "ALL" || employee.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [employees, search, status]);

  // KPI statistics
  const benchCount = employees.filter(
    (employee) => employee.status === "BENCH",
  ).length;

  const reservedCount = employees.filter(
    (employee) => employee.status === "RESERVED",
  ).length;

  const allocatedCount = employees.filter(
    (employee) => employee.status === "ALLOCATED",
  ).length;

  // Select all filtered employees
  const allSelected =
    filteredEmployees.length > 0 &&
    filteredEmployees.every((employee) => selectedIds.includes(employee._id));

  function handleSelectAll(event) {
    if (event.target.checked) {
      setSelectedIds((previous) => [
        ...new Set([
          ...previous,
          ...filteredEmployees.map((employee) => employee._id),
        ]),
      ]);
    } else {
      const visibleIds = filteredEmployees.map((employee) => employee._id);

      setSelectedIds((previous) =>
        previous.filter((id) => !visibleIds.includes(id)),
      );
    }
  }

  function handleSelectOne(id) {
    setSelectedIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
  }

  // Delete one employee
  async function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this employee?",
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/employees/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete employee.");
      }

      setEmployees((previous) =>
        previous.filter((employee) => employee._id !== id),
      );

      setSelectedIds((previous) => previous.filter((item) => item !== id));

      alert("Employee deleted successfully.");
    } catch (err) {
      alert(err.message);
    }
  }

  // Delete selected employees
  async function handleDeleteSelected() {
    if (selectedIds.length === 0) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete ${selectedIds.length} selected employee(s)?`,
    );

    if (!confirmed) return;

    setDeleting(true);

    const deletedIds = [];
    const failedIds = [];

    for (const id of selectedIds) {
      try {
        const response = await fetch(`/api/employees/${id}`, {
          method: "DELETE",
        });

        if (response.ok) {
          deletedIds.push(id);
        } else {
          failedIds.push(id);
        }
      } catch {
        failedIds.push(id);
      }
    }

    setEmployees((previous) =>
      previous.filter((employee) => !deletedIds.includes(employee._id)),
    );

    setSelectedIds(failedIds);
    setDeleting(false);

    if (failedIds.length === 0) {
      alert("Selected employees deleted successfully.");
    } else {
      alert(
        `${deletedIds.length} employee(s) deleted. ${failedIds.length} could not be deleted.`,
      );
    }
  }

  return (
    <div className={styles.page}>
      {/* PAGE HEADING */}
      <div className={styles.pageHeading}>
        <div>
          <h2>Employee Management</h2>
          <p>Manage and monitor all registered employees.</p>
        </div>

        <button
          type="button"
          className={styles.addButton}
          onClick={() => router.push("/employees/add")}
        >
          <span>＋</span> Add Employee
        </button>
      </div>

      {/* KPI CARDS */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.blue}`}>
            <svg viewBox="0 0 24 24">
              <circle cx="9" cy="8" r="3.5" />
              <path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
              <path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5c2 .7 3.5 2.5 3.5 5.5" />
            </svg>
          </div>
          <div className={styles.statBody}>
            <h3>{employees.length}</h3>
            <p>Total Employees</p>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.orange}`}>
            <svg viewBox="0 0 24 24">
              <rect x="3" y="7" width="18" height="13" rx="2" />
              <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" />
            </svg>
          </div>
          <div className={styles.statBody}>
            <h3>{benchCount}</h3>
            <p>On Bench</p>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.purple}`}>
            <svg viewBox="0 0 24 24">
              <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1Z" />
            </svg>
          </div>
          <div className={styles.statBody}>
            <h3>{reservedCount}</h3>
            <p>Reserved</p>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.green}`}>
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="9" />
              <path d="m8.5 12.5 2.5 2.5 4.5-5" />
            </svg>
          </div>
          <div className={styles.statBody}>
            <h3>{allocatedCount}</h3>
            <p>Allocated</p>
          </div>
        </div>
      </div>

      {/* EMPLOYEE TABLE */}
      <section className={styles.employeeSection}>
        <div className={styles.sectionHeading}>
          <div>
            <h3>All Employees</h3>
            <p>View and manage your employee records.</p>
          </div>

          <span className={styles.employeeCount}>
            {filteredEmployees.length} Employees
          </span>
        </div>

        {/* SEARCH AND FILTER */}
        <div className={styles.toolbar}>
          <div className={styles.searchBox}>
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search by name, ID or email..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            className={styles.filter}
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="ALL">All Status</option>
            <option value="BENCH">On Bench</option>
            <option value="RESERVED">Reserved</option>
            <option value="ALLOCATED">Allocated</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>

        {/* BULK DELETE */}
        <div className={styles.bulkActions}>
          <span className={styles.selectedCount}>
            {selectedIds.length} employee(s) selected
          </span>

          <button
            type="button"
            className={styles.deleteSelectedButton}
            onClick={handleDeleteSelected}
            disabled={selectedIds.length === 0 || deleting}
          >
            {deleting ? "Deleting..." : "🗑 Delete Selected"}
          </button>
        </div>

        {/* TABLE */}
        <div className={styles.tableWrapper}>
          <table className={styles.employeeTable}>
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    className={styles.selectCheckbox}
                    checked={allSelected}
                    onChange={handleSelectAll}
                    disabled={loading || filteredEmployees.length === 0}
                    aria-label="Select all employees"
                  />
                </th>

                <th>EMPLOYEE</th>
                <th>EMPLOYEE ID</th>
                <th>DESIGNATION</th>
                <th>EXPERIENCE</th>
                <th>STATUS</th>
                <th>JOINING DATE</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className={styles.messageCell}>
                    Loading employees...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={8} className={styles.messageCell}>
                    {error}
                  </td>
                </tr>
              ) : filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={8} className={styles.messageCell}>
                    <div className={styles.emptyState}>
                      <div className={styles.emptyIcon}>👥</div>

                      <h4>
                        {employees.length === 0
                          ? "No employees added yet"
                          : "No matching employees"}
                      </h4>

                      <p>
                        {employees.length === 0
                          ? "Add your first employee to get started."
                          : "Try changing your search or status filter."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((employee) => (
                  <tr key={employee._id}>
                    <td>
                      <input
                        type="checkbox"
                        className={styles.selectCheckbox}
                        checked={selectedIds.includes(employee._id)}
                        onChange={() => handleSelectOne(employee._id)}
                        aria-label={`Select ${employee.name}`}
                      />
                    </td>

                    <td>
                      <div className={styles.employeeName}>
                        <div className={styles.avatar}>
                          {employee.name?.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <strong>{employee.name}</strong>
                          <span>{employee.email}</span>
                        </div>
                      </div>
                    </td>

                    <td>{employee.employeeId}</td>
                    <td>{employee.designation || "—"}</td>
                    <td>{employee.experience} years</td>

                    <td>
                      <span
                        className={`${styles.status} ${
                          styles[employee.status?.toLowerCase()]
                        }`}
                      >
                        {employee.status}
                      </span>
                    </td>

                    <td>
                      {employee.joiningDate
                        ? new Date(employee.joiningDate).toLocaleDateString(
                            "en-IN",
                          )
                        : "—"}
                    </td>

                    <td>
                      <div className={styles.actionButtons}>
                        <button
                          type="button"
                          onClick={() =>
                            router.push(`/employees/${employee._id}`)
                          }
                        >
                          View
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            router.push(`/employees/${employee._id}/edit`)
                          }
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className={styles.deleteButton}
                          onClick={() => handleDelete(employee._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
