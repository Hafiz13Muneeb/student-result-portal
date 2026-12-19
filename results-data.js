/**
 * Scalable Student Results Data File
 * ----------------------------------
 * How to add a new SUBJECT/BOOK to an existing class & section:
 *   Add a new object inside the `subjects` array.
 *
 * How to add a new SECTION or CLASS:
 *   Add a new object inside `RESULTS_DATA.classes`.
 *
 * Note: Every roll number must be unique within the same (class + section + subject).
 */

window.RESULTS_DATA = {
  institution: "Government Graduate College of Science, Faisalabad",
  defaultPassingPercent: 33, // Used for Pass/Fail status calculation
  classes: [
    {
      className: "1st Year",
      section: "C1",
      subjects: [
        {
          subject: "Islamiat (C)",
          test: "December Test 2026",
          totalMarks: 50,
          teacherName: "Iftikhar-ul-Hassan",
          studentsPresent: 55,
          absentRollNumbers: [626, 831, 891],
          results: [
            { roll_no: 601, marks: 29, status: "present" },
            { roll_no: 611, marks: 32, status: "present" },
            { roll_no: 616, marks: 44, status: "present" },
            { roll_no: 626, marks: null, status: "absent" },
            { roll_no: 637, marks: 41, status: "present" },
            { roll_no: 641, marks: 40, status: "present" },
            { roll_no: 646, marks: 15, status: "present" },
            { roll_no: 651, marks: 22, status: "present" },
            { roll_no: 661, marks: 29, status: "present" },
            { roll_no: 666, marks: 40, status: "present" },
            { roll_no: 671, marks: 21, status: "present" },
            { roll_no: 681, marks: 33, status: "present" },
            { roll_no: 686, marks: 42, status: "present" },
            { roll_no: 691, marks: 27, status: "present" },
            { roll_no: 696, marks: 34, status: "present" },
            { roll_no: 701, marks: 28, status: "present" },
            { roll_no: 706, marks: 18, status: "present" },
            { roll_no: 711, marks: 29, status: "present" },
            { roll_no: 721, marks: 30, status: "present" },
            { roll_no: 726, marks: 24, status: "present" },
            { roll_no: 731, marks: 22, status: "present" },
            { roll_no: 741, marks: 19, status: "present" },
            { roll_no: 746, marks: 35, status: "present" },
            { roll_no: 751, marks: 28, status: "present" },
            { roll_no: 756, marks: 24, status: "present" },
            { roll_no: 761, marks: 33, status: "present" },
            { roll_no: 766, marks: 32, status: "present" },
            { roll_no: 776, marks: 38, status: "present" },
            { roll_no: 781, marks: 22, status: "present" },
            { roll_no: 791, marks: 30, status: "present" },
            { roll_no: 796, marks: 41, status: "present" },
            { roll_no: 801, marks: 21, status: "present" },
            { roll_no: 806, marks: 31, status: "present" },
            { roll_no: 811, marks: 31, status: "present" },
            { roll_no: 816, marks: 34, status: "present" },
            { roll_no: 821, marks: 32, status: "present" },
            { roll_no: 826, marks: 30, status: "present" },
            { roll_no: 831, marks: null, status: "absent" },
            { roll_no: 836, marks: 31, status: "present" },
            { roll_no: 841, marks: 18, status: "present" },
            { roll_no: 851, marks: 35, status: "present" },
            { roll_no: 856, marks: 33, status: "present" },
            { roll_no: 861, marks: 21, status: "present" },
            { roll_no: 866, marks: 26, status: "present" },
            { roll_no: 871, marks: 35, status: "present" },
            { roll_no: 876, marks: 17, status: "present" },
            { roll_no: 881, marks: 24, status: "present" },
            { roll_no: 886, marks: 22, status: "present" },
            { roll_no: 891, marks: null, status: "absent" },
            { roll_no: 896, marks: 22, status: "present" },
            { roll_no: 901, marks: 36, status: "present" },
            { roll_no: 906, marks: 33, status: "present" },
            { roll_no: 911, marks: 20, status: "present" },
            { roll_no: 916, marks: 36, status: "present" },
            { roll_no: 921, marks: 21, status: "present" },
            { roll_no: 1341, marks: 17, status: "present" },
            { roll_no: 1026, marks: 32, status: "present" },
            { roll_no: 926, marks: 25, status: "present" }
          ]
        },
        {
          subject: "English",
          test: "December Test 2026",
          totalMarks: 100,
          teacherName: "Muzammal Hussain",
          studentsPresent: 56,
          absentRollNumbers: [891, 831],
          results: [
            { roll_no: 601, marks: 30, status: "present" },
            { roll_no: 751, marks: 14, status: "present" },
            { roll_no: 881, marks: 16, status: "present" },
            { roll_no: 611, marks: 38, status: "present" },
            { roll_no: 756, marks: 44, status: "present" },
            { roll_no: 886, marks: 12, status: "present" },
            { roll_no: 616, marks: 23, status: "present" },
            { roll_no: 761, marks: 35, status: "present" },
            { roll_no: 891, marks: null, status: "absent" },
            { roll_no: 626, marks: 26, status: "present" },
            { roll_no: 766, marks: 33, status: "present" },
            { roll_no: 896, marks: 19, status: "present" },
            { roll_no: 637, marks: 42, status: "present" },
            { roll_no: 776, marks: 51, status: "present" },
            { roll_no: 901, marks: 21, status: "present" },
            { roll_no: 641, marks: 39, status: "present" },
            { roll_no: 781, marks: 11, status: "present" },
            { roll_no: 906, marks: 32, status: "present" },
            { roll_no: 646, marks: 26, status: "present" },
            { roll_no: 791, marks: 49, status: "present" },
            { roll_no: 911, marks: 31, status: "present" },
            { roll_no: 651, marks: 35, status: "present" },
            { roll_no: 796, marks: 57, status: "present" },
            { roll_no: 916, marks: 43, status: "present" },
            { roll_no: 661, marks: 22, status: "present" },
            { roll_no: 801, marks: 28, status: "present" },
            { roll_no: 921, marks: 37, status: "present" },
            { roll_no: 666, marks: 51, status: "present" },
            { roll_no: 806, marks: 19, status: "present" },
            { roll_no: 1341, marks: 4, status: "present" },
            { roll_no: 671, marks: 14, status: "present" },
            { roll_no: 811, marks: 32, status: "present" },
            { roll_no: 926, marks: 10, status: "present" },
            { roll_no: 681, marks: 46, status: "present" },
            { roll_no: 816, marks: 37, status: "present" },
            { roll_no: 1026, marks: 20, status: "present" },
            { roll_no: 686, marks: 46, status: "present" },
            { roll_no: 821, marks: 21, status: "present" },
            { roll_no: 691, marks: 21, status: "present" },
            { roll_no: 826, marks: 27, status: "present" },
            { roll_no: 696, marks: 30, status: "present" },
            { roll_no: 831, marks: null, status: "absent" },
            { roll_no: 701, marks: 17, status: "present" },
            { roll_no: 836, marks: 11, status: "present" },
            { roll_no: 706, marks: 12, status: "present" },
            { roll_no: 841, marks: 33, status: "present" },
            { roll_no: 711, marks: 31, status: "present" },
            { roll_no: 851, marks: 29, status: "present" },
            { roll_no: 721, marks: 13, status: "present" },
            { roll_no: 856, marks: 25, status: "present" },
            { roll_no: 726, marks: 50, status: "present" },
            { roll_no: 861, marks: 33, status: "present" },
            { roll_no: 731, marks: 24, status: "present" },
            { roll_no: 866, marks: 30, status: "present" },
            { roll_no: 741, marks: 10, status: "present" },
            { roll_no: 871, marks: 21, status: "present" },
            { roll_no: 746, marks: 69, status: "present" },
            { roll_no: 876, marks: 26, status: "present" }
          ]
        }
      ]
    }

    // Example template for adding another class/section later:
    /*
    ,{
      className: "2nd Year",
      section: "A1",
      subjects: [
        {
          subject: "Physics",
          test: "December Test 2026",
          totalMarks: 50,
          teacherName: "Teacher Name",
          results: [
            { roll_no: 601, marks: 45, status: "present" }
          ]
        }
      ]
    }
    */
  ]
};
