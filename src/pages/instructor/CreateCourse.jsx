import { useNavigate } from "react-router-dom";
import CourseForm from "../../components/CourseForm.jsx";

export default function CreateCourse() {
    const navigate = useNavigate();

    return (
        <div className="max-w-3xl">
            <div className="mb-5">
                <h2 className="text-2xl font-semibold tracking-tight text-[#26392e]">Create New Course</h2>
                <p className="mt-1 text-sm text-[#7b877d]">Share your knowledge with students.</p>
            </div>
            <div className="rounded-2xl border border-[#e7ece5] bg-white p-5 sm:p-7">
                <CourseForm onSaved={(course) => navigate(`/instructor/courses/${course.slug}`)} />
            </div>
        </div>
    );
}
