"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./add-employee.module.css";

const steps = ["Personal", "Address", "Professional", "Employment"];

const addressFields = [
  ["roadNumber", "Road / Route Number", "Enter road or route number"],
  ["street", "Street", "Enter street name"],
  ["village", "Village", "Enter village"],
  ["district", "District", "Enter district"],
  ["pincode", "Pincode", "Enter 6-digit pincode"],
];

const emptyAddress = {
  roadNumber: "",
  street: "",
  village: "",
  district: "",
  pincode: "",
};

export default function AddEmployeePage() {
  const router = useRouter();

  const [step, setStep] = useState(0);
  const [sameAsCurrent, setSameAsCurrent] = useState(false);

  const [formData, setFormData] = useState({
    employeeId: "",
    name: "",
    email: "",
    contactNumber: "",
    bloodGroup: "",

    currentAddress: { ...emptyAddress },
    permanentAddress: { ...emptyAddress },

    experience: "0",
    skills: "",
    designation: "",

    joiningDate: "",
    benchStartDate: "",
    status: "BENCH",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Handle current and permanent address changes
  function handleAddressChange(addressType, field, value) {
    setFormData((previous) => {
      const updatedAddress = {
        ...previous[addressType],
        [field]: value,
      };

      return {
        ...previous,
        [addressType]: updatedAddress,

        ...(addressType === "currentAddress" && sameAsCurrent
          ? { permanentAddress: { ...updatedAddress } }
          : {}),
      };
    });
  }

  // Copy current address to permanent address
  function handleSameAddress(event) {
    const checked = event.target.checked;

    setSameAsCurrent(checked);

    if (checked) {
      setFormData((previous) => ({
        ...previous,
        permanentAddress: { ...previous.currentAddress },
      }));
    }
  }

  function nextStep() {
    const section = document.getElementById(`step-${step}`);

    const requiredFields = section.querySelectorAll("[required]");

    for (const field of requiredFields) {
      if (!field.checkValidity()) {
        field.reportValidity();
        return;
      }
    }

    setError("");
    setStep((previous) => previous + 1);
  }

  function previousStep() {
    setError("");
    setStep((previous) => previous - 1);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/employees", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          experience: Number(formData.experience),
          skills: formData.skills
            .split(",")
            .map((skill) => skill.trim())
            .filter(Boolean),
          benchStartDate: formData.benchStartDate || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to add employee.");
      }

      alert("Employee added successfully!");

      router.push("/employees");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Reusable address fields
  function renderAddress(addressType) {
    const isPermanent = addressType === "permanentAddress";

    return (
      <div className={styles.formGrid}>
        {addressFields.map(([name, label, placeholder]) => (
          <div
            className={`${styles.field} ${
              name === "pincode" ? styles.fullWidth : ""
            }`}
            key={`${addressType}-${name}`}
          >
            <label>{label}</label>

            <input
              type="text"
              value={formData[addressType][name]}
              onChange={(event) => {
                const value =
                  name === "pincode"
                    ? event.target.value.replace(/\D/g, "").slice(0, 6)
                    : event.target.value;

                handleAddressChange(addressType, name, value);
              }}
              placeholder={placeholder}
              inputMode={name === "pincode" ? "numeric" : "text"}
              maxLength={name === "pincode" ? 6 : undefined}
              disabled={isPermanent && sameAsCurrent}
            />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* PAGE HEADING */}
      <div className={styles.heading}>
        <div>
          <h2>Add New Employee</h2>
          <p>Register a new employee in the bench management system.</p>
        </div>

        <button
          type="button"
          className={styles.backButton}
          onClick={() => router.push("/employees")}
        >
          ← Back to Employees
        </button>
      </div>

      <div className={styles.form}>
        {/* STEP INDICATOR */}
        <div className={styles.stepper}>
          {steps.map((title, index) => (
            <div
              key={title}
              className={`${styles.stepItem} ${
                index <= step ? styles.activeStep : ""
              } ${index < step ? styles.completedStep : ""}`}
            >
              <div className={styles.stepCircle}>
                {index < step ? "✓" : index + 1}
              </div>

              <span className={styles.stepTitle}>{title}</span>
            </div>
          ))}
        </div>

        <div className={styles.progressTrack}>
          <div
            className={styles.progressFill}
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>

        <form onSubmit={handleSubmit}>
          {/* STEP 1: PERSONAL */}

          <div id="step-0" className={styles.formSection} hidden={step !== 0}>
            <div className={styles.sectionHeading}>
              <h3>Personal Information</h3>
              <p>Enter the employees personal and contact details.</p>
            </div>

            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label>Employee ID *</label>
                <input
                  name="employeeId"
                  value={formData.employeeId}
                  onChange={handleChange}
                  placeholder="e.g. CI001"
                  required
                />
              </div>

              <div className={styles.field}>
                <label>Full Name *</label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter employee name"
                  required
                />
              </div>

              <div className={styles.field}>
                <label>Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="employee@example.com"
                  required
                />
              </div>

              <div className={styles.field}>
                <label>Contact Number *</label>
                <input
                  type="tel"
                  name="contactNumber"
                  value={formData.contactNumber}
                  onChange={handleChange}
                  placeholder="Enter contact number"
                  required
                />
              </div>

              <div className={styles.field}>
                <label>Blood Group</label>
                <select
                  name="bloodGroup"
                  value={formData.bloodGroup}
                  onChange={handleChange}
                >
                  <option value="">Select blood group</option>

                  {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                    (group) => (
                      <option key={group} value={group}>
                        {group}
                      </option>
                    ),
                  )}
                </select>
              </div>
            </div>
          </div>

          {/* STEP 2: ADDRESS */}

          <div id="step-1" className={styles.formSection} hidden={step !== 1}>
            <div className={styles.sectionHeading}>
              <h3>Address Information</h3>
              <p>Enter the employees current and permanent address.</p>
            </div>

            {/* CURRENT ADDRESS */}
            <div className={styles.addressSection}>
              <h4>Current Address</h4>

              {renderAddress("currentAddress")}
            </div>

            {/* PERMANENT ADDRESS */}
            <div className={styles.addressSection}>
              <div className={styles.addressHeader}>
                <h4>Permanent Address</h4>

                <label className={styles.sameAddressCheckbox}>
                  <input
                    type="checkbox"
                    checked={sameAsCurrent}
                    onChange={handleSameAddress}
                  />

                  <span>Same as Current Address</span>
                </label>
              </div>

              {sameAsCurrent && (
                <p className={styles.addressHint}>
                  <span>✓</span> Permanent address copied from current address.
                </p>
              )}

              {renderAddress("permanentAddress")}
            </div>
          </div>

          {/* STEP 3: PROFESSIONAL */}

          <div id="step-2" className={styles.formSection} hidden={step !== 2}>
            <div className={styles.sectionHeading}>
              <h3>Professional Information</h3>
              <p>Enter the employees professional details and skills.</p>
            </div>

            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label>Designation</label>
                <input
                  name="designation"
                  value={formData.designation}
                  onChange={handleChange}
                  placeholder="e.g. Software Engineer"
                />
              </div>

              <div className={styles.field}>
                <label>Experience (Years)</label>
                <input
                  type="number"
                  name="experience"
                  value={formData.experience}
                  onChange={handleChange}
                  min="0"
                  step="0.5"
                />
              </div>

              <div className={`${styles.field} ${styles.fullWidth}`}>
                <label>Technical Skills</label>
                <input
                  name="skills"
                  value={formData.skills}
                  onChange={handleChange}
                  placeholder="Java, Python, SQL, React"
                />

                <span className={styles.hint}>
                  Separate multiple skills with commas.
                </span>
              </div>
            </div>
          </div>

          {/* STEP 4: EMPLOYMENT */}

          <div id="step-3" className={styles.formSection} hidden={step !== 3}>
            <div className={styles.sectionHeading}>
              <h3>Employment Information</h3>
              <p>Enter the employees joining and bench details.</p>
            </div>

            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label>Joining Date *</label>
                <input
                  type="date"
                  name="joiningDate"
                  value={formData.joiningDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className={styles.field}>
                <label>Bench Start Date</label>
                <input
                  type="date"
                  name="benchStartDate"
                  value={formData.benchStartDate}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div className={styles.field}>
              <label>Employee Status *</label>

              <select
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
            <div className={styles.note}>
              <strong>Selected Employee Status: {formData.status}</strong>
              <p>The employee will be registered with the selected status.</p>
            </div>
          </div>

          {/* ERROR MESSAGE */}

          {error && <div className={styles.errorMessage}>{error}</div>}

          {/* NAVIGATION BUTTONS */}

          <div className={styles.formActions}>
            {step > 0 && (
              <button
                type="button"
                className={styles.previousButton}
                onClick={previousStep}
                disabled={loading}
              >
                ← Previous
              </button>
            )}

            <button
              type="button"
              className={styles.cancelButton}
              onClick={() => router.push("/employees")}
              disabled={loading}
            >
              Cancel
            </button>

            {step < 3 ? (
              <button
                type="button"
                className={styles.nextButton}
                onClick={nextStep}
              >
                Next Step →
              </button>
            ) : (
              <button
                type="submit"
                className={styles.submitButton}
                disabled={loading}
              >
                {loading ? "Saving..." : "Save Employee ✓"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
