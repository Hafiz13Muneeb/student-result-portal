"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Award,
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  GraduationCap,
  Hash,
  Landmark,
  Percent,
  Printer,
  Search,
  Users,
  X,
} from "lucide-react";

const STORAGE_KEY = "srp:last-search";

const INSTITUTION = "Government Graduate College of Science, Faisalabad";
const PASSING_PERCENT = 33;

function getGrade(percent) {
  if (percent >= 80) return "A+";
  if (percent >= 70) return "A";
  if (percent >= 60) return "B";
  if (percent >= 50) return "C";
  if (percent >= 40) return "D";
  if (percent >= 33) return "E";
  return "F";
}

function buildResult(group, rollNo) {
  const rows = [];
  let totalObtained = 0;
  let totalMax = 0;
  let hasAbsent = false;
  let hasFail = false;

  group.subjects.forEach((subj) => {
    const record = subj.results.find((r) => Number(r.roll_no) === rollNo);
    if (!record) return;

    const maxMarks = Number(subj.totalMarks) || 0;
    const isAbsent =
      record.status === "absent" ||
      record.marks === null ||
      record.marks === undefined;

    if (isAbsent) {
      hasAbsent = true;
      rows.push({
        subject: subj.subject,
        test: subj.test || "-",
        obtained: "Absent",
        marks: null,
        total: maxMarks,
        percentText: "-",
        grade: "-",
        statusText: "Absent",
        badgeClass: "badge-absent",
      });
    } else {
      const marks = Number(record.marks);
      const pct = maxMarks > 0 ? (marks / maxMarks) * 100 : 0;
      const passed = pct >= PASSING_PERCENT;
      if (!passed) hasFail = true;

      totalObtained += marks;
      totalMax += maxMarks;

      rows.push({
        subject: subj.subject,
        test: subj.test || "-",
        obtained: marks,
        marks,
        total: maxMarks,
        percentText: pct.toFixed(1) + "%",
        grade: getGrade(pct),
        statusText: passed ? "Pass" : "Fail",
        badgeClass: passed ? "badge-pass" : "badge-fail",
      });
    }
  });

  const overallPct = totalMax > 0 ? (totalObtained / totalMax) * 100 : null;
  return {
    rows,
    totalObtained,
    totalMax,
    hasAbsent,
    hasFail,
    overallPct,
    summary:
      totalMax > 0
        ? `${totalObtained} / ${totalMax} (${overallPct.toFixed(1)}%, ${getGrade(overallPct)})`
        : hasAbsent
          ? "Absent"
          : "-",
  };
}

// Presentational only: maps a percentage to an existing theme-based badge style.
function performanceTier(row) {
  if (row.marks === null || row.marks === undefined) return "tier-absent";
  const pct = row.total > 0 ? (row.marks / row.total) * 100 : 0;
  if (pct >= 70) return "tier-high";
  if (pct >= 40) return "tier-average";
  if (pct >= PASSING_PERCENT) return "tier-borderline";
  return "tier-fail";
}

function performanceWidth(row) {
  if (row.marks === null || row.marks === undefined || !row.total) return 0;
  return Math.max(0, Math.min(100, (row.marks / row.total) * 100));
}

export default function ResultPortal({ classes, dataError }) {
  const uniqueClasses = useMemo(
    () => [...new Set(classes.map((c) => c.className))],
    [classes]
  );

  const [className, setClassName] = useState("");
  const [section, setSection] = useState("");
  const [roll, setRoll] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [youIdentity, setYouIdentity] = useState(null);

  const [friendClass, setFriendClass] = useState("");
  const [friendSection, setFriendSection] = useState("");
  const [friendRoll, setFriendRoll] = useState("");
  const [compareError, setCompareError] = useState("");
  const [comparison, setComparison] = useState(null);

  // UI-only feedback states.
  const [compareOpen, setCompareOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  function sectionsFor(value) {
    return [
      ...new Set(
        classes.filter((c) => c.className === value).map((c) => c.section)
      ),
    ];
  }

  function findGroup(cls, sec) {
    return classes.find((c) => c.className === cls && c.section === sec);
  }

  function runSearch(cls, sec, rollValue, { persist = true } = {}) {
    setError("");
    setResult(null);
    setComparison(null);
    setYouIdentity(null);

    if (!cls || !sec || !String(rollValue).trim()) {
      setError("Please select Class, Section, and enter a valid Roll Number.");
      return false;
    }

    const group = findGroup(cls, sec);
    if (!group) {
      setError("Selected Class and Section not found in data.");
      return false;
    }

    const normalizedRoll = String(rollValue).trim();
    const found = buildResult(group, Number(normalizedRoll));
    if (found.rows.length === 0) {
      setError(`No result found for Roll No ${normalizedRoll} in ${cls} (${sec}).`);
      return false;
    }

    setResult(found);
    setYouIdentity({ className: cls, section: sec, roll: normalizedRoll });
    setFriendClass(cls);
    setFriendSection(sec);
    setFriendRoll("");
    setCompareError("");

    if (persist && typeof window !== "undefined") {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ className: cls, section: sec, roll: normalizedRoll })
      );
    }
    return true;
  }

  function handleSearch(e) {
    e.preventDefault();
    runSearch(className, section, roll, { persist: true });
  }

  function clearSavedRoll() {
    if (typeof window !== "undefined") localStorage.removeItem(STORAGE_KEY);
    setClassName("");
    setSection("");
    setRoll("");
    setResult(null);
    setYouIdentity(null);
    setError("");
    setComparison(null);
    setCompareError("");
  }

  useEffect(() => {
    if (typeof window === "undefined" || classes.length === 0) return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved?.className || !saved?.section || !saved?.roll) return;
      const group = findGroup(saved.className, saved.section);
      if (!group) return;
      setClassName(saved.className);
      setSection(saved.section);
      setRoll(String(saved.roll));
      // Auto-show last searched result.
      const found = buildResult(group, Number(saved.roll));
      if (found.rows.length === 0) return;
      setResult(found);
      setYouIdentity({ className: saved.className, section: saved.section, roll: String(saved.roll) });
      setFriendClass(saved.className);
      setFriendSection(saved.section);
    } catch {
      // ignore malformed localStorage
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classes]);

  function handleCompare(e) {
    e.preventDefault();
    setCompareError("");
    setComparison(null);

    if (!friendClass || !friendSection || !friendRoll.trim()) {
      setCompareError("Please select Friend's Class, Section, and enter a valid Roll Number.");
      return;
    }

    const friendGroup = findGroup(friendClass, friendSection);
    if (!friendGroup) {
      setCompareError("Friend's Class and Section not found in data.");
      return;
    }

    const friendRollNo = Number(friendRoll.trim());
    if (
      youIdentity &&
      friendClass === youIdentity.className &&
      friendSection === youIdentity.section &&
      friendRollNo === Number(youIdentity.roll)
    ) {
      setCompareError("This is the same roll number as yours. Enter a friend's roll number.");
      return;
    }

    const friend = buildResult(friendGroup, friendRollNo);
    if (friend.rows.length === 0) {
      setCompareError(
        `No result found for Roll No ${friendRollNo} in ${friendClass} (${friendSection}).`
      );
      return;
    }

    const youGroup = findGroup(youIdentity.className, youIdentity.section);
    const you = buildResult(youGroup, Number(youIdentity.roll));

    const youMap = new Map(you.rows.map((r) => [r.subject, r]));
    const friendMap = new Map(friend.rows.map((r) => [r.subject, r]));
    const subjects = [...new Set([...youMap.keys(), ...friendMap.keys()])];

    function diffFor(subject) {
      const a = youMap.get(subject);
      const b = friendMap.get(subject);
      if (a && b && a.marks !== null && b.marks !== null) return a.marks - b.marks;
      return null;
    }

    let youAhead = 0;
    let friendAhead = 0;
    subjects.forEach((subject) => {
      const diff = diffFor(subject);
      if (diff > 0) youAhead++;
      else if (diff < 0) friendAhead++;
    });

    let verdict;
    if (you.overallPct === null || friend.overallPct === null) {
      verdict = "Comparison unavailable because one result is marked Absent.";
    } else {
      const d = you.overallPct - friend.overallPct;
      const who = d > 0 ? "You are ahead" : d < 0 ? "Your friend is ahead" : "Both are equal";
      verdict = `${who} overall by ${Math.abs(d).toFixed(1)}% — You: ${you.summary}, Friend: ${friend.summary}. Subject wins: you ${youAhead}, friend ${friendAhead}.`;
    }

    setComparison({
      you,
      friend,
      subjects,
      diffFor,
      verdict,
      friendRollNo,
      friendClass,
      friendSection,
    });
  }

  function copyResult() {
    if (!result || !youIdentity || typeof navigator === "undefined" || !navigator.clipboard) return;
    const lines = [
      INSTITUTION,
      `Roll No: ${youIdentity.roll} — ${youIdentity.className}, Section ${youIdentity.section}`,
      `Total Obtained: ${result.totalMax > 0 ? `${result.totalObtained} / ${result.totalMax}` : "Absent"}`,
      `Percentage: ${result.overallPct !== null ? result.overallPct.toFixed(1) + "%" : "-"}`,
      `Overall Grade: ${result.overallPct !== null ? getGrade(result.overallPct) : "-"}`,
      "",
      "Subject | Test | Obtained | Total | Percentage | Grade | Status",
      ...result.rows.map(
        (r) => `${r.subject} | ${r.test} | ${r.obtained} | ${r.total} | ${r.percentText} | ${r.grade} | ${r.statusText}`
      ),
    ];
    navigator.clipboard.writeText(lines.join("\n")).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
      () => setCopied(false)
    );
  }

  return (
    <div className="portal-shell">
      <header className="portal-header">
        <div className="portal-brand">
          <div className="portal-brand-icon">
            <Landmark size={22} strokeWidth={1.8} />
          </div>
          <div>
            <h1>{INSTITUTION}</h1>
            <p>Select your class and section, then enter your roll number to view your result.</p>
          </div>
        </div>
      </header>

      {dataError && <div className="alert">{dataError}</div>}

      <div className="card portal-search-card">
        <form onSubmit={handleSearch} className="portal-toolbar">
          <div className="portal-field">
            <label htmlFor="classSelect">
              <BookOpen size={14} /> Class
            </label>
            <select
              id="classSelect"
              value={className}
              onChange={(e) => {
                setClassName(e.target.value);
                setSection("");
              }}
              required
            >
              <option value="">Select Class</option>
              {uniqueClasses.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>
          <div className="portal-field">
            <label htmlFor="sectionSelect">
              <Users size={14} /> Section
            </label>
            <select
              id="sectionSelect"
              value={section}
              onChange={(e) => setSection(e.target.value)}
              required
              disabled={!className}
            >
              <option value="">Select Section</option>
              {sectionsFor(className).map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
            </select>
          </div>
          <div className="portal-field">
            <label htmlFor="rollInput">
              <Hash size={14} /> Roll Number
            </label>
            <input
              type="number"
              id="rollInput"
              placeholder="e.g. 601"
              value={roll}
              onChange={(e) => setRoll(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="portal-find-btn">
            <Search size={16} /> Find Result
          </button>
        </form>

        {youIdentity && (
          <div className="saved-roll-row">
            <span className="saved-roll-chip">
              <Check size={13} />
              <span>
                Saved on device: Roll <strong>{youIdentity.roll}</strong> ({youIdentity.className} - {youIdentity.section})
              </span>
              <button
                type="button"
                className="saved-roll-clear"
                onClick={clearSavedRoll}
                aria-label="Clear saved roll"
                title="Clear saved roll"
              >
                <X size={13} />
              </button>
            </span>
          </div>
        )}
      </div>

      {error && <div className="alert">{error}</div>}

      {result && (
        <div className="card portal-result-card">
          <div className="summary-header portal-result-header">
            <div className="portal-result-identity">
              <div className="portal-result-avatar">
                <GraduationCap size={20} />
              </div>
              <div>
                <h2>Roll No: {youIdentity.roll}</h2>
                <div className="summary-meta">
                  {youIdentity.className} — Section {youIdentity.section}
                </div>
              </div>
              {result.totalMax === 0 && result.hasAbsent ? (
                <span className="badge badge-absent">Absent</span>
              ) : result.hasFail || result.hasAbsent ? (
                <span className="badge badge-fail">Needs Review / Fail</span>
              ) : (
                <span className="badge badge-pass">Pass</span>
              )}
            </div>
            <div className="portal-actions no-print">
              <button type="button" className="portal-action-btn" onClick={() => window.print()}>
                <Printer size={15} /> Print / Save PDF
              </button>
              <button type="button" className="portal-action-btn" onClick={copyResult}>
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? "Copied!" : "Copy / Share Result"}
              </button>
            </div>
          </div>

          <div className="stats-grid portal-stats">
            <div className="stat-box portal-stat">
              <div className="portal-stat-label">
                <Award size={15} /> <span>Total Obtained</span>
              </div>
              <div className="value">
                {result.totalMax > 0 ? `${result.totalObtained} / ${result.totalMax}` : "Absent"}
              </div>
            </div>
            <div className="stat-box portal-stat">
              <div className="portal-stat-label">
                <Percent size={15} /> <span>Percentage</span>
              </div>
              <div className="value">
                {result.overallPct !== null ? result.overallPct.toFixed(1) + "%" : "-"}
              </div>
            </div>
            <div className="stat-box portal-stat">
              <div className="portal-stat-label">
                <GraduationCap size={15} /> <span>Overall Grade</span>
              </div>
              <div className="value">
                {result.overallPct !== null ? getGrade(result.overallPct) : "-"}
              </div>
            </div>
          </div>

          <div className="table-wrap portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Test</th>
                  <th>Obtained</th>
                  <th>Total</th>
                  <th>Percentage</th>
                  <th>Grade</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {result.rows.map((r) => {
                  const tier = performanceTier(r);
                  return (
                    <tr key={r.subject}>
                      <td><strong>{r.subject}</strong></td>
                      <td>{r.test}</td>
                      <td>{r.obtained}</td>
                      <td>{r.total}</td>
                      <td className="portal-percent-cell">
                        <span>{r.percentText}</span>
                        <div className="percent-track">
                          <div
                            className={`percent-fill ${tier}`}
                            style={{ width: `${performanceWidth(r)}%` }}
                          />
                        </div>
                      </td>
                      <td><span className={`badge ${tier}`}>{r.grade}</span></td>
                      <td><span className={`badge ${tier}`}>{r.statusText}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {result && (
        <div className="card portal-compare-card">
          <button
            type="button"
            className="compare-toggle no-print"
            onClick={() => setCompareOpen((open) => !open)}
            aria-expanded={compareOpen}
          >
            <span className="compare-toggle-left">
              <Users size={18} />
              <span>
                <strong>Compare with a Friend</strong>
                <span className="compare-toggle-sub">See subject-by-subject differences side by side</span>
              </span>
            </span>
            <ChevronDown size={18} className={compareOpen ? "chevron-open" : ""} />
          </button>

          {compareOpen && (
            <div className="compare-body">
              <div className="summary-header portal-compare-head">
                <h2>Compare Results</h2>
                <div className="summary-meta">
                  You: Roll {youIdentity.roll} vs Friend: Roll {friendRoll || "-"}
                </div>
              </div>

              <form onSubmit={handleCompare} className="compare-toolbar">
                <div className="portal-field">
                  <label htmlFor="compareClassSelect">Friend's Class</label>
                  <select
                    id="compareClassSelect"
                    value={friendClass}
                    onChange={(e) => {
                      setFriendClass(e.target.value);
                      setFriendSection(sectionsFor(e.target.value)[0] || "");
                    }}
                    required
                  >
                    <option value="">Select Class</option>
                    {uniqueClasses.map((cls) => (
                      <option key={cls} value={cls}>{cls}</option>
                    ))}
                  </select>
                </div>
                <div className="portal-field">
                  <label htmlFor="compareSectionSelect">Friend's Section</label>
                  <select
                    id="compareSectionSelect"
                    value={friendSection}
                    onChange={(e) => setFriendSection(e.target.value)}
                    required
                    disabled={!friendClass}
                  >
                    <option value="">Select Section</option>
                    {sectionsFor(friendClass).map((sec) => (
                      <option key={sec} value={sec}>{sec}</option>
                    ))}
                  </select>
                </div>
                <div className="portal-field">
                  <label htmlFor="compareRollInput">Friend's Roll Number</label>
                  <input
                    type="number"
                    id="compareRollInput"
                    placeholder="e.g. 611"
                    value={friendRoll}
                    onChange={(e) => setFriendRoll(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="portal-find-btn">
                  <Users size={16} /> Compare
                </button>
              </form>

              {compareError && <div className="alert">{compareError}</div>}

              {comparison && (
                <div className="compare-result">
                  <p className="compare-verdict">{comparison.verdict}</p>
                  <div className="table-wrap portal-table-wrap">
                    <table className="portal-table compare-matrix">
                      <thead>
                        <tr>
                          <th>Subject</th>
                          <th>You ({youIdentity.roll})</th>
                          <th>Friend ({comparison.friendRollNo})</th>
                          <th>Difference / Lead</th>
                        </tr>
                      </thead>
                      <tbody>
                        {comparison.subjects.map((subject) => {
                          const a = comparison.you.rows.find((r) => r.subject === subject);
                          const b = comparison.friend.rows.find((r) => r.subject === subject);
                          const diff = comparison.diffFor(subject);
                          const youWins = diff !== null && diff > 0;
                          const friendWins = diff !== null && diff < 0;

                          function cell(row, isWinner) {
                            if (!row) return <span className="diff-neutral">-</span>;
                            if (row.marks === null) return <span className="badge badge-absent">Absent</span>;
                            return (
                              <span className={`compare-score ${isWinner ? "compare-score-winner" : ""}`}>
                                {row.marks} / {row.total}
                                {isWinner && <span className="compare-winner-tag">Top</span>}
                              </span>
                            );
                          }

                          return (
                            <tr key={subject}>
                              <td><strong>{subject}</strong></td>
                              <td className={youWins ? "compare-cell-win" : ""}>{cell(a, youWins)}</td>
                              <td className={friendWins ? "compare-cell-win" : ""}>{cell(b, friendWins)}</td>
                              <td>
                                {diff === null ? (
                                  <span className="diff-neutral">-</span>
                                ) : diff === 0 ? (
                                  <span className="diff-neutral">=</span>
                                ) : (
                                  <span className={diff > 0 ? "diff-positive" : "diff-negative"}>
                                    {diff > 0 ? `You +${diff}` : `Friend +${Math.abs(diff)}`}
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <div className="compare-meta" style={{ marginTop: 10 }}>
                    {comparison.friendClass} / {comparison.friendSection}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
