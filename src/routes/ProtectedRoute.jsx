import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { LoadingSpinner } from "../components/Feedback.jsx";

export default function ProtectedRoute({ roles, children }) {
    const { user, loading } = useAuth();

    if (loading) return <LoadingSpinner label="Checking your session..." />;
    if (!user) return <Navigate to="/signin" replace />;
    if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;

    return children;
}
