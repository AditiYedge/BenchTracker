
"use client";

import { useEffect, useState } from "react";

export default function ClientsPage() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    companyName: "",
    contactPerson: "",
    email: "",
    phone: "",
    website: "",
    location: "",
    address: "",
    description: "",
  });

  async function fetchClients() {
    try {
      const response = await fetch("/api/clients");
      const data = await response.json();

      if (response.ok) {
        setClients(data.clients || []);
      } else {
        setMessage(data.message || "Failed to load clients");
      }
    } catch (error) {
      setMessage("Something went wrong while loading clients");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchClients();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    try {
      const response = await fetch("/api/clients", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Failed to add client");
        return;
      }

      setMessage("Client added successfully!");

      setFormData({
        companyName: "",
        contactPerson: "",
        email: "",
        phone: "",
        website: "",
        location: "",
        address: "",
        description: "",
      });

      setShowForm(false);
      fetchClients();
    } catch (error) {
      setMessage("Something went wrong while adding client");
    }
  }

  const filteredClients = clients.filter((client) =>
    `${client.companyName} ${client.contactPerson} ${client.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const styles = {
    page: {
      padding: "28px",
      color: "#26352c",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: "16px",
      marginBottom: "24px",
    },
    heading: {
      fontSize: "26px",
      fontWeight: "700",
      margin: "0 0 6px",
    },
    muted: {
      color: "#718078",
      margin: 0,
      fontSize: "14px",
    },
    button: {
      background: "#16834a",
      color: "white",
      border: "none",
      padding: "11px 18px",
      borderRadius: "7px",
      cursor: "pointer",
      fontWeight: "600",
    },
    card: {
      background: "white",
      padding: "22px",
      borderRadius: "10px",
      border: "1px solid #e5ebe7",
      marginBottom: "20px",
    },
    input: {
      width: "100%",
      padding: "11px",
      border: "1px solid #d7e0da",
      borderRadius: "6px",
      marginTop: "7px",
      boxSizing: "border-box",
      fontSize: "14px",
    },
    field: {
      marginBottom: "16px",
    },
    label: {
      fontSize: "13px",
      fontWeight: "600",
    },
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
      gap: "16px",
    },
    table: {
      width: "100%",
      borderCollapse: "collapse",
      textAlign: "left",
    },
    cell: {
      padding: "14px 12px",
      borderBottom: "1px solid #edf0ee",
      fontSize: "14px",
    },
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.heading}>Clients</h1>
          <p style={styles.muted}>
            Manage your company clients and their details.
          </p>
        </div>

        <button
          style={styles.button}
          onClick={() => {
            setShowForm(!showForm);
            setMessage("");
          }}
        >
          {showForm ? "Close Form" : "+ Add Client"}
        </button>
      </div>

      {message && (
        <div style={{ ...styles.card, color: "#16834a" }}>
          {message}
        </div>
      )}

      {showForm && (
        <div style={styles.card}>
          <h2 style={{ fontSize: "19px", marginTop: 0 }}>
            Add New Client
          </h2>

          <form onSubmit={handleSubmit}>
            <div style={styles.grid}>
              <div style={styles.field}>
                <label style={styles.label}>Company Name *</label>
                <input
                  style={styles.input}
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Contact Person *</label>
                <input
                  style={styles.input}
                  name="contactPerson"
                  value={formData.contactPerson}
                  onChange={handleChange}
                  required
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Email *</label>
                <input
                  style={styles.input}
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Phone Number *</label>
                <input
                  style={styles.input}
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Website</label>
                <input
                  style={styles.input}
                  name="website"
                  value={formData.website}
                  onChange={handleChange}
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Location</label>
                <input
                  style={styles.input}
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Address</label>
              <textarea
                style={styles.input}
                name="address"
                rows="2"
                value={formData.address}
                onChange={handleChange}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Description</label>
              <textarea
                style={styles.input}
                name="description"
                rows="3"
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            <button type="submit" style={styles.button}>
              Save Client
            </button>
          </form>
        </div>
      )}

      <div style={styles.card}>
        <h2 style={{ fontSize: "19px", marginTop: 0 }}>
          Registered Clients ({clients.length})
        </h2>

        <input
          style={styles.input}
          placeholder="Search by company name, contact person or email..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        {loading ? (
          <p style={styles.muted}>Loading clients...</p>
        ) : filteredClients.length === 0 ? (
          <p style={{ ...styles.muted, marginTop: "20px" }}>
            {clients.length === 0
              ? "No clients registered yet. Click Add Client to get started."
              : "No matching clients found."}
          </p>
        ) : (
          <div style={{ overflowX: "auto", marginTop: "18px" }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.cell}>Company Name</th>
                  <th style={styles.cell}>Contact Person</th>
                  <th style={styles.cell}>Email</th>
                  <th style={styles.cell}>Phone</th>
                  <th style={styles.cell}>Location</th>
                </tr>
              </thead>

              <tbody>
                {filteredClients.map((client) => (
                  <tr key={client._id}>
                    <td style={styles.cell}>
                      <strong>{client.companyName}</strong>
                    </td>
                    <td style={styles.cell}>{client.contactPerson}</td>
                    <td style={styles.cell}>{client.email}</td>
                    <td style={styles.cell}>{client.phone}</td>
                    <td style={styles.cell}>
                      {client.location || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
