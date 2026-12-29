import { createContext, useContext, useEffect, useState } from "react";

const AdminPageHeaderContext = createContext(null);

export function AdminPageHeaderProvider({ children }) {
    const [header, setHeader] = useState({ title: "Admin dashboard", description: "", breadcrumb: [] });
    return <AdminPageHeaderContext.Provider value={{ header, setHeader }}>{children}</AdminPageHeaderContext.Provider>;
}

/**
 * Each admin page calls this once to put its title/description/breadcrumb
 * into the 46px topbar, instead of rendering its own large in-page heading.
 * `breadcrumb` is the same {label, to?}[] shape Breadcrumbs.jsx already used.
 */
export function useAdminPageHeader({ title, description, breadcrumb }) {
    const ctx = useContext(AdminPageHeaderContext);
    const breadcrumbKey = JSON.stringify(breadcrumb);
    useEffect(() => {
        ctx?.setHeader({ title, description, breadcrumb: breadcrumb || [] });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [title, description, breadcrumbKey]);
}

export function useAdminHeaderValue() {
    return useContext(AdminPageHeaderContext)?.header;
}
