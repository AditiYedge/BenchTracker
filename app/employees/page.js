"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./employees.module.css";

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchEmployees() {
      try {
        const response = await fetch("/api/employees");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load employees.");
        }

        setEmployees(data.employees || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchEmployees();
  }, []);

  const filteredEmployees = useMemo(() => {
    return employees.filter((employee) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        employee.name.toLowerCase().includes(searchText) ||
        employee.employeeId.toLowerCase().includes(searchText) ||
        employee.email.toLowerCase().includes(searchText);

      const matchesStatus =
        status === "ALL" || employee.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [employees, search, status]);

  const benchCount = employees.filter(
    (employee) => employee.status === "BENCH"
  ).length;

  const reservedCount = employees.filter(
    (employee) => employee.status === "RESERVED"
  ).length;

  const allocatedCount = employees.filter(
    (employee) => employee.status === "ALLOCATED"
  ).length;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeading}>
        <div>
          <h2>Employee Management</h2>
          <p>Manage and monitor all registered employees.</p>
        </div>

        <button className={styles.addButton}>
          <span>＋</span> Add Employee
        </button>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statInfo}>
            <p>Total Employees</p>
            <h3>{employees.length}</h3>
          </div>
          <div className={styles.statIcon}>👥</div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statInfo}>
            <p>On Bench</p>
            <h3>{benchCount}</h3>
          </div>
          <div className={styles.statIcon}>💼</div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statInfo}>
            <p>Reserved</p>
            <h3>{reservedCount}</h3>
          </div>
          <div className={styles.statIcon}>🔖</div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statInfo}>
            <p>Allocated</p>
            <h3>{allocatedCount}</h3>
          </div>
          <div className={styles.statIcon}>✓</div>
        </div>
      </div>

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

        <div className={styles.tableWrapper}>
          <table className={styles.employeeTable}>
            <thead>
              <tr>
                <th>EMPLOYEE</th>
                <th>EMPLOYEE ID</th>
                <th>DESIGNATION</th>
                <th>EXPERIENCE</th>
                <th>STATUS</th>
                <th>JOINING DATE</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className={styles.messageCell}>
                    Loading employees...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="6" className={styles.messageCell}>
                    {error}
                  </td>
                </tr>
              ) : filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan="6" className={styles.messageCell}>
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
                      <div className={styles.employeeName}>
                        <div className={styles.avatar}>
                          {employee.name.charAt(0).toUpperCase()}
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
                          styles[employee.status.toLowerCase()]
                        }`}
                      >
                        {employee.status}
                      </span>
                    </td>

                    <td>
                      {new Date(employee.joiningDate).toLocaleDateString(
                        "en-IN"
                      )}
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
