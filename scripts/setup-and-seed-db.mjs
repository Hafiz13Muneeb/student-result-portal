// Creates tables and seeds all result data in one shot using direct Postgres
// access through Supabase's transaction pooler. Run: npm run setup:db
import pg from "pg";
import { readFileSync, existsSync } from "node:fs";

const { Client } = pg;
const ref = "kjmhwakzivljdroywofp";

function readEnv(path) {
  if (!existsSync(path)) return {};
  const out = {};
  readFileSync(path, "utf8")
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .forEach((line) => {
      const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, "");
    });
  return out;
}

const local = readEnv(".env.local");
const password = process.env.SUPABASE_DB_PASSWORD || local.SUPABASE_DB_PASSWORD;

if (!password) {
  throw new Error("SUPABASE_DB_PASSWORD missing. Put it in .env.local.");
}

const client = new Client({
  host: "aws-0-ap-southeast-2.pooler.supabase.com",
  port: 6543,
  user: `postgres.${ref}`,
  password,
  database: "postgres",
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 10000,
});

await client.connect();
console.log("Connected to Supabase Postgres (ap-southeast-2).");

const schema = readFileSync(new URL("../supabase/schema.sql", import.meta.url), "utf8");
await client.query(schema);
console.log("Schema ready.");

const payload = JSON.parse(
  readFileSync(new URL("./seed-data.json", import.meta.url), "utf8")
);

let subjects = 0;
let results = 0;

for (const cls of payload.classes) {
  for (const subj of cls.subjects) {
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
        cls.className,
        cls.section,
        subj.subject,
        subj.test || "",
        Number(subj.totalMarks) || 0,
        subj.teacherName || null,
        typeof subj.studentsPresent === "number" ? subj.studentsPresent : null,
        JSON.stringify(subj.absentRollNumbers || []),
      ]
    );
    const subjectId = rows[0].id;
    subjects++;

    await client.query("delete from public.results where subject_id = $1", [subjectId]);

    for (const r of subj.results || []) {
      await client.query(
        `insert into public.results (subject_id, roll_no, marks, status)
         values ($1,$2,$3,$4)
         on conflict (subject_id, roll_no) do update set
           marks = excluded.marks, status = excluded.status`,
        [
          subjectId,
          Number(r.roll_no),
          r.marks === null || r.marks === undefined ? null : Number(r.marks),
          r.status,
        ]
      );
      results++;
    }
  }
}

const { rows: counts } = await client.query(
  `select (select count(*) from public.subjects)::int as subjects,
          (select count(*) from public.results)::int as results`
);

console.log(`Seeded ${subjects} subjects and ${results} result rows.`);
console.log(`DB now has ${counts[0].subjects} subjects and ${counts[0].results} results.`);

await client.end();
