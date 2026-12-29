import { useNavigate } from "react-router-dom";
import CourseForm from "../../components/CourseForm.jsx";
import { useInstructorPageHeader } from "../../layouts/InstructorPageHeaderContext.jsx";

export default function CreateCourse() {
    const navigate = useNavigate();
    useInstructorPageHeader({ title: "Create new course", description: "Share your knowledge with students." });

    return (
        <div className="max-w-3xl">
            <div className="rounded-2xl border border-[#e7ece5] bg-white p-5 sm:p-7">
                <CourseForm tone="instructor" onSaved={(course) => navigate(`/instructor/courses/${course.slug}`)} />
            </div>
        </div>
    );
}
