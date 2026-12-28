// Small, consistent inline-SVG icon set - no icon library/npm dependency,
// matching the hand-drawn SVG convention already used in AdminLayout.jsx.
// Replaces emoji usage across the app with icons that render identically
// across every OS/browser instead of relying on the system emoji font.
function Svg({ path, className = "h-4 w-4" }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            {path}
        </svg>
    );
}

const PATHS = {
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /></>,
    checkCircle: <><circle cx="12" cy="12" r="9" /><path d="m8.5 12.5 2.3 2.3L16 10" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></>,
    graduationCap: <><path d="m2 9 10-5 10 5-10 5-10-5Z" /><path d="M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" /><path d="M22 9v6" /></>,
    megaphone: <><path d="M3 11v2a2 2 0 0 0 2 2h1l3 5 1-5h3l7 4V6l-7 4H9L6 9H5a2 2 0 0 0-2 2Z" /></>,
    paperclip: <><path d="M21 12.5 12.5 21a5 5 0 0 1-7-7L14 5.5a3.5 3.5 0 0 1 5 5L10.5 19a2 2 0 0 1-3-3L15 8.5" /></>,
    cash: <><rect x="2.5" y="6" width="19" height="12" rx="2" /><circle cx="12" cy="12" r="3" /><path d="M6 10v4" /><path d="M18 10v4" /></>,
    trophy: <><path d="M8 4h8v5a4 4 0 0 1-8 0Z" /><path d="M5 4h3v3a3 3 0 0 1-3 3 3 3 0 0 1-2-5.2V4Z" /><path d="M19 4h-3v3a3 3 0 0 0 3 3 3 3 0 0 0 2-5.2V4Z" /><path d="M10 13v3" /><path d="M14 13v3" /><path d="M8 20h8" /><path d="M9 20v-2h6v2" /></>,
    quiz: <><path d="M9 11h6" /><path d="M9 15h4" /><rect x="4" y="4" width="16" height="16" rx="2" /></>,
    star: <path d="m12 3 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.8 6.1 21l1.2-6.5L2.5 9.9l6.6-.9Z" />,
    chevronRight: <path d="m9 6 6 6-6 6" />,
    play: <><circle cx="12" cy="12" r="9" /><path d="M10 8.5v7l6-3.5Z" /></>,
    bookmark: <path d="M6 3h12a1 1 0 0 1 1 1v16.3a.8.8 0 0 1-1.25.66L12 17l-5.75 3.96A.8.8 0 0 1 5 20.3V4a1 1 0 0 1 1-1Z" />,
    bell: <><path d="M6 8a6 6 0 0 1 12 0c0 4 1.5 6 2 6.5H4c.5-.5 2-2.5 2-6.5Z" /><path d="M10 19a2 2 0 0 0 4 0" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></>,
    gear: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 0 1-4 0v-.09A1.7 1.7 0 0 0 9 19.36a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.64 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 0 1 0-4h.09A1.7 1.7 0 0 0 4.64 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.64a1.7 1.7 0 0 0 1-1.55V3a2 2 0 0 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.36 9c.1.64.5 1.2 1.09 1.51.3.15.63.23.97.23H21.5a2 2 0 0 1 0 4h-.09a1.7 1.7 0 0 0-1.55 1Z" /></>,
    lock: <><rect x="4.5" y="10.5" width="15" height="10" rx="2" /><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" /></>,
    helpCircle: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 0 1 4.6 1.4c0 1.6-2.1 1.9-2.1 3.3" /><path d="M12 17.5h.01" /></>,
    download: <><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 20h14" /></>,
    heart: <path d="M12 20.5s-7.5-4.6-9.6-9.3C1.2 8 2.8 5 6 5c1.9 0 3.3 1 4.5 2.5C11.7 6 13.1 5 15 5c3.2 0 4.8 3 3.6 6.2-2.1 4.7-9.6 9.3-9.6 9.3Z" />,
    chatBubble: <path d="M4 5h16v11H9l-5 4V5Z" />,
    document: <><path d="M14 3H7a1.5 1.5 0 0 0-1.5 1.5v15A1.5 1.5 0 0 0 7 21h10a1.5 1.5 0 0 0 1.5-1.5V8.5Z" /><path d="M14 3v5.5h5.5" /></>,
    trash: <><path d="M4 7h16" /><path d="M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7" /><path d="M6 7l1 13.5A1.5 1.5 0 0 0 8.5 22h7a1.5 1.5 0 0 0 1.5-1.5L18 7" /><path d="M10 11v6" /><path d="M14 11v6" /></>,
    key: <><circle cx="8" cy="15" r="4.5" /><path d="M11.5 12 20 3.5" /><path d="M16 8l3-3" /><path d="M18.5 5.5 21 8" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2.2" /><path d="m4 7 8 6 8-6" /></>,
    users: <><circle cx="8.5" cy="7.5" r="3.2" /><path d="M2.5 20c0-3.6 2.7-6 6-6s6 2.4 6 6" /><path d="M15.5 5.2a3.2 3.2 0 0 1 0 6.4" /><path d="M17.5 14.3c2.6.4 4 2.6 4 5.7" /></>
};

export default function Icon({ name, className }) {
    return <Svg path={PATHS[name]} className={className} />;
}
