"use client";

import { useMemo, useState } from "react";

const EXAMPLE_JSON = `[
  {"roll_no": 601, "marks": 33.5},
  {"roll_no": 611, "marks": 34.5},
  {"roll_no": 831, "marks": "Absent"}
]`;

function emptyRow() {
  return { roll_no: "", marks: "" };
}

function normalizeImportedRows(input) {
  const parsed = JSON.parse(input);
  if (!Array.isArray(parsed)) throw new Error("JSON must be an array.");
  return parsed.map((item, index) => {
    const rollNo = item.roll_no ?? item.rollNo ?? item.roll ?? item["Roll #"];
    const marks = item.marks ?? item.Marks ?? item.number ?? item.obtained;
    if (rollNo === undefined || rollNo === null || String(rollNo).trim() === "") {
      throw new Error(`Row ${index + 1}: roll_no is missing.`);
    }
    return {
      roll_no: String(rollNo).trim(),
      marks: marks === null || marks === undefined ? "" : String(marks).trim(),
    };
  });
}

export default function AdminPage() {
  const [form, setForm] = useState({
    className: "1st Year",
    section: "C1",
    subject: "",
    testName: "December Test 2026",
    totalMarks: "",
    teacherName: "",
    studentsPresent: "",
  });
  const [rows, setRows] = useState([emptyRow(), emptyRow(), emptyRow()]);
  const [jsonText, setJsonText] = useState(EXAMPLE_JSON);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [saving, setSaving] = useState(false);

  const presentCount = useMemo(
    () =>
      rows.filter((r) => String(r.roll_no).trim() && String(r.marks).trim().toLowerCase() !== "absent" && String(r.marks).trim() !== "").length,
    [rows]
  );
  const absentCount = useMemo(
    () =>
      rows.filter((r) => String(r.roll_no).trim() && (String(r.marks).trim().toLowerCase() === "absent" || String(r.marks).trim() === "")).length,
    [rows]
  );

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function updateRow(index, key, value) {
    setRows((prev) => prev.map((row, i) => (i === index ? { ...row, [key]: value } : row)));
  }

  function addRow() {
    setRows((prev) => [...prev, emptyRow()]);
  }

  function removeRow(index) {
    setRows((prev) => (prev.length === 1 ? prev : prev.filter((_, i) => i !== index)));
  }

  function importJson() {
    try {
      const imported = normalizeImportedRows(jsonText);
      if (imported.length === 0) throw new Error("JSON array is empty.");
      setRows(imported);
      setStatus({ type: "success", message: `Imported ${imported.length} rows from JSON. Review and click Save.` });
    } catch (err) {
      setStatus({ type: "error", message: `JSON import failed: ${err.message}` });
    }
  }

  function appendJson() {
    try {
      const imported = normalizeImportedRows(jsonText);
      if (imported.length === 0) throw new Error("JSON array is empty.");
      setRows((prev) => {
        const base = prev.filter((r) => String(r.roll_no).trim() || String(r.marks).trim());
        return [...base, ...imported];
      });
      setStatus({ type: "success", message: `Appended ${imported.length} rows from JSON. Review and click Save.` });
    } catch (err) {
      setStatus({ type: "error", message: `JSON import failed: ${err.message}` });
    }
  }

  function copyExample() {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(EXAMPLE_JSON).then(
        () => setStatus({ type: "success", message: "Example JSON copied to clipboard." }),
        () => setStatus({ type: "error", message: "Could not copy example JSON." })
      );
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    setStatus({ type: "", message: "" });

    const cleanedRows = rows
      .map((r) => ({ roll_no: String(r.roll_no).trim(), marks: String(r.marks).trim() }))
      .filter((r) => r.roll_no !== "" || r.marks !== "");

    if (!form.className || !form.section || !form.subject || !form.totalMarks) {
      setStatus({ type: "error", message: "Class, Section, Subject and Total Marks are required." });
      return;
    }
    if (cleanedRows.length === 0) {
      setStatus({ type: "error", message: "Add at least one roll number row." });
      return;
    }
    const badRow = cleanedRows.find((r) => !r.roll_no);
    if (badRow) {
      setStatus({ type: "error", message: "Every row must have a roll number." });
      return;
    }

    const payload = {
      className: form.className.trim(),
      section: form.section.trim(),
      subject: form.subject.trim(),
      testName: form.testName.trim(),
      totalMarks: Number(form.totalMarks),
      teacherName: form.teacherName.trim(),
      studentsPresent: form.studentsPresent === "" ? "" : Number(form.studentsPresent),
      results: cleanedRows.map((r) => ({
        roll_no: Number(r.roll_no),
        marks:
          r.marks === "" || r.marks.toLowerCase() === "absent"
            ? "Absent"
            : Number(r.marks),
      })),
    };

    setSaving(true);
    try {
      const res = await fetch("/api/admin/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Save failed.");
      }
      setStatus({ type: "success", message: data.message || "Saved successfully." });
    } catch (err) {
      setStatus({ type: "error", message: err.message || "Save failed." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Enter subject details, then add roll numbers and marks manually or import JSON.</p>
        </div>
        <button
          type="submit"
          form="admin-form"
          className="admin-btn admin-btn-primary admin-save-btn"
          disabled={saving}
        >
          {saving ? "Saving..." : "Save to Supabase"}
        </button>
      </header>

      {status.message && (
        <div className={status.type === "error" ? "alert" : "admin-status admin-status-success"}>
          {status.message}
        </div>
      )}

      <form id="admin-form" onSubmit={handleSave} className="admin-grid">
        <div className="admin-col">
          <section className="admin-card">
            <div className="admin-card-head">
              <h2>Subject / Test Details</h2>
            </div>
            <div className="admin-fields">
              <div className="admin-field">
                <label htmlFor="className">Class</label>
                <input id="className" value={form.className} onChange={(e) => updateField("className", e.target.value)} placeholder="e.g. 1st Year" required />
              </div>
              <div className="admin-field">
                <label htmlFor="section">Section</label>
                <input id="section" value={form.section} onChange={(e) => updateField("section", e.target.value)} placeholder="e.g. C1" required />
              </div>
              <div className="admin-field admin-field-full">
                <label htmlFor="subject">Subject</label>
                <input id="subject" value={form.subject} onChange={(e) => updateField("subject", e.target.value)} placeholder="e.g. Mathematics" required />
              </div>
              <div className="admin-field">
                <label htmlFor="testName">Test Name</label>
                <input id="testName" value={form.testName} onChange={(e) => updateField("testName", e.target.value)} placeholder="e.g. December Test 2026" />
              </div>
              <div className="admin-field">
                <label htmlFor="totalMarks">Total Marks</label>
                <input id="totalMarks" type="number" step="any" value={form.totalMarks} onChange={(e) => updateField("totalMarks", e.target.value)} placeholder="e.g. 100" required />
              </div>
              <div className="admin-field">
                <label htmlFor="teacherName">Teacher Name</label>
                <input id="teacherName" value={form.teacherName} onChange={(e) => updateField("teacherName", e.target.value)} placeholder="e.g. Mehak Jan" />
              </div>
              <div className="admin-field">
                <label htmlFor="studentsPresent">Students Present (optional)</label>
                <input id="studentsPresent" type="number" value={form.studentsPresent} onChange={(e) => updateField("studentsPresent", e.target.value)} placeholder="Auto-calculated if empty" />
              </div>
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-card-head">
              <h2>Import JSON</h2>
              <button type="button" className="admin-btn admin-btn-ghost admin-btn-xs" onClick={copyExample}>
                Copy Example
              </button>
            </div>
            <p className="admin-card-sub">Paste a JSON array containing only roll number and marks. Exact example:</p>
            <pre className="admin-code">{EXAMPLE_JSON}</pre>
            <textarea
              className="admin-textarea"
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              rows={8}
              placeholder={EXAMPLE_JSON}
            />
            <div className="admin-btn-row">
              <button type="button" className="admin-btn admin-btn-outline" onClick={importJson}>
                Replace Rows with JSON
              </button>
              <button type="button" className="admin-btn admin-btn-outline" onClick={appendJson}>
                Append JSON Rows
              </button>
            </div>
          </section>

          <aside className="admin-note">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
            <div>
              <strong>Notes</strong>
              <p>
                This page saves data to Supabase using the local server API (<code>/api/admin/save</code>). It is for local use and should not be pushed until you finalize it.
                Existing schema is used: class, section, subject, test, total marks, teacher, absent roll numbers, and per-roll marks/status.
              </p>
            </div>
          </aside>
        </div>

        <div className="admin-col">
          <section className="admin-card">
            <div className="admin-card-head admin-table-head">
              <div>
                <h2>Roll Numbers &amp; Marks</h2>
                <p className="admin-card-sub">
                  Enter marks as a number, or type <strong>Absent</strong> (or leave marks empty) for absent students.
                </p>
              </div>
              <div className="admin-pills">
                <span className="admin-pill">
                  Rows <strong>{rows.filter((r) => String(r.roll_no).trim() || String(r.marks).trim()).length}</strong>
                </span>
                <span className="admin-pill admin-pill-pass">
                  Present <strong>{presentCount}</strong>
                </span>
                <span className="admin-pill admin-pill-absent">
                  Absent/blank <strong>{absentCount}</strong>
                </span>
              </div>
            </div>

            <div className="table-wrap admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Roll No</th>
                    <th>Marks / Absent</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td>
                        <input
                          className="admin-input-cell"
                          type="number"
                          value={row.roll_no}
                          onChange={(e) => updateRow(index, "roll_no", e.target.value)}
                          placeholder="e.g. 601"
                        />
                      </td>
                      <td>
                        <input
                          className="admin-input-cell"
                          type="text"
                          value={row.marks}
                          onChange={(e) => updateRow(index, "marks", e.target.value)}
                          placeholder="e.g. 33.5 or Absent"
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="admin-icon-btn"
                          onClick={() => removeRow(index)}
                          aria-label={`Remove row ${index + 1}`}
                          title="Remove row"
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="admin-table-foot">
              <button type="button" className="admin-btn admin-btn-outline admin-btn-sm" onClick={addRow}>
                + Add Row
              </button>
            </div>
          </section>
        </div>
      </form>
    </div>
  );
}
