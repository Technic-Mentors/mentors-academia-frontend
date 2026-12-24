import { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";
import PublicLayout from "./layouts/PublicLayout.jsx";
import StudentLayout from "./layouts/StudentLayout.jsx";
import InstructorLayout from "./layouts/InstructorLayout.jsx";
import AdminLayout from "./layouts/AdminLayout.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import { LoadingSpinner } from "./components/Feedback.jsx";

// Lazy-loaded per route group, so an anonymous visitor never downloads the
// admin/instructor bundles (PROJECT_PLAN.md §12/§19).
const Home = lazy(() => import("./pages/public/Home.jsx"));
const Signup = lazy(() => import("./pages/public/Signup.jsx"));
const Signin = lazy(() => import("./pages/public/Signin.jsx"));
const ForgotPassword = lazy(() => import("./pages/public/ForgotPassword.jsx"));
const ResetPassword = lazy(() => import("./pages/public/ResetPassword.jsx"));
const CourseCatalogue = lazy(() => import("./pages/public/CourseCatalogue.jsx"));
const CourseDetail = lazy(() => import("./pages/public/CourseDetail.jsx"));
const LearningPaths = lazy(() => import("./pages/public/LearningPaths.jsx"));
const LearningPathDetail = lazy(() => import("./pages/public/LearningPathDetail.jsx"));
const About = lazy(() => import("./pages/public/About.jsx"));
const InstructorDirectory = lazy(() => import("./pages/public/InstructorDirectory.jsx"));
const InstructorDetail = lazy(() => import("./pages/public/InstructorDetail.jsx"));
const Contact = lazy(() => import("./pages/public/Contact.jsx"));
const LegalPage = lazy(() => import("./pages/public/LegalPage.jsx"));
const VerifyCertificate = lazy(() => import("./pages/public/VerifyCertificate.jsx"));
const SchoolDirectory = lazy(() => import("./pages/public/SchoolDirectory.jsx"));
const SchoolDetail = lazy(() => import("./pages/public/SchoolDetail.jsx"));
const Notifications = lazy(() => import("./pages/shared/Notifications.jsx"));

const StudentMyCourses = lazy(() => import("./pages/student/MyCourses.jsx"));
const StudentAllCourses = lazy(() => import("./pages/student/AllCourses.jsx"));
const StudentCoursePlayer = lazy(() => import("./pages/student/CoursePlayer.jsx"));
const StudentProfile = lazy(() => import("./pages/student/Profile.jsx"));
const BecomeInstructor = lazy(() => import("./pages/student/BecomeInstructor.jsx"));
const StudentCertificates = lazy(() => import("./pages/student/Certificates.jsx"));
const StudentWishlist = lazy(() => import("./pages/student/Wishlist.jsx"));
const StudentPeerReviews = lazy(() => import("./pages/student/PeerReviews.jsx"));
const StudentTestimonials = lazy(() => import("./pages/student/Testimonials.jsx"));

const InstructorMyCourses = lazy(() => import("./pages/instructor/MyCourses.jsx"));
const CreateCourse = lazy(() => import("./pages/instructor/CreateCourse.jsx"));
const CourseWorkspace = lazy(() => import("./pages/instructor/CourseWorkspace.jsx"));
const CourseCurriculum = lazy(() => import("./pages/instructor/CourseCurriculum.jsx"));
const InstructorTasks = lazy(() => import("./pages/instructor/Tasks.jsx"));
const Grading = lazy(() => import("./pages/instructor/Grading.jsx"));
const StudentRoster = lazy(() => import("./pages/shared/StudentRoster.jsx"));

const AdminOverview = lazy(() => import("./pages/admin/Overview.jsx"));
const AdminCategories = lazy(() => import("./pages/admin/Categories.jsx"));
const CourseReview = lazy(() => import("./pages/admin/CourseReview.jsx"));
const InstructorApplications = lazy(() => import("./pages/admin/InstructorApplications.jsx"));
const ContactMessages = lazy(() => import("./pages/admin/ContactMessages.jsx"));
const AdminUsers = lazy(() => import("./pages/admin/Users.jsx"));
const AdminCertificates = lazy(() => import("./pages/admin/Certificates.jsx"));
const AdminCertificateSettings = lazy(() => import("./pages/admin/CertificateSettings.jsx"));
const AdminTestimonials = lazy(() => import("./pages/admin/Testimonials.jsx"));
const AdminPayments = lazy(() => import("./pages/admin/Payments.jsx"));
const AdminPaymentSettings = lazy(() => import("./pages/admin/PaymentSettings.jsx"));
const AdminLearningPaths = lazy(() => import("./pages/admin/LearningPaths.jsx"));

function NotFound() {
    return <p className="max-w-xl mx-auto px-4 py-12 text-gray-500">Page not found.</p>;
}

export default function App() {
    return (
        <Suspense fallback={<LoadingSpinner />}>
            <Routes>
                <Route element={<PublicLayout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/signin" element={<Signin />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password" element={<ResetPassword />} />
                    <Route path="/courses" element={<CourseCatalogue />} />
                    <Route path="/courses/:slug" element={<CourseDetail />} />
                    <Route path="/learning-paths" element={<LearningPaths />} />
                    <Route path="/learning-paths/:slug" element={<LearningPathDetail />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/instructors" element={<InstructorDirectory />} />
                    <Route path="/instructors/:id" element={<InstructorDetail />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/verify/:number" element={<VerifyCertificate />} />
                    <Route path="/privacy" element={<LegalPage />} />
                    <Route path="/terms" element={<LegalPage />} />
                    <Route path="/schools" element={<SchoolDirectory />} />
                    <Route path="/schools/:id" element={<SchoolDetail />} />
                </Route>

                <Route
                    path="/student"
                    element={
                        <ProtectedRoute roles={["student"]}>
                            <StudentLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route index element={<StudentMyCourses />} />
                    <Route path="my-courses" element={<StudentAllCourses />} />
                    <Route path="courses/:enrollmentId" element={<StudentCoursePlayer />} />
                    <Route path="certificates" element={<StudentCertificates />} />
                    <Route path="wishlist" element={<StudentWishlist />} />
                    <Route path="peer-reviews" element={<StudentPeerReviews />} />
                    <Route path="testimonials" element={<StudentTestimonials />} />
                    <Route path="profile" element={<StudentProfile />} />
                    <Route path="notifications" element={<Notifications />} />
                    <Route path="become-instructor" element={<BecomeInstructor />} />
                </Route>

                <Route
                    path="/instructor"
                    element={
                        <ProtectedRoute roles={["instructor"]}>
                            <InstructorLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route index element={<InstructorMyCourses />} />
                    <Route path="courses/new" element={<CreateCourse />} />
                    <Route path="courses/:slug" element={<CourseWorkspace />}>
                        <Route index element={<CourseCurriculum />} />
                        <Route path="students" element={<StudentRoster />} />
                        <Route path="tasks" element={<InstructorTasks />} />
                    </Route>
                    <Route path="tasks/:taskId/submissions" element={<Grading />} />
                    <Route path="profile" element={<StudentProfile />} />
                    <Route path="notifications" element={<Notifications />} />
                </Route>

                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute roles={["admin", "super_admin"]}>
                            <AdminLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route index element={<AdminOverview />} />
                    <Route path="categories" element={<AdminCategories />} />
                    <Route path="course-review" element={<CourseReview />} />
                    <Route
                        path="courses/:courseId/students"
                        element={
                            <StudentRoster
                                tone="admin"
                                breadcrumbs={[{ label: "Dashboard", to: "/admin" }, { label: "Course review", to: "/admin/course-review" }, { label: "Students" }]}
                            />
                        }
                    />
                    <Route path="instructor-applications" element={<InstructorApplications />} />
                    <Route path="payments" element={<AdminPayments />} />
                    <Route path="payment-settings" element={<AdminPaymentSettings />} />
                    <Route path="learning-paths" element={<AdminLearningPaths />} />
                    <Route path="testimonials" element={<AdminTestimonials />} />
                    <Route path="certificates" element={<AdminCertificates />} />
                    <Route path="certificate-settings" element={<AdminCertificateSettings />} />
                    <Route path="contact-messages" element={<ContactMessages />} />
                    <Route path="users" element={<AdminUsers />} />
                    <Route path="profile" element={<StudentProfile />} />
                    <Route path="notifications" element={<Notifications />} />
                </Route>

                <Route path="*" element={<NotFound />} />
            </Routes>
        </Suspense>
    );
}
