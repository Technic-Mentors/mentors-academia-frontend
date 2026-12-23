/**
 * Static demo content for the PUBLIC website only. Used purely as an offline
 * fallback (see ../api/offline.js) so the marketing site still has something
 * real to show - real-looking course/instructor photos included - when the
 * backend isn't running (e.g. presenting the frontend on its own). None of
 * this ever reaches an authenticated page: those need the backend to sign in
 * at all, so a fallback there would be moot.
 */

const unsplash = (photoId, w = 900) => `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=${w}&q=80`;
const avatar = (imgNumber) => `https://i.pravatar.cc/300?img=${imgNumber}`;
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();

export const DEMO_CATEGORIES = [
    { id: 1, name: "Web Development", slug: "web-development", image_url: unsplash("photo-1498050108023-c5249f4df085", 600) },
    { id: 2, name: "Data Science", slug: "data-science", image_url: unsplash("photo-1551288049-bebda4e38f71", 600) },
    { id: 3, name: "Business", slug: "business", image_url: unsplash("photo-1454165804606-c3d57bc86b40", 600) },
    { id: 4, name: "Design", slug: "design", image_url: unsplash("photo-1507003211169-0a1dd7228f2d", 600) },
    { id: 5, name: "Personal Development", slug: "personal-development", image_url: unsplash("photo-1517245386807-bb43f82c33c4", 600) }
];

export const DEMO_INSTRUCTORS = [
    {
        id: 101,
        name: "Sarah Mitchell",
        avatar_url: avatar(47),
        expertise: "Web Development & JavaScript",
        bio: "Sarah has spent over a decade building for the web and now helps new developers go from their first line of HTML to shipping real projects.",
        course_count: 2
    },
    {
        id: 102,
        name: "Ahmed Raza",
        avatar_url: avatar(33),
        expertise: "Data Science & Machine Learning",
        bio: "Ahmed works as a data scientist by day and loves breaking down statistics and Python into lessons anyone can follow.",
        course_count: 2
    },
    {
        id: 103,
        name: "Elena Novak",
        avatar_url: avatar(25),
        expertise: "UI/UX & Product Design",
        bio: "Elena has designed products used by millions and teaches design the way she wishes someone had taught her - practically, with real feedback.",
        course_count: 2
    },
    {
        id: 104,
        name: "James Carter",
        avatar_url: avatar(14),
        expertise: "Business Strategy & Marketing",
        bio: "James has helped dozens of small businesses find their footing and brings that same practical thinking into every lesson.",
        course_count: 2
    },
    {
        id: 105,
        name: "Priya Sharma",
        avatar_url: avatar(45),
        expertise: "Communication & Leadership",
        bio: "Priya coaches teams on communication and leadership, and believes the best lessons are the ones you can use the same day.",
        course_count: 1
    },
    {
        id: 106,
        name: "Daniel Kim",
        avatar_url: avatar(12),
        expertise: "Full-Stack Development",
        bio: "Daniel builds full-stack products for startups and enjoys demystifying modern JavaScript frameworks for beginners.",
        course_count: 1
    }
];

const findInstructor = (id) => DEMO_INSTRUCTORS.find((i) => i.id === id);
const findCategory = (id) => DEMO_CATEGORIES.find((c) => c.id === id);

function course({ id, slug, title, description, categoryId, instructorId, level, duration, durationHours, price, photo, outcomes, prerequisites, audience, modules }) {
    return {
        id,
        slug,
        title,
        description,
        category_id: categoryId,
        category_name: findCategory(categoryId).name,
        instructor_id: instructorId,
        instructor_name: findInstructor(instructorId).name,
        level,
        duration_text: duration,
        duration_hours: durationHours || null,
        price: price || null,
        thumbnail_url: unsplash(photo),
        status: "published",
        // Staggered, deterministic creation dates (newer course = higher id)
        // so date-range filtering on the admin/instructor course lists has
        // something real to filter against in demo/offline mode.
        created_at: daysAgo(400 - (id - 1000) * 20),
        outcomes,
        prerequisites,
        target_audience: audience,
        curriculum: modules.map((m, mi) => ({
            id: id * 10 + mi + 1,
            title: m.title,
            lessons: m.lessons.map((entry, li) => {
                const lesson = typeof entry === "string" ? { title: entry } : entry;
                return {
                    id: id * 100 + mi * 10 + li + 1,
                    title: lesson.title,
                    description: lesson.description || "",
                    video_url: lesson.videoUrl || null,
                    is_preview: Boolean(lesson.videoUrl) && lesson.isPreview !== false
                };
            })
        }))
    };
}

export const DEMO_COURSES = [
    course({
        id: 1001,
        slug: "complete-web-development-bootcamp",
        title: "Complete Web Development Bootcamp",
        description:
            "Go from zero to building real websites. This course covers HTML, CSS and JavaScript fundamentals, then moves into building and deploying your own responsive projects.",
        categoryId: 1,
        instructorId: 101,
        level: "beginner",
        duration: "8 weeks",
        price: 25, // a showcase paid course - the demo student has no pre-seeded enrollment here, so the full lock -> pay -> admin-approve flow is reachable
        photo: "photo-1498050108023-c5249f4df085",
        outcomes: [
            "Build responsive websites with HTML & CSS",
            "Write real JavaScript to make pages interactive",
            "Understand how the web actually works",
            "Deploy a finished project online"
        ],
        prerequisites: ["No prior coding experience needed"],
        audience: ["Complete beginners who want to learn to code"],
        modules: [
            {
                title: "Foundations of the web",
                lessons: [
                    "How the web works",
                    { title: "HTML structure & semantics", videoUrl: "https://www.youtube.com/watch?v=mU6anWqZJcc", description: "A full walkthrough of HTML and CSS fundamentals." },
                    "Styling with CSS"
                ]
            },
            { title: "Making it interactive", lessons: ["JavaScript basics", "Working with the DOM", "Your first project"] }
        ]
    }),
    course({
        id: 1002,
        slug: "modern-javascript-react-fundamentals",
        title: "Modern JavaScript & React Fundamentals",
        description:
            "A practical, project-based introduction to modern JavaScript and React - learn components, state, and how to structure a real front-end application.",
        categoryId: 1,
        instructorId: 106,
        level: "intermediate",
        duration: "6 weeks",
        durationHours: 0.1, // kept small (a few minutes) so the demo/offline study-time gate is actually reachable while testing
        photo: "photo-1517180102446-f3ece451e9d8",
        outcomes: ["Write modern ES6+ JavaScript confidently", "Build component-based UIs with React", "Manage state across an application", "Structure a front-end project the right way"],
        prerequisites: ["Basic HTML, CSS and JavaScript"],
        audience: ["Developers ready to move from basics into a framework"],
        modules: [
            {
                title: "JavaScript, the modern way",
                lessons: [
                    { title: "ES6+ essentials", videoUrl: "https://www.youtube.com/watch?v=PkZNo7MFNFg", description: "A full modern JavaScript course covering ES6+ syntax." },
                    "Working with arrays & objects",
                    "Async JavaScript"
                ]
            },
            {
                title: "Building with React",
                lessons: [
                    { title: "Components & props", videoUrl: "https://www.youtube.com/watch?v=bMknfKXIFA8", description: "A complete React course covering components, state and hooks." },
                    "State & hooks",
                    "Putting it all together"
                ]
            }
        ]
    }),
    course({
        id: 1003,
        slug: "python-for-data-science",
        title: "Python for Data Science",
        description:
            "Learn Python from a data perspective - working with real datasets, cleaning data, and drawing out insights using the tools working data scientists rely on.",
        categoryId: 2,
        instructorId: 102,
        level: "beginner",
        duration: "7 weeks",
        photo: "photo-1551288049-bebda4e38f71",
        outcomes: ["Write Python for real data tasks", "Clean and explore messy datasets", "Visualize data clearly", "Draw practical conclusions from numbers"],
        prerequisites: ["No programming experience required"],
        audience: ["Anyone curious about working with data"],
        modules: [
            {
                title: "Python essentials",
                lessons: [
                    { title: "Python basics for data", videoUrl: "https://www.youtube.com/watch?v=rfscVS0vtbw", description: "A full beginner-friendly Python course." },
                    "Working with pandas",
                    "Cleaning real datasets"
                ]
            },
            { title: "Making sense of data", lessons: ["Exploring & visualizing data", "A complete mini project"] }
        ]
    }),
    course({
        id: 1004,
        slug: "machine-learning-foundations",
        title: "Machine Learning Foundations",
        description:
            "A clear, practical path into machine learning - the intuition behind the core algorithms, and how to train and evaluate your first models.",
        categoryId: 2,
        instructorId: 102,
        level: "intermediate",
        duration: "9 weeks",
        photo: "photo-1460925895917-afdab827c52f",
        outcomes: ["Understand how core ML algorithms work", "Train and evaluate your own models", "Avoid the most common beginner mistakes", "Know where to go deeper next"],
        prerequisites: ["Comfortable with Python and basic statistics"],
        audience: ["Developers or analysts moving into machine learning"],
        modules: [
            { title: "The building blocks", lessons: ["What machine learning really is", "Regression & classification"] },
            { title: "Training real models", lessons: ["Evaluating model performance", "A hands-on project"] }
        ]
    }),
    course({
        id: 1005,
        slug: "ui-ux-design-principles",
        title: "UI/UX Design Principles",
        description:
            "Learn the fundamentals of designing products people enjoy using - from user research and wireframes through to polished, usable interfaces.",
        categoryId: 4,
        instructorId: 103,
        level: "beginner",
        duration: "6 weeks",
        photo: "photo-1507003211169-0a1dd7228f2d",
        outcomes: ["Understand core UX research methods", "Design clear, usable interfaces", "Build a simple wireframe into a working prototype", "Give and receive useful design feedback"],
        prerequisites: ["No design experience required"],
        audience: ["Anyone interested in starting a career in design"],
        modules: [
            { title: "Understanding users", lessons: ["What UX design really is", "Talking to users", "Wireframing basics"] },
            { title: "From wireframe to interface", lessons: ["Visual design principles", "Prototyping your first screen"] }
        ]
    }),
    course({
        id: 1006,
        slug: "advanced-figma-for-product-design",
        title: "Advanced Figma for Product Design",
        description:
            "Go beyond the basics of Figma - components, variants, auto layout, and the workflows real product teams use to design and hand off work quickly.",
        categoryId: 4,
        instructorId: 103,
        level: "advanced",
        duration: "4 weeks",
        photo: "photo-1586717791821-3f44a563fa4c",
        outcomes: ["Build reusable components & variants", "Use auto layout like a professional", "Design and hand off a full product flow"],
        prerequisites: ["Comfortable with Figma basics"],
        audience: ["Designers ready to work faster and more consistently"],
        modules: [
            { title: "Working faster in Figma", lessons: ["Components & variants", "Auto layout in depth"] },
            { title: "Real product workflows", lessons: ["Designing a full flow", "Handing off to developers"] }
        ]
    }),
    course({
        id: 1007,
        slug: "entrepreneurship-business-strategy",
        title: "Entrepreneurship & Business Strategy",
        description:
            "A practical guide to starting and growing a small business - validating an idea, basic financial planning, and building a strategy that actually holds up.",
        categoryId: 3,
        instructorId: 104,
        level: "intermediate",
        duration: "6 weeks",
        photo: "photo-1454165804606-c3d57bc86b40",
        outcomes: ["Validate a business idea before investing in it", "Build a simple, usable business plan", "Understand the basics of pricing & finances", "Think strategically about growth"],
        prerequisites: ["None - just an idea worth exploring"],
        audience: ["Aspiring founders and small business owners"],
        modules: [
            { title: "Starting with the right idea", lessons: ["Validating your idea", "Understanding your customer"] },
            { title: "Building a strategy", lessons: ["Pricing & basic finances", "Planning for growth"] }
        ]
    }),
    course({
        id: 1008,
        slug: "digital-marketing-essentials",
        title: "Digital Marketing Essentials",
        description:
            "Learn how modern digital marketing actually works - content, social, email and the basics of analytics - with no fluff, just what moves the needle.",
        categoryId: 3,
        instructorId: 104,
        level: "beginner",
        duration: "5 weeks",
        photo: "photo-1552664730-d307ca884978",
        outcomes: ["Plan a simple content & social strategy", "Write marketing copy that converts", "Read basic analytics with confidence"],
        prerequisites: ["No experience needed"],
        audience: ["Small business owners, freelancers, and career switchers"],
        modules: [
            { title: "Marketing foundations", lessons: ["How digital marketing fits together", "Content & social basics"] },
            { title: "Measuring what matters", lessons: ["Email marketing essentials", "Reading your analytics"] }
        ]
    }),
    course({
        id: 1009,
        slug: "effective-communication-leadership",
        title: "Effective Communication & Leadership",
        description:
            "Build the communication and leadership habits that make teams work well together - from giving feedback to leading through change.",
        categoryId: 5,
        instructorId: 105,
        level: "beginner",
        duration: "4 weeks",
        photo: "photo-1517245386807-bb43f82c33c4",
        outcomes: ["Communicate clearly under pressure", "Give feedback people can actually act on", "Lead a team through change with confidence"],
        prerequisites: ["None"],
        audience: ["New managers and anyone leading a team"],
        modules: [
            { title: "Communicating with clarity", lessons: ["The basics of clear communication", "Giving and receiving feedback"] },
            { title: "Leading people", lessons: ["Leading through change", "Building trust in a team"] }
        ]
    })
];

export const DEMO_FAQS = [
    { id: 1, question: "How do I enroll in a course?", answer: "Create a free account, open any course page, and click \"Join this course\". Some courses are instantly approved, others need a quick review by the instructor." },
    { id: 2, question: "Is there a certificate when I finish?", answer: "Yes - as soon as you complete every lesson in a course, your certificate is generated automatically and you can download it from your dashboard." },
    { id: 3, question: "Can I learn at my own pace?", answer: "Absolutely. There are no live deadlines - lessons stay available and your progress is saved as you go." },
    { id: 4, question: "How much does it cost to learn here?", answer: "Course pricing is set by each instructor and shown clearly on the course page before you enroll." },
    { id: 5, question: "Do I need prior experience to get started?", answer: "Most courses are built for beginners and clearly list any prerequisites on the course page, so you'll always know before you start." },
    { id: 6, question: "How do I become an instructor?", answer: "Apply from your student dashboard with a short application. Our team reviews it and you can start creating courses once approved." },
    { id: 7, question: "What if I need help with a lesson?", answer: "You can message your instructor directly through the course, or reach out to our support team from the Contact page." },
    { id: 8, question: "Is Mentors Academia available on mobile?", answer: "Yes, the whole platform is responsive and works well from your phone or tablet browser." }
];

export const DEMO_PLATFORM_STATS = {
    publishedCourses: DEMO_COURSES.length,
    approvedInstructors: DEMO_INSTRUCTORS.length,
    enrolledStudents: 1240,
    categories: DEMO_CATEGORIES.length
};

export const DEMO_SCHOOLS = [
    {
        _id: "demo-school-1",
        name: "Riverside Learning Academy",
        city: "Austin, TX",
        category: "K-12 School",
        detail: "A community-focused school known for small class sizes and a strong emphasis on project-based learning.",
        image: unsplash("photo-1580582932707-520aed937b7b", 900),
        email: "hello@riversideacademy.example",
        number: "+1 512 555 0142",
        address: "48 Willow Creek Drive",
        status: "approved"
    },
    {
        _id: "demo-school-2",
        name: "Northgate Institute of Technology",
        city: "Toronto, ON",
        category: "Vocational Institute",
        detail: "A technology-focused institute offering hands-on programs in software, design and digital trades.",
        image: unsplash("photo-1523050854058-8df90110c9f1", 900),
        email: "admissions@northgateinstitute.example",
        number: "+1 416 555 0198",
        address: "120 Harbourfront Ave",
        status: "approved"
    },
    {
        _id: "demo-school-3",
        name: "Clearview Business College",
        city: "Manchester, UK",
        category: "Business College",
        detail: "A business college helping working professionals build practical skills through evening and weekend programs.",
        image: unsplash("photo-1562774053-701939374585", 900),
        email: "info@clearviewcollege.example",
        number: "+44 161 555 0176",
        address: "9 Oxford Road",
        status: "approved"
    }
];

const testimonialDaysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();

export const DEMO_TESTIMONIALS = [
    {
        id: 501,
        student_name: "Hassan Malik",
        student_avatar_url: avatar(22),
        rating: 5,
        message: "Mentors Academia completely changed how I learn. The courses are practical, the instructors actually care, and I landed my first dev job three months after finishing the bootcamp.",
        reviewed_at: testimonialDaysAgo(14)
    },
    {
        id: 502,
        student_name: "Fatima Ahmed",
        student_avatar_url: avatar(44),
        rating: 5,
        message: "I'd tried a few other platforms before this one and nothing stuck. Here, the lessons are short, clear, and I could actually see my progress - that kept me going.",
        reviewed_at: testimonialDaysAgo(21)
    },
    {
        id: 503,
        student_name: "Noah Reyes",
        student_avatar_url: avatar(15),
        rating: 4,
        message: "Great mix of theory and hands-on projects. The certificate I earned here is actually on my resume now, and it's opened real conversations in interviews.",
        reviewed_at: testimonialDaysAgo(40)
    },
    {
        id: 504,
        student_name: "Maria Gomez",
        student_avatar_url: avatar(32),
        rating: 5,
        message: "What stood out to me was how approachable the instructors were - I never felt like just another student. Highly recommend to anyone starting from scratch.",
        reviewed_at: testimonialDaysAgo(60)
    }
];

const REVIEW_NAMES = ["Hassan M.", "Fatima A.", "Noah R.", "Maria G.", "Yusuf K."];

export function demoReviewsForCourse(courseId) {
    const seed = Number(courseId) || 0;
    const data = [
        { id: seed * 10 + 1, student_name: REVIEW_NAMES[seed % REVIEW_NAMES.length], rating: 5, comment: "Clear, practical, and genuinely useful - exactly what I was hoping for." },
        { id: seed * 10 + 2, student_name: REVIEW_NAMES[(seed + 1) % REVIEW_NAMES.length], rating: 5, comment: "The instructor explains things really well. Would recommend to anyone starting out." },
        { id: seed * 10 + 3, student_name: REVIEW_NAMES[(seed + 2) % REVIEW_NAMES.length], rating: 4, comment: "Solid course overall, learned a lot in a short amount of time." }
    ];
    const average = Math.round((data.reduce((sum, r) => sum + r.rating, 0) / data.length) * 10) / 10;
    return { data, summary: { average, count: data.length } };
}
