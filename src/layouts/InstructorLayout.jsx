import DashboardLayout from "./DashboardLayout.jsx";

const links = [
    { to: "/instructor", label: "My courses", end: true },
    {
        label: "Workspace",
        items: [
            { to: "/instructor/courses/new", label: "New course" },
            { to: "/instructor/earnings", label: "Earnings" },
            { to: "/instructor/messages", label: "Messages" }
        ]
    },
    { to: "/instructor/profile", label: "Profile" }
];

export default function InstructorLayout() {
    return <DashboardLayout title="Instructor dashboard" links={links} />;
}
