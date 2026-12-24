import ResultPortal from "../components/ResultPortal";
import { getSupabaseAdmin } from "../lib/supabase-server";

export const dynamic = "force-dynamic";

async function loadClasses() {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return {
      classes: [],
      error:
        "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local, then restart the server.",
    };
  }

  const { data: subjects, error: subjectError } = await supabase
    .from("subjects")
    .select("id, class_name, section, subject, test_name, total_marks, teacher_name, students_present, absent_roll_numbers")
    .order("class_name")
    .order("section")
    .order("subject");

  if (subjectError) return { classes: [], error: subjectError.message };

  const { data: results, error: resultError } = await supabase
    .from("results")
    .select("subject_id, roll_no, marks, status");

  if (resultError) return { classes: [], error: resultError.message };

  const resultsBySubject = new Map(subjects.map((s) => [s.id, []]));
  results.forEach((r) => {
    if (!resultsBySubject.has(r.subject_id)) return;
    resultsBySubject.get(r.subject_id).push({
      roll_no: r.roll_no,
      marks: r.marks,
      status: r.status,
    });
  });

  resultsBySubject.forEach((list) => list.sort((a, b) => a.roll_no - b.roll_no));

  const classMap = new Map();
  subjects.forEach((s) => {
    const key = `${s.class_name}|${s.section}`;
    if (!classMap.has(key)) {
      classMap.set(key, {
        className: s.class_name,
        section: s.section,
        subjects: [],
      });
    }
    classMap.get(key).subjects.push({
      subject: s.subject,
      test: s.test_name,
      totalMarks: s.total_marks,
      teacherName: s.teacher_name,
      studentsPresent: s.students_present,
      absentRollNumbers: s.absent_roll_numbers || [],
      results: resultsBySubject.get(s.id) || [],
    });
  });

  return { classes: [...classMap.values()], error: null };
}

export default async function Home() {
  const { classes, error } = await loadClasses();
  return <ResultPortal classes={classes} dataError={error} />;
}
