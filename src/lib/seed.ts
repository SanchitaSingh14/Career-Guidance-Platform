import type { DatabaseSync } from "node:sqlite";
import { hashPassword } from "./auth";

export function seedDatabase(db: DatabaseSync): void {
  const row = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
  if (row.count > 0) return;

  const now = new Date();
  const isoNow = now.toISOString();
  const plusHours = (h: number) => new Date(now.getTime() + h * 3600_000).toISOString();
  const minusDays = (d: number) => new Date(now.getTime() - d * 86400_000).toISOString();

  const insertUser = db.prepare(`
    INSERT INTO users (id, name, email, password_hash, role, phone, education_level, bio, avatar_url, specialization, experience_years, rating, is_active, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
  `);

  const studentPass = hashPassword("Student@123");
  const instructorPass = hashPassword("Instructor@123");
  const adminPass = hashPassword("Admin@123");

  // Users: Admin, 4 Top Educators, 2 Students
  insertUser.run(
    "usr_admin_1",
    "Siddharth Menon",
    "admin@ascendpath.in",
    adminPass,
    "admin",
    "+91 98100 11001",
    "MBA, IIM Bangalore",
    "Platform Director & Academic Operations Head at AscendPath.",
    "/api/media/avatar?name=Siddharth+Menon&bg=1e1b4b",
    "EdTech Operations & Curriculum Design",
    14,
    4.95,
    minusDays(90)
  );

  insertUser.run(
    "usr_inst_1",
    "Dr. Ananya Verma",
    "dr.ananya.verma@ascendpath.in",
    instructorPass,
    "instructor",
    "+91 98201 22001",
    "Ph.D. Public Policy, JNU",
    "Former Civil Services interview panelist and mentor to 450+ UPSC & State PCS rank holders.",
    "/api/media/avatar?name=Ananya+Verma&bg=4c1d95",
    "UPSC, Indian Polity & Governance",
    12,
    4.94,
    minusDays(80)
  );

  insertUser.run(
    "usr_inst_2",
    "Rohan Kulkarni",
    "rohan.kulkarni@ascendpath.in",
    instructorPass,
    "instructor",
    "+91 98302 33002",
    "B.Tech CSE, IIT Roorkee",
    "Ex-Staff Software Engineer specializing in Distributed Systems, TypeScript, Next.js & DSA Interviews.",
    "/api/media/avatar?name=Rohan+Kulkarni&bg=0f172a",
    "Full-Stack Web Dev & DSA",
    9,
    4.91,
    minusDays(75)
  );

  insertUser.run(
    "usr_inst_3",
    "Meera Iyer",
    "meera.iyer@ascendpath.in",
    instructorPass,
    "instructor",
    "+91 98403 44003",
    "M.Stat, ISI Kolkata",
    "Lead Data Scientist helping graduates transition into high-paying Data Analytics & ML roles.",
    "/api/media/avatar?name=Meera+Iyer&bg=312e81",
    "Data Analytics, SQL, Power BI & Python",
    8,
    4.89,
    minusDays(70)
  );

  insertUser.run(
    "usr_inst_4",
    "Vikram Aditya",
    "vikram.aditya@ascendpath.in",
    instructorPass,
    "instructor",
    "+91 98504 55004",
    "M.Sc. Mathematics, Delhi University",
    "Renowned Quantitative Aptitude & Reasoning educator for SSC CGL, IBPS PO, RRB NTPC & Class 10-12 Boards.",
    "/api/media/avatar?name=Vikram+Aditya&bg=581c87",
    "SSC, Banking, Railway & Quant",
    11,
    4.92,
    minusDays(65)
  );

  insertUser.run(
    "usr_stu_1",
    "Aarav Sharma",
    "aarav.sharma@ascendpath.in",
    studentPass,
    "student",
    "+91 97111 66001",
    "B.Tech Final Year",
    "Aspiring Software Engineer & Data Analyst preparing for campus placements and full-stack roles.",
    "/api/media/avatar?name=Aarav+Sharma&bg=0369a1",
    "Software & Analytics",
    0,
    4.8,
    minusDays(30)
  );

  insertUser.run(
    "usr_stu_2",
    "Priya Nair",
    "priya.nair@ascendpath.in",
    studentPass,
    "student",
    "+91 97222 77002",
    "BA Economics Graduate",
    "Preparing for UPSC CSE 2027 and SSC CGL Tier-II.",
    "/api/media/avatar?name=Priya+Nair&bg=7c3aed",
    "Civil Services",
    0,
    4.8,
    minusDays(25)
  );

  // Courses covering all 9 requested categories
  const coursesData = [
    {
      id: "crs_1",
      slug: "full-stack-web-development-nextjs-2026",
      title: "Full-Stack Web Development with Next.js, TypeScript & PostgreSQL",
      subtitle: "Build production-grade SaaS apps, REST & Server Actions, auth, and deploy with confidence.",
      description:
        "Master modern full-stack web engineering from HTML/CSS & TypeScript fundamentals to Next.js App Router, Tailwind CSS, PostgreSQL/Supabase, Razorpay integration, and system design for product startups.",
      category: "Web Development",
      level: "Intermediate",
      duration_hours: 48,
      price: 2999,
      original_price: 6999,
      is_free: 0,
      thumbnail_url: "/api/media/thumbnail?title=Full-Stack+Web+Dev&tag=Web+Development&c1=0f172a&c2=6d28d9",
      instructor_id: "usr_inst_2",
      rating: 4.9,
      reviews_count: 342,
      students_count: 14820,
      highlights: [
        "48+ hours of HD recorded & live mentor sessions",
        "4 capstone production projects with code reviews",
        "Downloadable architecture blueprints & cheat sheets",
        "Verified completion certificate & placement prep",
      ],
    },
    {
      id: "crs_2",
      slug: "upsc-cse-gs-foundation-prayas-2027",
      title: "UPSC CSE GS Foundation Batch (Prelims + Mains + CSAT)",
      subtitle: "Comprehensive NCERT-to-Advanced coverage of Polity, Economy, History, Geography & Ethics.",
      description:
        "Designed by former interview panelists and top mentors, this structured batch takes you from foundational NCERT concepts to answer-writing mastery for UPSC Civil Services and State PCS.",
      category: "Government Exam Preparation",
      level: "Beginner",
      duration_hours: 180,
      price: 4999,
      original_price: 12999,
      is_free: 0,
      thumbnail_url: "/api/media/thumbnail?title=UPSC+GS+Foundation&tag=Government+Exams&c1=1e1b4b&c2=7c3aed",
      instructor_id: "usr_inst_1",
      rating: 4.95,
      reviews_count: 518,
      students_count: 22400,
      highlights: [
        "Daily live current affairs & editorial analysis",
        "Mains answer writing evaluation & model answers",
        "Chapter-wise PDF handouts & prelims mock tests",
        "1-on-1 mentorship & optional subject guidance",
      ],
    },
    {
      id: "crs_3",
      slug: "data-analytics-sql-python-powerbi-bootcamp",
      title: "Data Analytics Mastery: SQL, Python, Excel & Power BI",
      subtitle: "Transform raw business datasets into executive dashboards and predictive insights.",
      description:
        "A career-focused analytics program built around real Indian fintech, e-commerce, and supply chain datasets. Learn PostgreSQL, Pandas, NumPy, Power BI DAX, and business storytelling.",
      category: "Data Analytics",
      level: "Beginner",
      duration_hours: 42,
      price: 2499,
      original_price: 5999,
      is_free: 0,
      thumbnail_url: "/api/media/thumbnail?title=Data+Analytics+Pro&tag=Data+Analytics&c1=0c4a6e&c2=5b21b6",
      instructor_id: "usr_inst_3",
      rating: 4.88,
      reviews_count: 276,
      students_count: 11350,
      highlights: [
        "12 real-world industry analytics case studies",
        "SQL interview drill pack (150+ curated queries)",
        "Power BI portfolio dashboard templates",
        "Resume & LinkedIn optimization review",
      ],
    },
    {
      id: "crs_4",
      slug: "ssc-cgl-banking-railway-lakshya-batch",
      title: "SSC CGL, IBPS PO & RRB NTPC Integrated Selection Batch",
      subtitle: "Master Quantitative Aptitude, Reasoning, English & General Awareness with speed tricks.",
      description:
        "All-in-one competitive exam preparation covering Tier-I & Tier-II syllabi for SSC CGL/CHSL, Banking PO/Clerk, and Railway NTPC with timed mock drills and shortcut formulas.",
      category: "SSC, UPSC, Banking and Railway",
      level: "Intermediate",
      duration_hours: 96,
      price: 1999,
      original_price: 4999,
      is_free: 0,
      thumbnail_url: "/api/media/thumbnail?title=SSC+Banking+Railway&tag=SSC+%26+Banking&c1=172554&c2=9333ea",
      instructor_id: "usr_inst_4",
      rating: 4.91,
      reviews_count: 610,
      students_count: 28900,
      highlights: [
        "200+ speed math & reasoning shortcut techniques",
        "Previous 10 years solved paper walkthroughs",
        "Weekly live doubt resolution marathons",
        "Bilingual PDF formula & vocabulary compendiums",
      ],
    },
    {
      id: "crs_5",
      slug: "python-dsa-problem-solving-it-career",
      title: "Programming & IT Foundations: Python + Data Structures & Algorithms",
      subtitle: "Build rock-solid coding logic, OOPS, and crack product-based technical interviews.",
      description:
        "From your first Python script to Trees, Graphs, Dynamic Programming, and OS/DBMS basics. Ideal for college students and IT job aspirants targeting top tech companies.",
      category: "Programming and IT",
      level: "Beginner",
      duration_hours: 54,
      price: 1799,
      original_price: 4499,
      is_free: 0,
      thumbnail_url: "/api/media/thumbnail?title=Python+%26+DSA+Track&tag=Programming+%26+IT&c1=0f172a&c2=4f46e5",
      instructor_id: "usr_inst_2",
      rating: 4.87,
      reviews_count: 412,
      students_count: 16500,
      highlights: [
        "250+ LeetCode-pattern coding walkthroughs",
        "Core CS subjects: DBMS, OS & Computer Networks",
        "Live coding labs & debugging sessions",
        "Downloadable complexity & pattern handbooks",
      ],
    },
    {
      id: "crs_6",
      slug: "class-11-12-pcm-foundation-boards-jee",
      title: "Class 11 & 12 Science Foundation (Physics, Maths & Board Excellence)",
      subtitle: "Concept clarity from zero to Olympiad & Board 95%+ mastery with visual derivations.",
      description:
        "Strengthen school fundamentals with crystal-clear conceptual lectures, NCERT line-by-line solutions, PYQs, and weekly tests tailored for CBSE/ICSE and State Board students.",
      category: "School Education",
      level: "Beginner",
      duration_hours: 72,
      price: 1499,
      original_price: 3999,
      is_free: 0,
      thumbnail_url: "/api/media/thumbnail?title=School+STEM+95%2B&tag=School+Education&c1=1e293b&c2=7e22ce",
      instructor_id: "usr_inst_4",
      rating: 4.86,
      reviews_count: 194,
      students_count: 9800,
      highlights: [
        "Visual derivations & animated problem solving",
        "Complete NCERT + Exemplar video solutions",
        "Sample paper timed evaluations",
        "Parent-student progress reporting",
      ],
    },
    {
      id: "crs_7",
      slug: "career-roadmap-clarity-blueprint-free",
      title: "Career Discovery & Roadmap Blueprint (10th, 12th & Graduates)",
      subtitle: "Free flagship starter course to map streams, exams, skills, and high-growth careers.",
      description:
        "Unsure whether to choose Engineering, Medicine, Civil Services, Finance, Design, or Data Science? This structured guide breaks down eligibility, ROI, skills, and 5-year career trajectories.",
      category: "Career Development",
      level: "Beginner",
      duration_hours: 8,
      price: 0,
      original_price: 999,
      is_free: 1,
      thumbnail_url: "/api/media/thumbnail?title=Career+Blueprint&tag=Career+Development&c1=0f172a&c2=0284c7",
      instructor_id: "usr_inst_1",
      rating: 4.93,
      reviews_count: 890,
      students_count: 42100,
      highlights: [
        "100% Free open-access career orientation",
        "Stream selection frameworks after 10th & 12th",
        "Govt vs Private career comparison matrices",
        "Downloadable 90-day skill roadmap workbook",
      ],
    },
    {
      id: "crs_8",
      slug: "faang-startup-interview-preparation-accelerator",
      title: "Tech & Corporate Interview Preparation Accelerator",
      subtitle: "System design, behavioral STAR answers, resume ATS optimization, and mock interviews.",
      description:
        "Bridge the gap between knowing concepts and clearing high-bar interviews. Covers HR rounds, Product Sense, Low-Level & High-Level System Design, and salary negotiation.",
      category: "Interview Preparation",
      level: "Advanced",
      duration_hours: 24,
      price: 2199,
      original_price: 4999,
      is_free: 0,
      thumbnail_url: "/api/media/thumbnail?title=Interview+Accelerator&tag=Interview+Prep&c1=1e1b4b&c2=db2777",
      instructor_id: "usr_inst_2",
      rating: 4.9,
      reviews_count: 165,
      students_count: 7420,
      highlights: [
        "Live mock interview breakdowns with scorecards",
        "ATS-proof resume templates for freshers & experienced",
        "High-level system design case studies",
        "Salary negotiation scripts & offer evaluation",
      ],
    },
    {
      id: "crs_9",
      slug: "performance-digital-marketing-seo-ai-growth",
      title: "Digital Marketing, SEO, Performance Ads & AI Growth Lab",
      subtitle: "Run real Meta & Google Ad campaigns, rank websites on Google, and build freelance income.",
      description:
        "Learn practical digital marketing: SEO technical audits, Google Ads, Meta Ads Manager, GA4 analytics, content funnels, and AI-powered creative workflows.",
      category: "Digital Marketing",
      level: "Intermediate",
      duration_hours: 30,
      price: 1899,
      original_price: 4299,
      is_free: 0,
      thumbnail_url: "/api/media/thumbnail?title=Digital+Marketing+Lab&tag=Digital+Marketing&c1=172554&c2=c026d3",
      instructor_id: "usr_inst_3",
      rating: 4.84,
      reviews_count: 142,
      students_count: 6850,
      highlights: [
        "Hands-on Google Ads & Meta Ads campaign walkthroughs",
        "SEO keyword & technical audit checklists",
        "Freelancing & agency client acquisition playbook",
        "Downloadable media planning spreadsheets",
      ],
    },
  ];

  const insertCourse = db.prepare(`
    INSERT INTO courses (id, slug, title, subtitle, description, category, level, duration_hours, price, original_price, is_free, thumbnail_url, instructor_id, rating, reviews_count, students_count, highlights_json, is_published, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
  `);

  const insertChapter = db.prepare(`
    INSERT INTO chapters (id, course_id, title, subject, order_index)
    VALUES (?, ?, ?, ?, ?)
  `);

  const insertLecture = db.prepare(`
    INSERT INTO lectures (id, chapter_id, course_id, title, description, video_url, duration_seconds, is_free_preview, notes_title, notes_content, notes_file_url, order_index)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  coursesData.forEach((c, idx) => {
    insertCourse.run(
      c.id,
      c.slug,
      c.title,
      c.subtitle,
      c.description,
      c.category,
      c.level,
      c.duration_hours,
      c.price,
      c.original_price,
      c.is_free,
      c.thumbnail_url,
      c.instructor_id,
      c.rating,
      c.reviews_count,
      c.students_count,
      JSON.stringify(c.highlights),
      minusDays(45 - idx * 3)
    );

    // 2 structured chapters + 3 lectures each = 6 rich lectures per course
    const ch1Id = `ch_${c.id}_1`;
    const ch2Id = `ch_${c.id}_2`;
    insertChapter.run(ch1Id, c.id, "Module 1: Core Foundations & Architecture", c.category, 1);
    insertChapter.run(ch2Id, c.id, "Module 2: Applied Problem Solving & Mastery", "Applied Practice", 2);

    const sampleVideo1 = `/api/media/video?id=1`;
    const sampleVideo2 = `/api/media/video?id=2`;

    insertLecture.run(
      `lec_${c.id}_1`,
      ch1Id,
      c.id,
      `Orientation & Complete Roadmap for ${c.category}`,
      `Understand the exact syllabus, weightage, and 90-day execution strategy for ${c.title}.`,
      sampleVideo1,
      42,
      1, // Free preview enabled
      `${c.category} - Module 1 Study Guide`,
      `Key takeaways:\n1. Establish daily 90-minute deep focus blocks.\n2. Track weekly concept mastery and revision cycles.\n3. Use active recall checklists included in this module.`,
      `/api/resources/lec_${c.id}_1/download`,
      1
    );

    insertLecture.run(
      `lec_${c.id}_2`,
      ch1Id,
      c.id,
      `Deep Dive: Core Concepts & Mental Models`,
      `Build crystal-clear intuition with step-by-step demonstrations and real-world illustrations.`,
      sampleVideo2,
      48,
      0,
      `Core Concept Cheat Sheet`,
      `Structured framework notes covering high-frequency concepts, edge cases, and practical templates.`,
      `/api/resources/lec_${c.id}_2/download`,
      2
    );

    insertLecture.run(
      `lec_${c.id}_3`,
      ch1Id,
      c.id,
      `Hands-on Walkthrough & Concept Checkpoints`,
      `Solve graded problems live and verify your conceptual accuracy before advancing.`,
      sampleVideo1,
      42,
      0,
      `Checkpoint Practice Workbook`,
      `Solved examples + 15 practice prompts with step-by-step solution hints.`,
      `/api/resources/lec_${c.id}_3/download`,
      3
    );

    insertLecture.run(
      `lec_${c.id}_4`,
      ch2Id,
      c.id,
      `Advanced Patterns & Case Study Execution`,
      `Apply foundational principles to complex, exam-grade and industry-grade challenges.`,
      sampleVideo2,
      48,
      0,
      `Advanced Case Study Notes`,
      `Detailed case study rubric, architectural diagrams, and performance benchmarks.`,
      `/api/resources/lec_${c.id}_4/download`,
      1
    );

    insertLecture.run(
      `lec_${c.id}_5`,
      ch2Id,
      c.id,
      `Mock Assessment Review & Common Pitfalls`,
      `Identify top 10 mistakes students make under pressure and learn reliable verification strategies.`,
      sampleVideo1,
      42,
      0,
      `Revision & Pitfall Checklist`,
      `Pre-exam and pre-interview final revision checklist.`,
      `/api/resources/lec_${c.id}_5/download`,
      2
    );
  });

  // Enroll demo student in Course 1 (Full-Stack Web Dev) and Course 7 (Free Career Blueprint)
  db.prepare(`
    INSERT INTO payments (id, user_id, course_id, razorpay_order_id, razorpay_payment_id, razorpay_signature, amount, currency, method, status, invoice_number, verified_at, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'INR', 'upi', 'paid', ?, ?, ?)
  `).run(
    "pay_seed_1",
    "usr_stu_1",
    "crs_1",
    "order_seed_981273",
    "pay_seed_451092",
    "verified_seed_sig",
    2999,
    "INV-2026-0001",
    minusDays(12),
    minusDays(12)
  );

  db.prepare(`
    INSERT INTO enrollments (id, user_id, course_id, payment_id, progress_percent, completed_at, certificate_code, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run("enr_seed_1", "usr_stu_1", "crs_1", "pay_seed_1", 40, null, null, minusDays(12));

  db.prepare(`
    INSERT INTO enrollments (id, user_id, course_id, payment_id, progress_percent, completed_at, certificate_code, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    "enr_seed_2",
    "usr_stu_1",
    "crs_7",
    null,
    100,
    minusDays(5),
    "ASC-CERT-2026-8841",
    minusDays(15)
  );

  // Sample lecture progress for Aarav
  db.prepare(`
    INSERT INTO lecture_progress (id, user_id, lecture_id, course_id, last_position_seconds, completed, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run("lp_1", "usr_stu_1", "lec_crs_1_1", "crs_1", 42, 1, minusDays(10));

  db.prepare(`
    INSERT INTO lecture_progress (id, user_id, lecture_id, course_id, last_position_seconds, completed, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run("lp_2", "usr_stu_1", "lec_crs_1_2", "crs_1", 21, 0, minusDays(1));

  // Wishlist item for Aarav
  db.prepare(`
    INSERT INTO wishlists (id, user_id, course_id, created_at)
    VALUES (?, ?, ?, ?)
  `).run("wish_1", "usr_stu_1", "crs_3", minusDays(4));

  // Reviews
  const insertReview = db.prepare(`
    INSERT INTO reviews (id, course_id, user_id, rating, comment, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertReview.run(
    "rev_1",
    "crs_1",
    "usr_stu_1",
    5,
    "Rohan sir explains Next.js App Router, server validation, and database modeling better than any bootcamp I have attended. Worth every rupee!",
    minusDays(6)
  );
  insertReview.run(
    "rev_2",
    "crs_2",
    "usr_stu_2",
    5,
    "Dr. Ananya's polity lectures and mains answer-writing framework completely transformed my preparation clarity.",
    minusDays(4)
  );

  // Live Classes (1 LIVE right now, 3 upcoming scheduled)
  const insertLive = db.prepare(`
    INSERT INTO live_classes (id, course_id, instructor_id, title, description, scheduled_at, duration_minutes, status, room_code, is_free_demo, presentation_url, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertLive.run(
    "live_1",
    "crs_1",
    "usr_inst_2",
    "LIVE Architecture Lab: Building Scalable Real-Time Systems & WebRTC",
    "Join Rohan Kulkarni live for a hands-on architecture walkthrough, screen-shared code review, and interactive Q&A.",
    isoNow,
    75,
    "live",
    "ROOM-WEB-2026",
    0,
    "Slide Deck: Real-Time System Design & WebRTC Signaling",
    minusDays(2)
  );

  insertLive.run(
    "live_2",
    "crs_7",
    "usr_inst_1",
    "Open Career Townhall: High-Growth Careers After 12th & Graduation in 2026–2030",
    "Free interactive live guidance session open to all students & parents. Ask questions live about UPSC, Tech, Data & Govt exams.",
    plusHours(3),
    60,
    "scheduled",
    "ROOM-CAREER-OPEN",
    1,
    "Slide Deck: 2026-2030 Career & Skill Outlook",
    minusDays(1)
  );

  insertLive.run(
    "live_3",
    "crs_3",
    "usr_inst_3",
    "Power BI & SQL Live Case Study: E-Commerce Retention Cohort Dashboard",
    "Build an end-to-end SQL + Power BI executive dashboard live with Meera Iyer.",
    plusHours(22),
    90,
    "scheduled",
    "ROOM-DATA-901",
    0,
    "Slide Deck: Cohort Retention Modeling",
    minusDays(1)
  );

  insertLive.run(
    "live_4",
    "crs_4",
    "usr_inst_4",
    "SSC CGL & IBPS PO Quantitative Speed Marathon: Time, Work & DI",
    "Solve 40 high-probability exam questions under 45 minutes with shortcut techniques.",
    plusHours(48),
    90,
    "scheduled",
    "ROOM-QUANT-404",
    0,
    "Slide Deck: Speed Quant Formula Sheet",
    minusDays(1)
  );

  // Seed initial live chat & Q&A messages in live_1
  const insertLiveMsg = db.prepare(`
    INSERT INTO live_messages (id, live_class_id, user_id, user_name, user_role, message, type, is_answered, answer_text, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertLiveMsg.run(
    "lm_1",
    "live_1",
    "usr_inst_2",
    "Rohan Kulkarni",
    "instructor",
    "Welcome everyone! Today we are covering real-time WebRTC streams, signaling, and production state sync. Drop your doubts in Q&A anytime!",
    "chat",
    0,
    "",
    isoNow
  );
  insertLiveMsg.run(
    "lm_2",
    "live_1",
    "usr_stu_1",
    "Aarav Sharma",
    "student",
    "Excited for today's live architecture lab, sir! Audio and screen are crystal clear.",
    "chat",
    0,
    "",
    isoNow
  );
  insertLiveMsg.run(
    "lm_3",
    "live_1",
    "usr_stu_1",
    "Aarav Sharma",
    "student",
    "When should we prefer WebRTC peer-to-peer vs an SFU media server for 500+ students?",
    "qa",
    1,
    "Great question! Peer-to-peer mesh works cleanly for 1-to-1 or small cohorts (up to ~6 peers), while an SFU (like LiveKit/mediasoup) routes one uplink stream to hundreds of subscribers.",
    isoNow
  );

  // Career Paths (After 10th, After 12th, After Graduation, Competitive Exams)
  const careerPaths = [
    {
      id: "cp_1",
      slug: "software-engineering-full-stack-ai",
      title: "Software Engineering & AI Product Development",
      stage: "after-12th",
      sector: "Private",
      summary: "Design scalable web platforms, cloud systems, and AI-powered applications for top tech firms.",
      description:
        "Software engineering remains one of the highest-growth global careers. With strong foundations in programming, DSA, web systems, and applied AI, graduates can enter product companies, fintechs, or launch startups.",
      skills: ["TypeScript / Python", "Data Structures & Algorithms", "Next.js & Databases", "Cloud & System Design"],
      salary_min: 600000,
      salary_max: 3500000,
      growth_outlook: "Very High (+24% demand through 2030)",
      eligibility: "Class 12 PCM (for B.Tech/BE) or BCA/B.Sc CS or strong coding portfolio",
      exams: ["JEE Main / Advanced", "BITSAT", "CUET", "Company Coding Assessments"],
      recommended_course_slug: "full-stack-web-development-nextjs-2026",
    },
    {
      id: "cp_2",
      slug: "upsc-civil-services-ias-ips-ifs",
      title: "Civil Services (IAS, IPS, IFS & State PCS)",
      stage: "after-graduation",
      sector: "Government",
      summary: "Lead public administration, policy formulation, law enforcement, and diplomacy across India.",
      description:
        "The UPSC Civil Services Examination opens doors to India's premier administrative roles. Success requires disciplined GS coverage, analytical writing, ethics, and current affairs mastery.",
      skills: ["Indian Polity & Governance", "Analytical Essay Writing", "Current Affairs Synthesis", "Decision Making & Ethics"],
      salary_min: 950000,
      salary_max: 2800000,
      growth_outlook: "Prestigious Leadership & Policy Authority",
      eligibility: "Bachelor's degree in any discipline from a recognized university (Age 21–32)",
      exams: ["UPSC CSE Prelims & Mains", "State PSC (UPPSC, BPSC, MPSC, RAS)"],
      recommended_course_slug: "upsc-cse-gs-foundation-prayas-2027",
    },
    {
      id: "cp_3",
      slug: "data-analytics-business-intelligence",
      title: "Data Analyst & Business Intelligence Specialist",
      stage: "after-graduation",
      sector: "Both",
      summary: "Turn enterprise data into strategic decisions using SQL, Python, Excel, and Power BI.",
      description:
        "Every modern enterprise—from banks and e-commerce giants to public policy think tanks—relies on data analysts to measure growth, optimize operations, and forecast trends.",
      skills: ["SQL & Relational Modeling", "Python (Pandas/NumPy)", "Power BI / Tableau", "Statistics & Storytelling"],
      salary_min: 550000,
      salary_max: 2400000,
      growth_outlook: "Explosive (+31% analytics hiring)",
      eligibility: "Any Graduate (B.Tech, B.Com, B.Sc, BA Economics, BBA) with strong analytical aptitude",
      exams: ["GATE DA", "Corporate Analytics Case Rounds"],
      recommended_course_slug: "data-analytics-sql-python-powerbi-bootcamp",
    },
    {
      id: "cp_4",
      slug: "ssc-cgl-banking-railway-officer",
      title: "Central Govt Officer (SSC CGL, IBPS PO & Railways)",
      stage: "after-graduation",
      sector: "Government",
      summary: "Secure prestigious Grade-B & Officer posts in Income Tax, MEA, RBI/SBI & Indian Railways.",
      description:
        "Central government examinations offer unmatched job stability, structured pay commissions, perks, and nationwide respect for graduates who master Quantitative Aptitude, Reasoning, and GK.",
      skills: ["Quantitative Speed Math", "Logical Reasoning", "English Comprehension", "General Awareness"],
      salary_min: 650000,
      salary_max: 1800000,
      growth_outlook: "High Stability & Guaranteed Promotions",
      eligibility: "Graduation in any stream (10+2 for SSC CHSL & select RRB posts)",
      exams: ["SSC CGL / CHSL", "IBPS PO / SBI PO", "RRB NTPC"],
      recommended_course_slug: "ssc-cgl-banking-railway-lakshya-batch",
    },
    {
      id: "cp_5",
      slug: "stream-selection-engineering-medical-polytechnic-after-10th",
      title: "Science (PCM/PCB), Polytechnic & Foundational STEM Track",
      stage: "after-10th",
      sector: "Both",
      summary: "Choose the right Class 11–12 stream or diploma pathway aligned with your strengths after 10th.",
      description:
        "Class 10 is the first major crossroads. Choosing between PCM (Engineering, Architecture, Defence NDA, Data), PCB (MBBS, Biotech, Allied Health), Commerce+Maths (Finance, CA), or Polytechnic sets your trajectory.",
      skills: ["Algebra & Trigonometry", "Physics & Scientific Reasoning", "Time Management", "Foundational Coding"],
      salary_min: 400000,
      salary_max: 2500000,
      growth_outlook: "Strong Foundation for Top Colleges",
      eligibility: "Class 10 Board Pass (CBSE / ICSE / State Board)",
      exams: ["Class 12 Boards", "JEE / NEET", "NDA", "State Polytechnic CET"],
      recommended_course_slug: "class-11-12-pcm-foundation-boards-jee",
    },
    {
      id: "cp_6",
      slug: "commerce-finance-digital-growth-after-10th",
      title: "Commerce, FinTech & Digital Growth Pathways",
      stage: "after-10th",
      sector: "Private",
      summary: "Combine business acumen, financial literacy, and digital marketing for corporate & startup roles.",
      description:
        "Ideal for students interested in business, economics, entrepreneurship, brand strategy, Chartered Accountancy, or performance marketing.",
      skills: ["Financial Accounting", "Economics & Market Research", "SEO & Performance Ads", "Excel Modeling"],
      salary_min: 450000,
      salary_max: 2200000,
      growth_outlook: "Steady High Demand in FinTech & D2C",
      eligibility: "Class 10 pass into Commerce/Humanities or Graduate upskilling",
      exams: ["CUET", "CA Foundation", "IPMAT", "Google & Meta Certifications"],
      recommended_course_slug: "performance-digital-marketing-seo-ai-growth",
    },
    {
      id: "cp_7",
      slug: "defence-nda-cds-national-security",
      title: "Defence Services (NDA, CDS & AFCAT Officer Entry)",
      stage: "competitive-exams",
      sector: "Government",
      summary: "Serve the nation as a Commissioned Officer in the Indian Army, Navy, or Air Force.",
      description:
        "An inspiring leadership career combining academic rigor, physical fitness, SSB psychological & group testing, and lifelong honor.",
      skills: ["Mathematics & General Ability", "Leadership & Team Command", "SSB Group Task Communication", "Current Affairs"],
      salary_min: 900000,
      salary_max: 2600000,
      growth_outlook: "Distinguished Commissioned Career",
      eligibility: "Class 12 (for NDA) or Graduation (for CDS/AFCAT)",
      exams: ["UPSC NDA", "UPSC CDS", "AFCAT", "SSB Interview"],
      recommended_course_slug: "career-roadmap-clarity-blueprint-free",
    },
    {
      id: "cp_8",
      slug: "product-management-ux-tech-consulting",
      title: "Product Management & Tech Consulting",
      stage: "after-12th",
      sector: "Private",
      summary: "Bridge business strategy, user empathy, and technology to build products millions love.",
      description:
        "Product Managers and Tech Consultants define product roadmaps, analyze user funnels, collaborate with engineers, and drive revenue metrics.",
      skills: ["Product Thinking & Roadmapping", "User Research & Wireframing", "SQL & Experimentation", "Stakeholder Communication"],
      salary_min: 800000,
      salary_max: 4000000,
      growth_outlook: "Top Leadership Track in Tech",
      eligibility: "B.Tech / BBA / Economics / MBA or strong portfolio + interview prep",
      exams: ["CAT", "IPMAT", "Product Case Interviews"],
      recommended_course_slug: "faang-startup-interview-preparation-accelerator",
    },
  ];

  const insertCareer = db.prepare(`
    INSERT INTO career_paths (id, slug, title, stage, sector, summary, description, skills_json, salary_min, salary_max, growth_outlook, eligibility, exams_json, recommended_course_slug, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const cp of careerPaths) {
    insertCareer.run(
      cp.id,
      cp.slug,
      cp.title,
      cp.stage,
      cp.sector,
      cp.summary,
      cp.description,
      JSON.stringify(cp.skills),
      cp.salary_min,
      cp.salary_max,
      cp.growth_outlook,
      cp.eligibility,
      JSON.stringify(cp.exams),
      cp.recommended_course_slug,
      minusDays(20)
    );
  }

  // Notifications for demo student
  const insertNotif = db.prepare(`
    INSERT INTO notifications (id, user_id, title, message, link, is_read, created_at)
    VALUES (?, ?, ?, ?, ?, 0, ?)
  `);

  insertNotif.run(
    "notif_1",
    "usr_stu_1",
    "Live Class Starting Now!",
    "Rohan Kulkarni is LIVE now: Building Scalable Real-Time Systems & WebRTC.",
    "/live-classes/live_1",
    isoNow
  );
  insertNotif.run(
    "notif_2",
    "usr_stu_1",
    "Certificate Unlocked",
    "Your certificate for Career Discovery & Roadmap Blueprint (ASC-CERT-2026-8841) is ready to download.",
    "/dashboard",
    minusDays(2)
  );
  insertNotif.run(
    "notif_3",
    "usr_stu_1",
    "Upcoming Open Career Townhall",
    "Join Dr. Ananya Verma in 3 hours for High-Growth Careers After 12th & Graduation.",
    "/live-classes/live_2",
    minusDays(1)
  );

  // Sample counselling booking for demo student
  db.prepare(`
    INSERT INTO counselling_bookings (id, user_id, counsellor_name, education_level, topic, preferred_date, preferred_slot, notes, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', ?)
  `).run(
    "bk_1",
    "usr_stu_1",
    "Dr. Ananya Verma",
    "B.Tech Final Year",
    "Choosing between Product SDE roles vs Data Analytics & GATE prep",
    new Date(now.getTime() + 2 * 86400_000).toISOString().slice(0, 10),
    "05:00 PM - 05:30 PM IST",
    "Looking for a 6-month roadmap before campus placement season.",
    minusDays(1)
  );
}
