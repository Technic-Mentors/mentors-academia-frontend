import { useNavigate } from "react-router-dom";
import CourseForm from "../../components/CourseForm.jsx";

export default function CreateCourse() {
    const navigate = useNavigate();

    return (
        <div className="max-w-xl">
            <h2 className="text-lg font-semibold mb-4">Create a new course</h2>
            <CourseForm onSaved={(course) => navigate(`/instructor/courses/${course.slug}`)} />
        </div>
    );
}
