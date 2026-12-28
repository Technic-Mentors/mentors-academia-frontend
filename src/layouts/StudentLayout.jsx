import DashboardLayout from "./DashboardLayout.jsx";

const links = [
    { to: "/student", label: "My courses", end: true },
    { to: "/student/calendar", label: "Calendar" },
    {
        label: "Catalogue",
        items: [
            { to: "/student/assessments", label: "Assessments" },
            { to: "/student/portfolio", label: "Portfolio" },
            { to: "/student/messages", label: "Messages" }
        ]
    },
    {
        label: "Learning",
        items: [
            { to: "/student/wishlist", label: "Wishlist" },
            { to: "/student/peer-reviews", label: "Peer reviews" },
            { to: "/student/certificates", label: "Certificates" },
            { to: "/learning-paths", label: "Learning paths" },
            { to: "/student/become-instructor", label: "Become an instructor" }
        ]
    },
    { to: "/student/testimonials", label: "Leave feedback" },
    { to: "/student/profile", label: "Profile" }
];

export default function StudentLayout() {
    return <DashboardLayout title="Student dashboard" links={links} />;
}
