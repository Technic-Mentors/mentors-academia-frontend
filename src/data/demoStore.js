/**
 * In-memory "offline backend" for the authenticated dashboards (student /
 * instructor / admin), used only when the real backend is unreachable (see
 * ../api/offline.js). One demo account per role, password "12345678",
 * mirroring the real seeded accounts:
 *   student@gmail.com · instructor@gmail.com · admin@gmail.com
 *
 * This is a single module-level store, not persisted anywhere - it resets on
 * a full page reload. The active session (which role is "signed in") is kept
 * in sessionStorage so a demo session survives a refresh within the same tab.
 */
import { DEMO_COURSES, DEMO_CATEGORIES, DEMO_PLATFORM_STATS, DEMO_TESTIMONIALS, DEMO_INSTRUCTORS } from "./demoContent.js";
import { paginate } from "../api/offline.js";

const SESSION_KEY = "ma_demo_role";
const clone = (v) => JSON.parse(JSON.stringify(v));

let nextId = 5000;
const genId = () => nextId++;
const nowIso = () => new Date().toISOString();
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();

export function demoError(message) {
    return Object.assign(new Error(message), { response: { data: { message } } });
}

// --- demo identities -------------------------------------------------------

export const DEMO_USERS = {
    student: { id: 9001, name: "Demo Student", email: "student@gmail.com", phone: null, role: "student", status: "active", avatarUrl: "https://i.pravatar.cc/300?img=48", emailVerified: true, createdAt: daysAgo(40) },
    instructor: { id: 106, name: "Daniel Kim", email: "instructor@gmail.com", phone: null, role: "instructor", status: "active", avatarUrl: "https://i.pravatar.cc/300?img=12", emailVerified: true, createdAt: daysAgo(90) },
    admin: { id: 9000, name: "Demo Admin", email: "admin@gmail.com", phone: null, role: "admin", status: "active", avatarUrl: "https://i.pravatar.cc/300?img=68", emailVerified: true, createdAt: daysAgo(200) }
};

const CREDENTIALS = {
    "student@gmail.com": { password: "12345678", key: "student" },
    "instructor@gmail.com": { password: "12345678", key: "instructor" },
    "admin@gmail.com": { password: "12345678", key: "admin" }
};

// --- the store itself --------------------------------------------------

const store = {
    users: clone(DEMO_USERS),
    categories: clone(DEMO_CATEGORIES),
    courses: clone(DEMO_COURSES),
    enrollments: [],
    certificates: [],
    tasks: {}, // courseId -> [task]
    submissions: {}, // taskId -> [submission]
    notifications: { student: [], instructor: [], admin: [] },
    instructorApplications: [],
    contactMessages: [],
    testimonials: [],
    quizzes: {}, // lessonId -> quiz
    quizAttempts: {}, // lessonId -> [attempt]
    questions: {}, // lessonId -> [question with nested answers]
    learningPaths: [
        {
            id: 7001,
            title: "Data Science Specialization",
            slug: "data-science-specialization",
            description: "Go from Python fundamentals to building your first machine learning models.",
            thumbnail_url: null,
            status: "published",
            courseIds: [1003, 1004],
            created_at: daysAgo(30),
            updated_at: daysAgo(30)
        }
    ],
    pathEnrollments: [],
    specializationCertificates: [],
    streaks: {}, // studentId -> { current_streak, longest_streak, last_activity_date }
    badges: {}, // studentId -> [{ badge_key, earned_at }]
    wishlists: [], // [{ id, student_id, course_id, created_at }]
    peerReviews: [] // [{ id, task_id, submission_id, reviewer_student_id, score, feedback, assigned_at, submitted_at }]
};

function seed() {
    // A second course for the demo instructor, in draft, so their dashboard shows real variety.
    store.courses.push({
        id: genId(),
        slug: "advanced-css-layouts-draft",
        title: "Advanced CSS Layouts",
        description: "A work-in-progress course on modern CSS layout techniques - finish it up and submit for review when ready.",
        category_id: 1,
        category_name: "Web Development",
        instructor_id: 106,
        instructor_name: "Daniel Kim",
        level: "intermediate",
        duration_text: "3 weeks",
        thumbnail_url: null,
        status: "draft",
        created_at: daysAgo(5),
        outcomes: ["Master CSS Grid and Flexbox together", "Build layouts that just work across screen sizes"],
        prerequisites: ["Comfortable with basic CSS"],
        target_audience: ["Developers who want layout to stop being a fight"],
        curriculum: [],
        rejection_reason: null
    });

    const jsCourse = store.courses.find((c) => c.slug === "modern-javascript-react-fundamentals");
    const pyCourse = store.courses.find((c) => c.slug === "python-for-data-science");

    // Demo student: one completed course (with a certificate) and one in progress.
    const e1 = { id: genId(), student_id: 9001, student_name: "Demo Student", student_email: "student@gmail.com", course_id: pyCourse.id, course_title: pyCourse.title, status: "completed", enrolled_at: daysAgo(35), approved_at: daysAgo(35), created_at: daysAgo(35) };
    const e2 = { id: genId(), student_id: 9001, student_name: "Demo Student", student_email: "student@gmail.com", course_id: jsCourse.id, course_title: jsCourse.title, status: "approved", enrolled_at: daysAgo(10), approved_at: daysAgo(10), created_at: daysAgo(10) };

    // A few other students enrolled in the instructor's course, so the "Students" roster has
    // real variety to show - including one still waiting on approval.
    const e3 = { id: genId(), student_id: 7001, student_name: "Noah Reyes", student_email: "noah.demo@example.com", course_id: jsCourse.id, course_title: jsCourse.title, status: "pending", enrolled_at: daysAgo(1), approved_at: null, created_at: daysAgo(1) };
    const e4 = { id: genId(), student_id: 7002, student_name: "Fatima Ahmed", student_email: "fatima.demo@example.com", course_id: jsCourse.id, course_title: jsCourse.title, status: "approved", enrolled_at: daysAgo(6), approved_at: daysAgo(6), created_at: daysAgo(6) };
    const e5 = { id: genId(), student_id: 7003, student_name: "Yusuf Khan", student_email: "yusuf.demo@example.com", course_id: jsCourse.id, course_title: jsCourse.title, status: "completed", enrolled_at: daysAgo(20), approved_at: daysAgo(20), created_at: daysAgo(20) };

    store.enrollments.push(e1, e2, e3, e4, e5);

    const jsLessons = jsCourse.curriculum.flatMap((m) => m.lessons);
    store.lessonProgress = {
        [e1.id]: Object.fromEntries(pyCourse.curriculum.flatMap((m) => m.lessons).map((l) => [l.id, "completed"])),
        [e2.id]: Object.fromEntries(jsLessons.map((l, i) => [l.id, i === 0 ? "completed" : "not_started"])),
        [e4.id]: Object.fromEntries(jsLessons.map((l, i) => [l.id, i < 2 ? "completed" : "not_started"])),
        [e5.id]: Object.fromEntries(jsLessons.map((l) => [l.id, "completed"]))
    };

    // A seeded peer-reviewed task + a classmate's submission, so the demo
    // student has one real "to review" item on /student/peer-reviews without
    // needing to role-switch and choreograph a submission themselves.
    const seededTask = {
        id: genId(),
        course_id: jsCourse.id,
        title: "Build a small React component",
        description: "Submit a short write-up of the component you built and what you learned.",
        total_marks: 100,
        due_date: null,
        is_peer_reviewed: true,
        attachment_url: null,
        created_at: daysAgo(2)
    };
    (store.tasks[jsCourse.id] = store.tasks[jsCourse.id] || []).push(seededTask);

    const seededSubmission = {
        id: genId(),
        task_id: seededTask.id,
        student_id: e4.student_id,
        student_name: e4.student_name,
        description: "I built a reusable Card component with props for title, image and a CTA button. The trickiest part was handling optional props cleanly.",
        attachment_url: null,
        obtained_marks: null,
        submitted_at: daysAgo(1)
    };
    (store.submissions[seededTask.id] = store.submissions[seededTask.id] || []).push(seededSubmission);

    store.peerReviews.push({
        id: genId(),
        task_id: seededTask.id,
        task_title: seededTask.title,
        total_marks: seededTask.total_marks,
        course_id: jsCourse.id,
        course_title: jsCourse.title,
        submission_id: seededSubmission.id,
        submission_description: seededSubmission.description,
        submission_attachment_url: null,
        reviewer_student_id: 9001,
        reviewer_name: "Demo Student",
        score: null,
        feedback: null,
        assigned_at: daysAgo(1),
        submitted_at: null
    });

    store.certificates.push({
        id: genId(),
        course_id: pyCourse.id,
        student_id: 9001,
        certificate_number: "MA-DEMO-0001",
        pdf_url: "#",
        issued_at: daysAgo(1),
        course_title: pyCourse.title,
        student_name: "Demo Student",
        student_email: "student@gmail.com"
    });

    // A task + ungraded submission on the instructor's published course, for Grading.jsx to show something.
    // (pushed onto the array, not overwriting it - jsCourse already has the peer-reviewed task seeded above.)
    const taskId = genId();
    store.tasks[jsCourse.id].push({
        id: taskId, course_id: jsCourse.id, title: "Build a small React component", description: "Submit a short component demonstrating props and state.", total_marks: 100, due_date: daysAgo(-7), attachment_url: null, created_at: daysAgo(9)
    });
    store.submissions[taskId] = [
        { id: genId(), task_id: taskId, student_id: 9001, student_name: "Demo Student", description: "Here's my component - a small counter with increment/decrement.", attachment_url: null, obtained_marks: null, submitted_at: daysAgo(2) }
    ];

    // A task (graded) on the Python course too, so switching courses in demo
    // mode still shows something on the Tasks tab - not just the JS course.
    const pyTaskId = genId();
    (store.tasks[pyCourse.id] = store.tasks[pyCourse.id] || []).push({
        id: pyTaskId, course_id: pyCourse.id, title: "Analyze a real dataset", description: "Submit a short write-up of the dataset you cleaned and the insight you found.", total_marks: 50, due_date: null, attachment_url: null, created_at: daysAgo(30)
    });
    store.submissions[pyTaskId] = [
        { id: genId(), task_id: pyTaskId, student_id: 9001, student_name: "Demo Student", description: "I cleaned a retail sales dataset and found that weekend sales outperform weekdays by ~22%.", attachment_url: null, obtained_marks: 45, submitted_at: daysAgo(33) }
    ];

    store.instructorApplications.push({
        id: genId(),
        user_id: genId(),
        applicant_name: "Maria Gomez",
        applicant_email: "maria.gomez.demo@example.com",
        applicant_avatar_url: "https://i.pravatar.cc/300?img=32",
        qualification: "MSc Computer Science",
        experience: "5 years teaching web development bootcamps",
        expertise: "Full-stack JavaScript",
        resume_url: null,
        status: "pending",
        created_at: daysAgo(3)
    });

    store.testimonials.push({
        id: genId(),
        student_id: 7002,
        student_name: "Fatima Ahmed",
        student_email: "fatima.demo@example.com",
        student_avatar_url: "https://i.pravatar.cc/300?img=44",
        message: "The course pacing worked really well for me - I could tell the instructor put real thought into how each lesson builds on the last one.",
        rating: 5,
        status: "pending",
        rejection_reason: null,
        created_at: daysAgo(2)
    });

    store.contactMessages.push(
        { id: genId(), name: "Ali Raza", email: "ali.demo@example.com", subject: "Question about certificates", message: "Hi, does the certificate include my full name as registered on the platform?", status: "new", created_at: daysAgo(1) },
        { id: genId(), name: "Grace Lee", email: "grace.demo@example.com", subject: "Partnership inquiry", message: "We'd love to explore partnering with Mentors Academia for our team's upskilling programs.", status: "read", created_at: daysAgo(6) }
    );

    store.notifications.student.push(
        { id: genId(), title: "Certificate issued", message: `Your certificate for "${pyCourse.title}" has been issued.`, is_read: false, created_at: daysAgo(1) },
        { id: genId(), title: "Welcome to Mentors Academia", message: "Glad to have you here - explore your enrolled courses any time.", is_read: true, created_at: daysAgo(35) }
    );
    store.notifications.instructor.push(
        { id: genId(), title: "New enrollment", message: `Demo Student enrolled in "${jsCourse.title}".`, is_read: false, created_at: daysAgo(10) },
        { id: genId(), title: "New submission", message: "Demo Student submitted a task for grading.", is_read: false, created_at: daysAgo(2) }
    );
    store.notifications.admin.push(
        { id: genId(), title: "New instructor application", message: "Maria Gomez applied to become an instructor.", is_read: false, created_at: daysAgo(3) },
        { id: genId(), title: "New contact message", message: "Ali Raza sent a new message.", is_read: false, created_at: daysAgo(1) }
    );

    // A sample quiz on the JS course's first lesson, so the quiz-taking flow
    // has something real to demo even with the backend offline.
    const quizLessonId = jsCourse.curriculum[0].lessons[0].id;
    store.quizzes[quizLessonId] = {
        id: quizLessonId,
        lesson_id: quizLessonId,
        title: "Quick check: ES6+ essentials",
        passing_score: 70,
        questions: [
            {
                id: genId(),
                question_text: "Which keyword declares a block-scoped variable that can be reassigned?",
                options: [
                    { id: genId(), option_text: "var", is_correct: false },
                    { id: genId(), option_text: "let", is_correct: true },
                    { id: genId(), option_text: "const", is_correct: false }
                ]
            },
            {
                id: genId(),
                question_text: "What does an arrow function NOT have its own binding of?",
                options: [
                    { id: genId(), option_text: "this", is_correct: true },
                    { id: genId(), option_text: "parameters", is_correct: false },
                    { id: genId(), option_text: "a return value", is_correct: false }
                ]
            }
        ]
    };
}
seed();

// --- active session ----------------------------------------------------

export function getActiveRole() {
    try {
        return sessionStorage.getItem(SESSION_KEY);
    } catch {
        return null;
    }
}

function setActiveRole(role) {
    try {
        sessionStorage.setItem(SESSION_KEY, role);
    } catch {
        /* sessionStorage unavailable - demo session just won't survive a refresh */
    }
}

export function clearActiveRole() {
    try {
        sessionStorage.removeItem(SESSION_KEY);
    } catch {
        /* ignore */
    }
}

export function getActiveUser() {
    const role = getActiveRole();
    return role ? store.users[role] : null;
}

function requireActiveUser() {
    const user = getActiveUser();
    if (!user) throw demoError("You're signed out of this demo session.");
    return user;
}

// --- auth ----------------------------------------------------------------

export function demoSignin(email, password) {
    const match = CREDENTIALS[String(email || "").trim().toLowerCase()];
    if (!match || match.password !== password) {
        throw demoError("That email/password combination isn't recognised. Try the demo accounts: student@gmail.com, instructor@gmail.com or admin@gmail.com (password 12345678).");
    }
    setActiveRole(match.key);
    return { user: clone(store.users[match.key]), accessToken: "demo-session-token" };
}

export function demoRefresh() {
    const role = getActiveRole();
    if (!role) throw demoError("No active demo session");
    return { user: clone(store.users[role]), accessToken: "demo-session-token" };
}

export function demoLogout() {
    clearActiveRole();
}

// --- users -----------------------------------------------------------------

export function demoGetMe() {
    return clone(requireActiveUser());
}

export function demoUpdateMe({ name, phone }) {
    const user = requireActiveUser();
    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    return clone(user);
}

// Unions the handful of real "users" this store tracks explicitly (the 3
// login accounts) with the people only ever embedded as name/email pairs on
// other records (students on enrollments, instructors on courses), so the
// admin Users page has something real to list in offline/demo mode too.
function buildUserRoster() {
    // Every entry also carries a snake_case `created_at` alias alongside
    // `createdAt` (the real API's shape, toSafeUser()) purely so offline.js's
    // generic matchesDateRange() - which only looks for created_at/issued_at/
    // submitted_at/enrolled_at - actually finds a date to filter on here too.
    const roster = new Map(Object.values(store.users).map((u) => [u.id, { ...u, created_at: u.createdAt }]));

    for (const e of store.enrollments) {
        if (!roster.has(e.student_id)) {
            const createdAt = e.created_at || e.enrolled_at || daysAgo(30);
            roster.set(e.student_id, {
                id: e.student_id,
                name: e.student_name,
                email: e.student_email,
                phone: null,
                role: "student",
                status: "active",
                avatarUrl: null,
                emailVerified: true,
                createdAt,
                created_at: createdAt
            });
        }
    }

    for (const i of DEMO_INSTRUCTORS) {
        if (!roster.has(i.id)) {
            const createdAt = daysAgo(120);
            roster.set(i.id, {
                id: i.id,
                name: i.name,
                email: `${i.name.toLowerCase().replace(/[^a-z]+/g, ".")}@mentorsacademia.demo`,
                phone: null,
                role: "instructor",
                status: "active",
                avatarUrl: i.avatar_url || null,
                emailVerified: true,
                createdAt,
                created_at: createdAt
            });
        }
    }

    return [...roster.values()].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function demoListUsers(params) {
    let items = buildUserRoster();
    if (params?.search) {
        const term = params.search.trim().toLowerCase();
        items = items.filter((u) => u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term));
    }
    if (params?.role) items = items.filter((u) => u.role === params.role);
    return paginate(items, params);
}

// --- categories --------------------------------------------------------

export function demoListCategories() {
    return clone(store.categories);
}

export function demoCreateCategory({ name, description }) {
    const category = { id: genId(), name, description: description || null };
    store.categories.push(category);
    return clone(category);
}

export function demoUpdateCategory(id, { name, description }) {
    const category = store.categories.find((c) => c.id === Number(id));
    if (!category) throw demoError("Category not found");
    if (name) category.name = name;
    if (description !== undefined) category.description = description;
    return clone(category);
}

export function demoDeleteCategory(id) {
    const inUse = store.courses.some((c) => c.category_id === Number(id));
    if (inUse) throw demoError("This category is still used by a course and can't be deleted.");
    store.categories = store.categories.filter((c) => c.id !== Number(id));
    return { success: true };
}

// --- courses -------------------------------------------------------------

function courseFields({ title, categoryId, level, durationText, description, outcomes, prerequisites, targetAudience, price }, ownerId, ownerName) {
    const category = store.categories.find((c) => c.id === Number(categoryId));
    return {
        title,
        slug: slugify(title),
        description: description || "",
        category_id: Number(categoryId) || null,
        category_name: category?.name || "General",
        instructor_id: ownerId,
        instructor_name: ownerName,
        level: level || "beginner",
        duration_text: durationText || "",
        thumbnail_url: null,
        status: "draft",
        price: price ? Number(price) : null,
        outcomes: outcomes || [],
        prerequisites: prerequisites || [],
        target_audience: targetAudience || [],
        curriculum: [],
        rejection_reason: null
    };
}

function slugify(title) {
    const base = String(title).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    let slug = base;
    let n = 1;
    while (store.courses.some((c) => c.slug === slug)) slug = `${base}-${n++}`;
    return slug;
}

export function demoGetAllCourses() {
    return clone(store.courses);
}

export function demoListMyCourses(params) {
    const user = requireActiveUser();
    let items = store.courses.filter((c) => c.instructor_id === user.id);
    if (params?.status) items = items.filter((c) => c.status === params.status);
    if (params?.search) {
        const term = params.search.toLowerCase();
        items = items.filter((c) => c.title.toLowerCase().includes(term));
    }
    return paginate(items, params);
}

export function demoListCoursesForAdmin(params) {
    let items = demoGetAllCourses();
    if (params?.status) items = items.filter((c) => c.status === params.status);
    if (params?.search) {
        const term = params.search.toLowerCase();
        items = items.filter((c) => c.title.toLowerCase().includes(term));
    }
    return paginate(items, params);
}

export function demoGetCourseBySlug(slug) {
    const course = store.courses.find((c) => c.slug === slug);
    if (!course) throw demoError("Course not found");

    const withQuizFlags = {
        ...course,
        curriculum: course.curriculum.map((module) => ({
            ...module,
            lessons: module.lessons.map((lesson) => ({ ...lesson, has_quiz: Boolean(store.quizzes[lesson.id]) }))
        }))
    };

    const user = getActiveUser();
    const isOwnerOrAdmin = user && (user.role === "admin" || user.id === course.instructor_id);
    if (isOwnerOrAdmin) return clone(withQuizFlags);

    // Mirror the real backend: a non-owner/non-admin viewer only gets a
    // lesson's video_url when it's marked as a free preview.
    return clone({
        ...withQuizFlags,
        curriculum: withQuizFlags.curriculum.map((module) => ({
            ...module,
            lessons: module.lessons.map((lesson) => (lesson.is_preview ? lesson : { ...lesson, video_url: null }))
        }))
    });
}

function findCourseById(id) {
    const course = store.courses.find((c) => c.id === Number(id));
    if (!course) throw demoError("Course not found");
    return course;
}

export function demoCreateCourse(fields) {
    const user = requireActiveUser();
    const course = { id: genId(), ...courseFields(fields, user.id, user.name) };
    store.courses.push(course);
    return clone(course);
}

export function demoUpdateCourse(id, fields) {
    const course = findCourseById(id);
    const category = store.categories.find((c) => c.id === Number(fields.categoryId));
    Object.assign(course, {
        title: fields.title ?? course.title,
        description: fields.description ?? course.description,
        category_id: fields.categoryId ? Number(fields.categoryId) : course.category_id,
        category_name: category?.name || course.category_name,
        level: fields.level ?? course.level,
        duration_text: fields.durationText ?? course.duration_text,
        outcomes: fields.outcomes ?? course.outcomes,
        prerequisites: fields.prerequisites ?? course.prerequisites,
        target_audience: fields.targetAudience ?? course.target_audience,
        price: fields.price !== undefined ? (fields.price ? Number(fields.price) : null) : course.price
    });
    return clone(course);
}

export function demoSubmitCourseForReview(id) {
    const course = findCourseById(id);
    course.status = "pending_review";
    return clone(course);
}

export function demoPublishCourse(id) {
    const course = findCourseById(id);
    course.status = "published";
    course.rejection_reason = null;
    return clone(course);
}

export function demoRejectCourse(id, reason) {
    const course = findCourseById(id);
    course.status = "rejected";
    course.rejection_reason = reason;
    return clone(course);
}

export function demoArchiveCourse(id) {
    const course = findCourseById(id);
    course.status = "archived";
    return clone(course);
}

export function demoRestoreCourse(id) {
    const course = findCourseById(id);
    course.status = "published";
    return clone(course);
}

function findCourseByModuleId(moduleId) {
    const course = store.courses.find((c) => c.curriculum.some((m) => m.id === Number(moduleId)));
    if (!course) throw demoError("Module not found");
    return course;
}

function findCourseByLessonId(lessonId) {
    const course = store.courses.find((c) => c.curriculum.some((m) => m.lessons.some((l) => l.id === Number(lessonId))));
    if (!course) throw demoError("Lesson not found");
    return course;
}

export function demoCreateModule(courseId, { title }) {
    const course = findCourseById(courseId);
    const module = { id: genId(), title, lessons: [] };
    course.curriculum.push(module);
    return clone(module);
}

export function demoUpdateModule(id, { title }) {
    const course = findCourseByModuleId(id);
    const module = course.curriculum.find((m) => m.id === Number(id));
    module.title = title;
    return clone(module);
}

export function demoDeleteModule(id) {
    const course = findCourseByModuleId(id);
    course.curriculum = course.curriculum.filter((m) => m.id !== Number(id));
    return { success: true };
}

export function demoCreateLesson(moduleId, { title, description, videoUrl, isPreview }) {
    const course = findCourseByModuleId(moduleId);
    const module = course.curriculum.find((m) => m.id === Number(moduleId));
    const lesson = { id: genId(), title, description: description || "", status: "draft", video_url: videoUrl || null, is_preview: Boolean(isPreview) };
    module.lessons.push(lesson);
    return clone(lesson);
}

export function demoUpdateLesson(id, { title, description, videoUrl, isPreview }) {
    const course = findCourseByLessonId(id);
    const lesson = course.curriculum.flatMap((m) => m.lessons).find((l) => l.id === Number(id));
    if (title !== undefined) lesson.title = title;
    if (description !== undefined) lesson.description = description;
    if (videoUrl !== undefined) lesson.video_url = videoUrl || null;
    if (isPreview !== undefined) lesson.is_preview = Boolean(isPreview);
    return clone(lesson);
}

export function demoDeleteLesson(id) {
    const course = findCourseByLessonId(id);
    course.curriculum.forEach((m) => {
        m.lessons = m.lessons.filter((l) => l.id !== Number(id));
    });
    return { success: true };
}

export function demoToggleLessonPublish(id) {
    const course = findCourseByLessonId(id);
    const lesson = course.curriculum.flatMap((m) => m.lessons).find((l) => l.id === Number(id));
    lesson.status = lesson.status === "published" ? "draft" : "published";
    return clone(lesson);
}

// --- instructor applications --------------------------------------------

export function demoApplyAsInstructor(fields) {
    const user = requireActiveUser();
    const application = {
        id: genId(),
        user_id: user.id,
        applicant_name: user.name,
        applicant_email: user.email,
        applicant_avatar_url: user.avatarUrl || null,
        qualification: fields.qualification || "",
        experience: fields.experience || "",
        expertise: fields.expertise || "",
        resume_url: null,
        status: "pending",
        created_at: nowIso()
    };
    store.instructorApplications.push(application);
    return clone(application);
}

export function demoListApplications(params) {
    let items = store.instructorApplications;
    if (params?.status) items = items.filter((a) => a.status === params.status);
    return paginate(items, params);
}

export function demoApproveApplication(id) {
    const app = store.instructorApplications.find((a) => a.id === Number(id));
    if (!app) throw demoError("Application not found");
    app.status = "approved";
    return clone(app);
}

export function demoRejectApplication(id, reason) {
    const app = store.instructorApplications.find((a) => a.id === Number(id));
    if (!app) throw demoError("Application not found");
    app.status = "rejected";
    app.rejection_reason = reason;
    return clone(app);
}

// --- enrollments -----------------------------------------------------------

export function demoEnrollInCourse(courseId) {
    const user = requireActiveUser();
    const course = findCourseById(courseId);
    const existing = store.enrollments.find((e) => e.student_id === user.id && e.course_id === course.id);
    if (existing) return clone(existing);
    const enrollment = {
        id: genId(),
        student_id: user.id,
        student_name: user.name,
        student_email: user.email,
        course_id: course.id,
        course_title: course.title,
        status: "approved",
        payment_status: "not_required",
        payment_proof_url: null,
        payment_rejection_reason: null,
        enrolled_at: nowIso(),
        approved_at: nowIso(),
        created_at: nowIso()
    };
    store.enrollments.push(enrollment);
    store.lessonProgress[enrollment.id] = {};
    return clone(enrollment);
}

// Mirrors the real backend's hasCourseAccess (enrollments.queries.js) - the
// enrollment must be approved/completed AND, for a paid course, the payment
// must be approved (or not required at all for a free one).
function hasCourseAccess(enrollment) {
    return ["approved", "completed"].includes(enrollment.status) && ["not_required", "approved"].includes(enrollment.payment_status || "not_required");
}

export function demoListMyEnrollments(params) {
    const user = requireActiveUser();
    let items = store.enrollments
        .filter((e) => e.student_id === user.id)
        .map((e) => {
            const course = findCourseById(e.course_id);
            const lessons = course ? publishedLessonsOf(course) : [];
            const progress = store.lessonProgress[e.id] || {};
            const completed = lessons.filter((l) => progress[l.id] === "completed").length;
            return {
                ...e,
                thumbnail_url: course?.thumbnail_url || null,
                percent_complete: lessons.length ? Math.round((completed / lessons.length) * 100) : 0
            };
        });
    if (params?.status) items = items.filter((e) => e.status === params.status);
    if (params?.search) {
        const term = params.search.trim().toLowerCase();
        items = items.filter((e) => e.course_title?.toLowerCase().includes(term));
    }
    return paginate(items, params);
}

function publishedLessonsOf(course) {
    return course.curriculum.flatMap((m) => m.lessons).filter((l) => l.status === undefined || l.status === "published");
}

export function demoListCourseEnrollments(courseId, params) {
    const course = findCourseById(courseId);
    const lessons = publishedLessonsOf(course);
    let items = store.enrollments
        .filter((e) => e.course_id === Number(courseId))
        .map((e) => {
            const progress = store.lessonProgress[e.id] || {};
            const completed = lessons.filter((l) => progress[l.id] === "completed").length;
            return { ...e, percent_complete: lessons.length ? Math.round((completed / lessons.length) * 100) : 0 };
        });
    if (params?.status) items = items.filter((e) => e.status === params.status);
    return paginate(items, params);
}

function findEnrollmentById(id) {
    const enrollment = store.enrollments.find((e) => e.id === Number(id));
    if (!enrollment) throw demoError("Enrollment not found");
    return enrollment;
}

export function demoApproveEnrollment(id) {
    const enrollment = findEnrollmentById(id);
    if (enrollment.status !== "pending") throw demoError("Only a pending enrollment can be approved");
    enrollment.status = "approved";
    enrollment.approved_at = nowIso();
    return clone(enrollment);
}

export function demoRejectEnrollment(id, reason) {
    const enrollment = findEnrollmentById(id);
    if (enrollment.status !== "pending") throw demoError("Only a pending enrollment can be rejected");
    enrollment.status = "rejected";
    enrollment.rejection_reason = reason || null;
    return clone(enrollment);
}

// Every published lesson completed AND every lesson quiz in the course
// passed - mirrors the real backend's checkAndMaybeIssueCertificate, so a
// quiz can be the last thing standing between a student and their
// certificate even if every lesson was already marked complete.
function allQuizzesPassedForCourse(course, studentId) {
    const lessonIds = course.curriculum.flatMap((m) => m.lessons).map((l) => l.id);
    return lessonIds.every((lessonId) => {
        if (!store.quizzes[lessonId]) return true;
        return (store.quizAttempts[lessonId] || []).some((a) => a.student_id === studentId && a.passed);
    });
}

function maybeCompleteEnrollment(enrollment, course) {
    if (enrollment.status === "completed") return;
    const progress = store.lessonProgress[enrollment.id] || {};
    const allLessons = course.curriculum.flatMap((m) => m.lessons);
    const completed = allLessons.filter((l) => progress[l.id] === "completed").length;
    const requiredMinutes = course.duration_hours ? Math.round(course.duration_hours * 60) : 0;
    const enoughTimeSpent = (enrollment.time_spent_minutes || 0) >= requiredMinutes;
    if (allLessons.length > 0 && completed >= allLessons.length && allQuizzesPassedForCourse(course, enrollment.student_id) && enoughTimeSpent) {
        enrollment.status = "completed";
        checkAndMaybeIssueSpecializationCertificates(enrollment.student_id, course.id);
        if (!store.certificates.some((c) => c.course_id === course.id && c.student_id === enrollment.student_id)) {
            const student = Object.values(store.users).find((u) => u.id === enrollment.student_id) || {
                name: enrollment.student_name || "Student",
                email: enrollment.student_email || ""
            };
            store.certificates.push({
                id: genId(),
                course_id: course.id,
                student_id: enrollment.student_id,
                certificate_number: `MA-DEMO-${genId()}`,
                pdf_url: "#",
                issued_at: nowIso(),
                course_title: course.title,
                student_name: student.name,
                student_email: student.email
            });
        }
    }
}

export function demoCompleteLesson(lessonId) {
    const user = requireActiveUser();
    const course = findCourseByLessonId(lessonId);
    const enrollment = store.enrollments.find((e) => e.student_id === user.id && e.course_id === course.id);
    if (!enrollment || !hasCourseAccess(enrollment)) throw demoError("You must be enrolled in this course to track progress");
    const progress = store.lessonProgress[enrollment.id] || (store.lessonProgress[enrollment.id] = {});
    progress[Number(lessonId)] = "completed";

    maybeCompleteEnrollment(enrollment, course);
    recordActivity(user.id);

    const allLessons = course.curriculum.flatMap((m) => m.lessons);
    const completed = allLessons.filter((l) => progress[l.id] === "completed").length;
    return { enrollment: clone(enrollment), percentComplete: allLessons.length ? Math.round((completed / allLessons.length) * 100) : 0 };
}

export function demoGetEnrollmentProgress(enrollmentId) {
    const enrollment = store.enrollments.find((e) => e.id === Number(enrollmentId));
    if (!enrollment) throw demoError("Enrollment not found");
    const course = findCourseById(enrollment.course_id);
    const progress = store.lessonProgress[enrollment.id] || {};
    const lessons = course.curriculum.flatMap((m) =>
        m.lessons.map((l) => ({
            lesson_id: l.id,
            module_id: m.id,
            title: l.title,
            description: l.description || "",
            video_url: l.video_url || null,
            has_quiz: Boolean(store.quizzes[l.id]),
            status: progress[l.id] === "completed" ? "completed" : "not_started"
        }))
    );
    const completed = lessons.filter((l) => l.status === "completed").length;
    return {
        course: { title: course.title, description: course.description, level: course.level, totalLessons: lessons.length },
        percentComplete: lessons.length ? Math.round((completed / lessons.length) * 100) : 0,
        lessons,
        timeSpentMinutes: enrollment.time_spent_minutes || 0,
        requiredMinutes: course.duration_hours ? Math.round(course.duration_hours * 60) : null
    };
}

// A heartbeat the course player pings roughly once a minute while open,
// mirroring the real backend's rate limit (one credited minute per ~55
// real seconds) so the demo behaves identically to the live feature.
export function demoTrackTime(enrollmentId) {
    const enrollment = store.enrollments.find((e) => e.id === Number(enrollmentId));
    if (!enrollment) throw demoError("Enrollment not found");
    if (!hasCourseAccess(enrollment)) {
        throw demoError("This enrollment isn't active");
    }

    const lastTracked = enrollment.last_tracked_at ? new Date(enrollment.last_tracked_at).getTime() : 0;
    if (Date.now() - lastTracked < 55_000) {
        return { timeSpentMinutes: enrollment.time_spent_minutes || 0 };
    }

    enrollment.time_spent_minutes = (enrollment.time_spent_minutes || 0) + 1;
    enrollment.last_tracked_at = nowIso();

    const course = findCourseById(enrollment.course_id);
    maybeCompleteEnrollment(enrollment, course);
    recordActivity(enrollment.student_id);

    return { timeSpentMinutes: enrollment.time_spent_minutes };
}

// --- quizzes -----------------------------------------------------------------

function quizOwnerCheck(lessonId) {
    const user = getActiveUser();
    if (!user) return false;
    const course = findCourseByLessonId(lessonId);
    return user.role === "admin" || user.id === course.instructor_id;
}

export function demoGetQuizForLesson(lessonId) {
    const quiz = store.quizzes[Number(lessonId)];
    if (!quiz) return null;

    if (quizOwnerCheck(lessonId)) return clone(quiz);

    const user = getActiveUser();
    const sanitized = {
        ...quiz,
        questions: quiz.questions.map((q) => ({ ...q, options: q.options.map(({ is_correct, ...option }) => option) }))
    };
    let myBestScore = null;
    let passed = false;
    if (user && user.role === "student") {
        const attempts = (store.quizAttempts[Number(lessonId)] || []).filter((a) => a.student_id === user.id);
        if (attempts.length) {
            myBestScore = Math.max(...attempts.map((a) => a.score));
            passed = attempts.some((a) => a.passed);
        }
    }
    return clone({ ...sanitized, myBestScore, passed });
}

export function demoSaveQuiz(lessonId, { title, passingScore, questions }) {
    const quiz = {
        id: Number(lessonId),
        lesson_id: Number(lessonId),
        title,
        passing_score: Number(passingScore) || 70,
        questions: questions.map((q) => ({
            id: genId(),
            question_text: q.text,
            options: q.options.map((o) => ({ id: genId(), option_text: o.text, is_correct: Boolean(o.isCorrect) }))
        }))
    };
    store.quizzes[Number(lessonId)] = quiz;
    return clone(quiz);
}

export function demoDeleteQuiz(lessonId) {
    delete store.quizzes[Number(lessonId)];
    delete store.quizAttempts[Number(lessonId)];
    return { success: true };
}

export function demoSubmitQuizAttempt(lessonId, answers) {
    const user = requireActiveUser();
    const quiz = store.quizzes[Number(lessonId)];
    if (!quiz) throw demoError("This lesson doesn't have a quiz");

    const quizCourse = findCourseByLessonId(lessonId);
    const quizEnrollment = store.enrollments.find((e) => e.student_id === user.id && e.course_id === quizCourse.id);
    if (!quizEnrollment || !hasCourseAccess(quizEnrollment)) {
        throw demoError("You must be enrolled in this course to take its quizzes");
    }

    const answerMap = new Map((answers || []).map((a) => [Number(a.questionId), Number(a.optionId)]));
    let correctCount = 0;
    const results = quiz.questions.map((q) => {
        const correctOption = q.options.find((o) => o.is_correct);
        const selectedOptionId = answerMap.get(q.id) ?? null;
        const isCorrect = Boolean(correctOption) && selectedOptionId === correctOption.id;
        if (isCorrect) correctCount += 1;
        return { questionId: q.id, correctOptionId: correctOption?.id ?? null, selectedOptionId, isCorrect };
    });

    const score = quiz.questions.length ? Math.round((correctCount / quiz.questions.length) * 100) : 0;
    const passed = score >= quiz.passing_score;
    const attempt = { student_id: user.id, score, passed, submitted_at: nowIso() };
    (store.quizAttempts[Number(lessonId)] = store.quizAttempts[Number(lessonId)] || []).push(attempt);

    if (passed) {
        const course = findCourseByLessonId(lessonId);
        const enrollment = store.enrollments.find((e) => e.student_id === user.id && e.course_id === course.id);
        if (enrollment) maybeCompleteEnrollment(enrollment, course);
    }
    recordActivity(user.id);

    return { attempt, score, passed, passingScore: quiz.passing_score, results };
}

// --- discussions (per-lesson Q&A) -------------------------------------------

function isCourseOwnerOrAdmin(course, user) {
    return user.role === "admin" || user.id === course.instructor_id;
}

// Mirrors the real backend's assertCanParticipate (discussions.controller.js)
// - the course's own instructor/admin, or an enrolled student with access.
function assertCanParticipate(course, user) {
    if (isCourseOwnerOrAdmin(course, user)) return;
    const enrollment = store.enrollments.find((e) => e.student_id === user.id && e.course_id === course.id);
    if (!enrollment || !hasCourseAccess(enrollment)) {
        throw demoError("You must be enrolled in this course to take part in its discussions");
    }
}

export function demoListQuestions(lessonId, params) {
    const user = requireActiveUser();
    const course = findCourseByLessonId(lessonId);
    assertCanParticipate(course, user);
    const items = store.questions[Number(lessonId)] || [];
    return paginate(items, params);
}

export function demoCreateQuestion(lessonId, body) {
    const user = requireActiveUser();
    const course = findCourseByLessonId(lessonId);
    assertCanParticipate(course, user);
    if (!body || !body.trim()) throw demoError("Write your question before posting it");

    const question = {
        id: genId(),
        lesson_id: Number(lessonId),
        course_id: course.id,
        author_id: user.id,
        author_name: user.name,
        author_role: user.role,
        author_avatar_url: user.avatarUrl || null,
        body: body.trim(),
        created_at: nowIso(),
        answers: []
    };
    (store.questions[Number(lessonId)] = store.questions[Number(lessonId)] || []).push(question);
    return clone(question);
}

function findQuestionEverywhere(id) {
    for (const lessonId of Object.keys(store.questions)) {
        const question = store.questions[lessonId].find((q) => q.id === Number(id));
        if (question) return { question, lessonId: Number(lessonId) };
    }
    return { question: null, lessonId: null };
}

export function demoDeleteQuestion(id) {
    const user = requireActiveUser();
    const { question, lessonId } = findQuestionEverywhere(id);
    if (!question) throw demoError("Question not found");
    const course = findCourseByLessonId(lessonId);
    if (question.author_id !== user.id && !isCourseOwnerOrAdmin(course, user)) {
        throw demoError("You don't have permission to delete this question");
    }
    store.questions[lessonId] = store.questions[lessonId].filter((q) => q.id !== Number(id));
    return { success: true };
}

export function demoCreateAnswer(questionId, body) {
    const user = requireActiveUser();
    const { question, lessonId } = findQuestionEverywhere(questionId);
    if (!question) throw demoError("Question not found");
    const course = findCourseByLessonId(lessonId);
    assertCanParticipate(course, user);
    if (!body || !body.trim()) throw demoError("Write your answer before posting it");

    const answer = {
        id: genId(),
        question_id: question.id,
        author_id: user.id,
        author_name: user.name,
        author_role: user.role,
        author_avatar_url: user.avatarUrl || null,
        body: body.trim(),
        created_at: nowIso()
    };
    question.answers.push(answer);
    return clone(answer);
}

export function demoDeleteAnswer(id) {
    const user = requireActiveUser();
    for (const lessonId of Object.keys(store.questions)) {
        for (const question of store.questions[lessonId]) {
            const answer = question.answers.find((a) => a.id === Number(id));
            if (!answer) continue;
            const course = findCourseByLessonId(Number(lessonId));
            if (answer.author_id !== user.id && !isCourseOwnerOrAdmin(course, user)) {
                throw demoError("You don't have permission to delete this answer");
            }
            question.answers = question.answers.filter((a) => a.id !== Number(id));
            return { success: true };
        }
    }
    throw demoError("Answer not found");
}

// --- learning paths (specializations) ---------------------------------------

function pathCourses(path) {
    return path.courseIds.map((id) => store.courses.find((c) => c.id === id)).filter(Boolean);
}

export function demoListPaths() {
    return clone(store.learningPaths);
}

export function demoGetPathBySlug(slug) {
    const user = getActiveUser();
    const path = store.learningPaths.find((p) => p.slug === slug);
    const isAdmin = user && user.role === "admin";
    if (!path || (path.status !== "published" && !isAdmin)) throw demoError("Learning path not found");
    return clone({ ...path, courses: pathCourses(path) });
}

export function demoCreatePath({ title, description }) {
    const path = {
        id: genId(),
        title,
        slug: slugify(title),
        description: description || "",
        thumbnail_url: null,
        status: "draft",
        courseIds: [],
        created_at: nowIso(),
        updated_at: nowIso()
    };
    store.learningPaths.push(path);
    return clone({ ...path, courses: [] });
}

function findPathById(id) {
    const path = store.learningPaths.find((p) => p.id === Number(id));
    if (!path) throw demoError("Learning path not found");
    return path;
}

export function demoUpdatePath(id, fields) {
    const path = findPathById(id);
    if (fields.title !== undefined) {
        path.title = fields.title;
        path.slug = slugify(fields.title);
    }
    if (fields.description !== undefined) path.description = fields.description;
    if (fields.status !== undefined) path.status = fields.status;
    path.updated_at = nowIso();
    return clone({ ...path, courses: pathCourses(path) });
}

export function demoDeletePath(id) {
    store.learningPaths = store.learningPaths.filter((p) => p.id !== Number(id));
    store.pathEnrollments = store.pathEnrollments.filter((e) => e.learning_path_id !== Number(id));
    store.specializationCertificates = store.specializationCertificates.filter((c) => c.learning_path_id !== Number(id));
    return { success: true };
}

export function demoSetPathCourses(id, courseIds) {
    const path = findPathById(id);
    path.courseIds = courseIds.map(Number);
    return clone({ ...path, courses: pathCourses(path) });
}

export function demoListMyPathEnrollments() {
    const user = requireActiveUser();
    return clone(
        store.pathEnrollments
            .filter((e) => e.student_id === user.id)
            .map((e) => {
                const path = store.learningPaths.find((p) => p.id === e.learning_path_id);
                return { ...e, path_title: path?.title, path_slug: path?.slug, thumbnail_url: path?.thumbnail_url };
            })
    );
}

export function demoListMySpecializationCertificates() {
    const user = requireActiveUser();
    return clone(store.specializationCertificates.filter((c) => c.student_id === user.id));
}

/**
 * Joining a path auto-enrolls the student in every free course it contains,
 * mirroring the real backend (learningPaths.controller.js enrollInPath). A
 * priced course is left alone, reported back as needsPayment.
 */
export function demoEnrollInPath(slug) {
    const user = requireActiveUser();
    const path = store.learningPaths.find((p) => p.slug === slug);
    if (!path || path.status !== "published") throw demoError("Learning path not found");

    let pathEnrollment = store.pathEnrollments.find((e) => e.student_id === user.id && e.learning_path_id === path.id);
    if (!pathEnrollment) {
        pathEnrollment = {
            id: genId(),
            learning_path_id: path.id,
            student_id: user.id,
            status: "active",
            enrolled_at: nowIso(),
            completed_at: null
        };
        store.pathEnrollments.push(pathEnrollment);
    }

    const needsPayment = [];
    for (const course of pathCourses(path)) {
        if (course.price) {
            needsPayment.push({ id: course.id, title: course.title, slug: course.slug, price: course.price });
            continue;
        }
        const existing = store.enrollments.find((e) => e.student_id === user.id && e.course_id === course.id);
        if (!existing) {
            store.enrollments.push({
                id: genId(),
                student_id: user.id,
                student_name: user.name,
                student_email: user.email,
                course_id: course.id,
                course_title: course.title,
                status: "approved",
                payment_status: "not_required",
                payment_proof_url: null,
                payment_rejection_reason: null,
                enrolled_at: nowIso(),
                approved_at: nowIso(),
                created_at: nowIso()
            });
            store.lessonProgress[store.enrollments.at(-1).id] = {};
        } else if (["cancelled", "rejected"].includes(existing.status)) {
            existing.status = "approved";
            existing.approved_at = nowIso();
        }
    }

    return clone({ pathEnrollment, needsPayment });
}

/**
 * Every course in the path has a `completed` enrollment for this student -
 * mirrors the real backend's allCoursesCompletedForPath. Called right after
 * a course is marked completed (see maybeCompleteEnrollment below).
 */
function checkAndMaybeIssueSpecializationCertificates(studentId, courseId) {
    const affectedPaths = store.learningPaths.filter((p) => p.courseIds.includes(courseId));
    for (const path of affectedPaths) {
        const already = store.specializationCertificates.some((c) => c.learning_path_id === path.id && c.student_id === studentId);
        if (already) continue;

        const allDone = path.courseIds.every((id) => {
            const enrollment = store.enrollments.find((e) => e.student_id === studentId && e.course_id === id);
            return enrollment?.status === "completed";
        });
        if (!allDone) continue;

        const student = Object.values(store.users).find((u) => u.id === studentId) || { name: "Student" };
        store.specializationCertificates.push({
            id: genId(),
            learning_path_id: path.id,
            student_id: studentId,
            certificate_number: `MA-PATH-DEMO-${genId()}`,
            pdf_url: "#",
            issued_at: nowIso(),
            path_title: path.title,
            student_name: student.name
        });

        const pathEnrollment = store.pathEnrollments.find((e) => e.student_id === studentId && e.learning_path_id === path.id);
        if (pathEnrollment) {
            pathEnrollment.status = "completed";
            pathEnrollment.completed_at = nowIso();
        }
    }
}

// --- gamification (badges + streaks) ----------------------------------------
// Mirrors backend/modules/gamification exactly - a fixed, system-awarded
// badge catalog (no admin config) plus a daily study streak, both driven by
// data this store already tracks.

const BADGE_CATALOG = [
    { key: "first-course-completed", title: "First Steps", description: "Completed your first course", icon: "🎯", goal: 1, progress: countCompletedCourses, check: (sid) => countCompletedCourses(sid) >= 1 },
    { key: "five-courses-completed", title: "On a Roll", description: "Completed 5 courses", icon: "🚀", goal: 5, progress: countCompletedCourses, check: (sid) => countCompletedCourses(sid) >= 5 },
    { key: "quiz-master", title: "Quiz Master", description: "Passed 5 different quizzes", icon: "🧠", goal: 5, progress: countDistinctQuizzesPassed, check: (sid) => countDistinctQuizzesPassed(sid) >= 5 },
    { key: "perfect-score", title: "Perfectionist", description: "Scored 100% on a quiz", icon: "💯", goal: null, progress: null, check: (sid) => hasPerfectQuizScore(sid) },
    { key: "seven-day-streak", title: "Week Warrior", description: "Studied 7 days in a row", icon: "🔥", goal: 7, progress: (sid) => store.streaks[sid]?.longest_streak || 0, check: (sid) => (store.streaks[sid]?.longest_streak || 0) >= 7 },
    { key: "thirty-day-streak", title: "Unstoppable", description: "Studied 30 days in a row", icon: "⚡", goal: 30, progress: (sid) => store.streaks[sid]?.longest_streak || 0, check: (sid) => (store.streaks[sid]?.longest_streak || 0) >= 30 },
    { key: "first-certificate", title: "Certified", description: "Earned your first certificate", icon: "🎓", goal: 1, progress: (sid) => store.certificates.filter((c) => c.student_id === sid).length, check: (sid) => store.certificates.some((c) => c.student_id === sid) },
    { key: "specialist", title: "Specialist", description: "Completed a full learning path specialization", icon: "🏆", goal: 1, progress: (sid) => store.specializationCertificates.filter((c) => c.student_id === sid).length, check: (sid) => store.specializationCertificates.some((c) => c.student_id === sid) }
];

function countCompletedCourses(studentId) {
    return store.enrollments.filter((e) => e.student_id === studentId && e.status === "completed").length;
}

function countDistinctQuizzesPassed(studentId) {
    const passedQuizIds = new Set();
    for (const [lessonId, attempts] of Object.entries(store.quizAttempts)) {
        if (attempts.some((a) => a.student_id === studentId && a.passed)) passedQuizIds.add(lessonId);
    }
    return passedQuizIds.size;
}

function hasPerfectQuizScore(studentId) {
    return Object.values(store.quizAttempts).some((attempts) => attempts.some((a) => a.student_id === studentId && a.score === 100));
}

function checkAndAwardBadges(studentId) {
    const earned = store.badges[studentId] || (store.badges[studentId] = []);
    const earnedKeys = new Set(earned.map((b) => b.badge_key));
    for (const badge of BADGE_CATALOG) {
        if (earnedKeys.has(badge.key)) continue;
        if (badge.check(studentId)) earned.push({ badge_key: badge.key, earned_at: nowIso() });
    }
}

/**
 * Credits today as an active study day (same calendar-day comparison as the
 * real backend, just done against the browser's own single clock instead of
 * a DB server's, so there's no cross-timezone mismatch to worry about here).
 */
function recordActivity(studentId) {
    const streak = store.streaks[studentId] || (store.streaks[studentId] = { current_streak: 0, longest_streak: 0, last_activity_date: null });
    const today = new Date().toISOString().slice(0, 10);
    if (streak.last_activity_date !== today) {
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        streak.current_streak = streak.last_activity_date === yesterday ? streak.current_streak + 1 : 1;
        streak.longest_streak = Math.max(streak.longest_streak, streak.current_streak);
        streak.last_activity_date = today;
    }
    checkAndAwardBadges(studentId);
}

export function demoGetGamificationStats() {
    const user = requireActiveUser();
    const streak = store.streaks[user.id] || { current_streak: 0, longest_streak: 0, last_activity_date: null };
    const earned = store.badges[user.id] || [];
    const earnedMap = new Map(earned.map((b) => [b.badge_key, b.earned_at]));
    return {
        currentStreak: streak.current_streak,
        longestStreak: streak.longest_streak,
        lastActivityDate: streak.last_activity_date,
        badges: BADGE_CATALOG.map(({ key, title, description, icon, goal, progress }) => {
            const isEarned = earnedMap.has(key);
            return {
                key,
                title,
                description,
                icon,
                earned: isEarned,
                earnedAt: earnedMap.get(key) || null,
                goal: goal || null,
                progress: !isEarned && progress ? progress(user.id) : null
            };
        })
    };
}

// --- wishlist ----------------------------------------------------------------

export function demoGetWishlistStatus(courseId) {
    const user = requireActiveUser();
    return store.wishlists.some((w) => w.student_id === user.id && w.course_id === Number(courseId));
}

export function demoAddToWishlist(courseId) {
    const user = requireActiveUser();
    if (!store.wishlists.some((w) => w.student_id === user.id && w.course_id === Number(courseId))) {
        store.wishlists.push({ id: genId(), student_id: user.id, course_id: Number(courseId), created_at: nowIso() });
    }
    return true;
}

export function demoRemoveFromWishlist(courseId) {
    const user = requireActiveUser();
    store.wishlists = store.wishlists.filter((w) => !(w.student_id === user.id && w.course_id === Number(courseId)));
    return false;
}

export function demoListMyWishlist(params) {
    const user = requireActiveUser();
    const items = store.wishlists
        .filter((w) => w.student_id === user.id)
        .map((w) => store.courses.find((c) => c.id === w.course_id))
        .filter(Boolean);
    return paginate(items, params);
}

/**
 * "Students also enrolled in" - mirrors the real backend's co-enrollment
 * counting, just run against the in-memory store instead of SQL.
 */
export function demoGetRecommendedCourses(courseId) {
    const sharedStudentIds = store.enrollments
        .filter((e) => e.course_id === Number(courseId) && ["approved", "completed"].includes(e.status))
        .map((e) => e.student_id);

    const counts = new Map();
    for (const studentId of sharedStudentIds) {
        store.enrollments
            .filter((e) => e.student_id === studentId && e.course_id !== Number(courseId) && ["approved", "completed"].includes(e.status))
            .forEach((e) => counts.set(e.course_id, (counts.get(e.course_id) || 0) + 1));
    }

    return [...counts.entries()]
        .map(([id, co_enrollment_count]) => ({ ...store.courses.find((c) => c.id === id), co_enrollment_count }))
        .filter((c) => c.id && c.status === "published")
        .sort((a, b) => b.co_enrollment_count - a.co_enrollment_count)
        .slice(0, 6);
}

// --- tasks -----------------------------------------------------------------

export function demoListCourseTasks(courseId, params) {
    const items = store.tasks[Number(courseId)] || [];
    return paginate(items, params);
}

export function demoCreateTask(courseId, { title, description, totalMarks, dueDate, isPeerReviewed }) {
    const task = {
        id: genId(),
        course_id: Number(courseId),
        title,
        description: description || "",
        total_marks: totalMarks ? Number(totalMarks) : null,
        due_date: dueDate || null,
        is_peer_reviewed: Boolean(isPeerReviewed),
        attachment_url: null,
        created_at: nowIso()
    };
    (store.tasks[Number(courseId)] = store.tasks[Number(courseId)] || []).push(task);
    return clone(task);
}

function findTask(id) {
    for (const list of Object.values(store.tasks)) {
        const task = list.find((t) => t.id === Number(id));
        if (task) return task;
    }
    throw demoError("Task not found");
}

export function demoUpdateTask(id, { title, description, totalMarks, dueDate, isPeerReviewed }) {
    const task = findTask(id);
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (totalMarks !== undefined) task.total_marks = totalMarks ? Number(totalMarks) : null;
    if (dueDate !== undefined) task.due_date = dueDate || null;
    if (isPeerReviewed !== undefined) task.is_peer_reviewed = Boolean(isPeerReviewed);
    return clone(task);
}

export function demoDeleteTask(id) {
    for (const key of Object.keys(store.tasks)) {
        store.tasks[key] = store.tasks[key].filter((t) => t.id !== Number(id));
    }
    delete store.submissions[Number(id)];
    return { success: true };
}

export function demoSubmitTask(taskId, { description }) {
    const user = requireActiveUser();
    const task = findTask(taskId);
    const submission = { id: genId(), task_id: Number(taskId), student_id: user.id, student_name: user.name, description: description || "", attachment_url: null, obtained_marks: null, submitted_at: nowIso() };
    (store.submissions[Number(taskId)] = store.submissions[Number(taskId)] || []).push(submission);

    if (task.is_peer_reviewed) {
        const peers = store.enrollments
            .filter((e) => e.course_id === task.course_id && e.student_id !== user.id && ["approved", "completed"].includes(e.status))
            .map((e) => ({ id: e.student_id, name: e.student_name }));
        const reviewers = peers.sort(() => Math.random() - 0.5).slice(0, 2);
        for (const reviewer of reviewers) {
            store.peerReviews.push({
                id: genId(),
                task_id: task.id,
                task_title: task.title,
                total_marks: task.total_marks,
                course_id: task.course_id,
                course_title: findCourseById(task.course_id)?.title,
                submission_id: submission.id,
                submission_description: submission.description,
                submission_attachment_url: submission.attachment_url,
                reviewer_student_id: reviewer.id,
                reviewer_name: reviewer.name,
                score: null,
                feedback: null,
                assigned_at: nowIso(),
                submitted_at: null
            });
        }
    }

    return clone(submission);
}

export function demoListSubmissions(taskId, params) {
    const user = getActiveUser();
    const items = store.submissions[Number(taskId)] || [];
    // Instructor/admin see every submission (demo doesn't re-check course
    // ownership); a student only ever sees their own - mirrors the real backend.
    const visible = user && user.role !== "student" ? items : items.filter((s) => s.student_id === user?.id);
    const withPeerStats = visible.map((s) => {
        const reviews = store.peerReviews.filter((r) => r.submission_id === s.id);
        const submittedReviews = reviews.filter((r) => r.submitted_at);
        return {
            ...s,
            peer_reviews_assigned: reviews.length,
            peer_reviews_submitted: submittedReviews.length,
            peer_avg_score: submittedReviews.length ? submittedReviews.reduce((sum, r) => sum + r.score, 0) / submittedReviews.length : null
        };
    });
    return paginate(withPeerStats, params);
}

export function demoGradeSubmission(taskId, submissionId, obtainedMarks) {
    const list = store.submissions[Number(taskId)] || [];
    const submission = list.find((s) => s.id === Number(submissionId));
    if (!submission) throw demoError("Submission not found");
    submission.obtained_marks = Number(obtainedMarks);
    return clone(submission);
}

// --- peer reviews --------------------------------------------------------

export function demoListPeerReviewsAssignedToMe(params) {
    const user = requireActiveUser();
    let items = store.peerReviews.filter((r) => r.reviewer_student_id === user.id);
    if (params?.status === "pending") items = items.filter((r) => !r.submitted_at);
    if (params?.status === "submitted") items = items.filter((r) => r.submitted_at);
    return paginate(items, params);
}

export function demoSubmitPeerReview(id, { score, feedback }) {
    const review = store.peerReviews.find((r) => r.id === Number(id));
    if (!review) throw demoError("Peer review not found");
    if (review.submitted_at) throw demoError("You've already submitted this review");
    review.score = Number(score);
    review.feedback = feedback || null;
    review.submitted_at = nowIso();
    return clone(review);
}

export function demoListReviewsForSubmission(submissionId) {
    return clone(store.peerReviews.filter((r) => r.submission_id === Number(submissionId)));
}

// --- certificates ------------------------------------------------------

export function demoListMyCertificates(params) {
    const user = requireActiveUser();
    const items = store.certificates.filter((c) => c.student_id === user.id);
    return paginate(items, params);
}

export function demoGenerateCertificates(courseId) {
    const course = findCourseById(courseId);
    const eligible = store.enrollments.filter((e) => e.course_id === course.id && e.status === "completed" && !store.certificates.some((c) => c.course_id === course.id && c.student_id === e.student_id));
    const generated = eligible.map((e) => {
        const student = Object.values(store.users).find((u) => u.id === e.student_id) || { name: "Student", email: "" };
        const cert = { id: genId(), course_id: course.id, student_id: e.student_id, certificate_number: `MA-DEMO-${genId()}`, pdf_url: "#", issued_at: nowIso(), course_title: course.title, student_name: student.name, student_email: student.email };
        store.certificates.push(cert);
        return cert;
    });
    return { data: clone(generated), message: generated.length ? undefined : "No newly-eligible students to certify" };
}

export function demoListAllCertificates(params) {
    let items = store.certificates;
    if (params?.search) {
        const term = params.search.toLowerCase();
        items = items.filter((c) => c.student_name.toLowerCase().includes(term) || c.course_title.toLowerCase().includes(term) || c.certificate_number.toLowerCase().includes(term));
    }
    return paginate(items, params);
}

export function demoVerifyCertificate(number) {
    const cert = store.certificates.find((c) => c.certificate_number === number);
    if (!cert) return { valid: false };
    return {
        valid: true,
        studentName: cert.student_name,
        courseTitle: cert.course_title,
        certificateNumber: cert.certificate_number,
        issuedAt: cert.issued_at
    };
}

// --- certificate template settings (admin) --------------------------------

const certificateSettings = {
    signer_name: "Mentors Academia",
    signer_title: "Authorized Signature",
    signature_image_url: null
};

export function demoGetCertificateSettings() {
    return clone(certificateSettings);
}

export function demoUpdateCertificateSettings({ signerName, signerTitle }) {
    if (signerName !== undefined) certificateSettings.signer_name = signerName;
    if (signerTitle !== undefined) certificateSettings.signer_title = signerTitle;
    return clone(certificateSettings);
}

// --- payments (manual proof-of-payment) -----------------------------------

const paymentSettings = {
    bank_details: "Account title: Mentors Academia\nBank: Demo Bank\nAccount number: 0000-1111-2222\nIBAN: PK00DEMO0000000000000000",
    qr_image_url: null
};

export function demoGetPaymentSettings() {
    return clone(paymentSettings);
}

export function demoUpdatePaymentSettings({ bankDetails }) {
    if (bankDetails !== undefined) paymentSettings.bank_details = bankDetails;
    return clone(paymentSettings);
}

export function demoSubmitPaymentProof(courseId) {
    const user = requireActiveUser();
    const course = findCourseById(courseId);
    let enrollment = store.enrollments.find((e) => e.student_id === user.id && e.course_id === course.id);

    if (enrollment?.payment_status === "pending") throw demoError("Your payment proof is already awaiting review");
    if (enrollment?.payment_status === "approved") throw demoError("Your payment has already been approved");

    if (!enrollment) {
        enrollment = {
            id: genId(),
            student_id: user.id,
            student_name: user.name,
            student_email: user.email,
            course_id: course.id,
            course_title: course.title,
            status: "approved",
            payment_status: "pending",
            payment_proof_url: "/sample-certificate.png",
            payment_rejection_reason: null,
            enrolled_at: nowIso(),
            approved_at: nowIso(),
            created_at: nowIso()
        };
        store.enrollments.push(enrollment);
        store.lessonProgress[enrollment.id] = {};
    } else {
        enrollment.payment_status = "pending";
        enrollment.payment_proof_url = "/sample-certificate.png";
        enrollment.payment_rejection_reason = null;
    }

    return clone(enrollment);
}

export function demoListPayments(params) {
    const items = store.enrollments
        .filter((e) => (params?.status ? e.payment_status === params.status : e.payment_status && e.payment_status !== "not_required"))
        .map((e) => {
            const course = store.courses.find((c) => c.id === e.course_id);
            return { ...e, course_title: course?.title || e.course_title, course_price: course?.price || null };
        });
    return paginate(items, params);
}

export function demoApprovePayment(enrollmentId) {
    const enrollment = findEnrollmentById(enrollmentId);
    if (enrollment.payment_status !== "pending") throw demoError("This payment has already been reviewed");
    enrollment.payment_status = "approved";
    enrollment.payment_rejection_reason = null;
    return clone(enrollment);
}

export function demoRejectPayment(enrollmentId, reason) {
    const enrollment = findEnrollmentById(enrollmentId);
    if (enrollment.payment_status !== "pending") throw demoError("This payment has already been reviewed");
    enrollment.payment_status = "rejected";
    enrollment.payment_rejection_reason = reason || null;
    return clone(enrollment);
}

// --- contact messages (admin) --------------------------------------------

export function demoListContactMessages(params) {
    let items = store.contactMessages;
    if (params?.status) items = items.filter((m) => m.status === params.status);
    return paginate(items, params);
}

export function demoMarkContactMessageRead(id) {
    const message = store.contactMessages.find((m) => m.id === Number(id));
    if (!message) throw demoError("Message not found");
    message.status = "read";
    return clone(message);
}

export function demoDeleteContactMessage(id) {
    store.contactMessages = store.contactMessages.filter((m) => m.id !== Number(id));
    return { success: true };
}

export function demoReplyToContactMessage(id) {
    const message = store.contactMessages.find((m) => m.id === Number(id));
    if (message) message.status = "read";
    return { success: true, message: "Reply sent (demo mode - no real email was sent since the backend isn't running)." };
}

// --- testimonials ----------------------------------------------------------

export function demoSubmitTestimonial({ message, rating }) {
    const user = requireActiveUser();
    if (store.testimonials.some((t) => t.student_id === user.id)) {
        throw demoError("You have already submitted a testimonial");
    }
    const testimonial = {
        id: genId(),
        student_id: user.id,
        student_name: user.name,
        student_email: user.email,
        student_avatar_url: user.avatarUrl || null,
        message,
        rating: rating ? Number(rating) : null,
        status: "pending",
        rejection_reason: null,
        created_at: nowIso()
    };
    store.testimonials.push(testimonial);
    return clone(testimonial);
}

export function demoGetMyTestimonial() {
    const user = requireActiveUser();
    const testimonial = store.testimonials.find((t) => t.student_id === user.id);
    return testimonial ? clone(testimonial) : null;
}

export function demoListFeaturedTestimonials(limit = 6) {
    const approved = store.testimonials.filter((t) => t.status === "approved");
    return clone([...DEMO_TESTIMONIALS, ...approved].slice(0, limit));
}

export function demoListTestimonials(params) {
    let items = store.testimonials;
    if (params?.status) items = items.filter((t) => t.status === params.status);
    return paginate(items, params);
}

export function demoApproveTestimonial(id) {
    const testimonial = store.testimonials.find((t) => t.id === Number(id));
    if (!testimonial) throw demoError("Testimonial not found");
    testimonial.status = "approved";
    return clone(testimonial);
}

export function demoRejectTestimonial(id, reason) {
    const testimonial = store.testimonials.find((t) => t.id === Number(id));
    if (!testimonial) throw demoError("Testimonial not found");
    testimonial.status = "rejected";
    testimonial.rejection_reason = reason || null;
    return clone(testimonial);
}

// --- notifications -----------------------------------------------------

export function demoListNotifications(params) {
    const user = requireActiveUser();
    let items = store.notifications[user.role] || [];
    if (params?.unread === "true") items = items.filter((n) => !n.is_read);
    return paginate(items, params);
}

export function demoMarkNotificationRead(id) {
    const user = requireActiveUser();
    const list = store.notifications[user.role] || [];
    const item = list.find((n) => n.id === Number(id));
    if (item) item.is_read = true;
    return clone(item);
}

// --- platform stats (admin overview) --------------------------------------

export function demoGetPlatformStats() {
    return clone(DEMO_PLATFORM_STATS);
}

const DEMO_ACTIVITY = [
    { id: 1, message: "New instructor application received from Maria Gomez", category: "Instructors", created_at: daysAgo(3) },
    { id: 2, message: "Contact message received from a user", category: "Messages", created_at: daysAgo(1) },
    { id: 3, message: "Contact message received from a user", category: "Messages", created_at: daysAgo(6) },
    { id: 4, message: "Demo Student enrolled in a course", category: "Enrollments", created_at: daysAgo(10) },
    { id: 5, message: "Demo Admin published a course", category: "Courses", created_at: daysAgo(2) },
    { id: 6, message: "Demo Admin approved a student's payment", category: "Payments", created_at: daysAgo(4) },
    { id: 7, message: "Course review submitted", category: "Courses", created_at: daysAgo(5) },
    { id: 8, message: "Demo Admin added a new category", category: "Categories", created_at: daysAgo(8) }
];

export function demoGetRecentActivity(limit = 10) {
    return clone(DEMO_ACTIVITY.slice(0, limit));
}
