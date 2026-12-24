import { NextResponse } from "next/server";
import pg from "pg";

const { Client } = pg;

function getClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const ref = url.replace("https://", "").split(".")[0];
  const password = process.env.SUPABASE_DB_PASSWORD;
  const host = process.env.SUPABASE_DB_HOST || "aws-0-ap-southeast-2.pooler.supabase.com";
  const port = Number(process.env.SUPABASE_DB_PORT || 6543);
  const user = process.env.SUPABASE_DB_USER || `postgres.${ref}`;

  if (!ref || !password) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_DB_PASSWORD in .env.local");
  }

  return new Client({
    host,
    port,
    user,
    password,
    database: process.env.SUPABASE_DB_NAME || "postgres",
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 10000,
  });
}

function normalizeResults(rawResults) {
  if (!Array.isArray(rawResults)) throw new Error("results must be an array");

  return rawResults.map((r, i) => {
    const rollNo = Number(r.roll_no ?? r.rollNo ?? r.roll ?? r.Roll ?? r["Roll #"]);
    if (!Number.isFinite(rollNo)) throw new Error(`Row ${i + 1}: invalid roll number`);

    const rawMarks = r.marks ?? r.Marks ?? r.mark ?? r.number ?? r.obtained;
    const isAbsent =
      r.status === "absent" ||
      rawMarks === null ||
      rawMarks === undefined ||
      String(rawMarks).trim().toLowerCase() === "absent" ||
      String(rawMarks).trim() === "";

    if (isAbsent) return { roll_no: rollNo, marks: null, status: "absent" };

    const marks = Number(rawMarks);
    if (!Number.isFinite(marks)) throw new Error(`Row ${i + 1} (roll ${rollNo}): invalid marks`);

    return { roll_no: rollNo, marks, status: "present" };
  });
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  try {
    const className = String(body.className || "").trim();
    const section = String(body.section || "").trim();
    const subject = String(body.subject || "").trim();
    const testName = String(body.testName || "").trim();
    const teacherName = String(body.teacherName || "").trim() || null;
    const totalMarks = Number(body.totalMarks);
    const studentsPresentInput = body.studentsPresent;

    if (!className || !section || !subject) {
      return NextResponse.json({ error: "className, section, subject are required" }, { status: 400 });
    }
    if (!Number.isFinite(totalMarks) || totalMarks <= 0) {
      return NextResponse.json({ error: "totalMarks must be a positive number" }, { status: 400 });
    }

    const results = normalizeResults(body.results);
    if (results.length === 0) {
      return NextResponse.json({ error: "At least one result row is required" }, { status: 400 });
    }

    const absentRollNumbers = results.filter((r) => r.status === "absent").map((r) => r.roll_no);
    const presentCount = results.filter((r) => r.status === "present").length;
    const studentsPresent =
      studentsPresentInput === "" || studentsPresentInput === null || studentsPresentInput === undefined
        ? presentCount
        : Number(studentsPresentInput);

    const client = getClient();
    await client.connect();
    try {
      const { rows } = await client.query(
        `insert into public.subjects
          (class_name, section, subject, test_name, total_marks, teacher_name, students_present, absent_roll_numbers)
          values ($1,$2,$3,$4,$5,$6,$7,$8::jsonb)
          on conflict (class_name, section, subject, test_name) do update set
            total_marks = excluded.total_marks,
            teacher_name = excluded.teacher_name,
            students_present = excluded.students_present,
            absent_roll_numbers = excluded.absent_roll_numbers
          returning id`,
        [
          className,
          section,
          subject,
          testName,
          totalMarks,
          teacherName,
          Number.isFinite(studentsPresent) ? studentsPresent : presentCount,
          JSON.stringify(absentRollNumbers),
        ]
      );

      const subjectId = rows[0].id;
      await client.query("delete from public.results where subject_id = $1", [subjectId]);

      for (const r of results) {
        await client.query(
          `insert into public.results (subject_id, roll_no, marks, status)
           values ($1,$2,$3,$4)
           on conflict (subject_id, roll_no) do update set marks = excluded.marks, status = excluded.status`,
          [subjectId, r.roll_no, r.marks, r.status]
        );
      }

      return NextResponse.json({
        ok: true,
        subjectId,
        saved: results.length,
        present: presentCount,
        absent: absentRollNumbers.length,
        message: `Saved ${results.length} rows for ${subject} (${className} ${section}).`,
      });
    } finally {
      await client.end();
    }
  } catch (err) {
    return NextResponse.json({ error: err.message || "Save failed" }, { status: 500 });
  }
}
