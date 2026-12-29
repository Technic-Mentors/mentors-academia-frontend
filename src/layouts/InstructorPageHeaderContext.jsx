import { createContext, useContext, useEffect, useState } from "react";

const InstructorPageHeaderContext = createContext(null);

export function InstructorPageHeaderProvider({ children }) {
    const [header, setHeader] = useState({ title: "Instructor dashboard", description: "" });
    return <InstructorPageHeaderContext.Provider value={{ header, setHeader }}>{children}</InstructorPageHeaderContext.Provider>;
}

/**
 * Mirrors AdminPageHeaderContext.jsx - each instructor page calls this once
 * to put its title/description into the compact topbar instead of rendering
 * its own big gradient-hero header block.
 */
export function useInstructorPageHeader({ title, description }) {
    const ctx = useContext(InstructorPageHeaderContext);
    useEffect(() => {
        ctx?.setHeader({ title, description });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [title, description]);
}

export function useInstructorHeaderValue() {
    return useContext(InstructorPageHeaderContext)?.header;
}
