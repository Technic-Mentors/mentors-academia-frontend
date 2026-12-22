import DashboardLayout from "./DashboardLayout.jsx";

const links = [
    { to: "/student", label: "My courses", end: true },
    { to: "/student/certificates", label: "Certificates" },
    { to: "/student/become-instructor", label: "Become an instructor" },
    { to: "/student/testimonials", label: "Leave feedback" },
    { to: "/student/profile", label: "Profile" }
];

export default function StudentLayout() {
    return <DashboardLayout title="Student dashboard" links={links} />;
}
