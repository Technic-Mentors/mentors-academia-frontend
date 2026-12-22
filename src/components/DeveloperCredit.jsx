export default function DeveloperCredit({ className = "" }) {
    return (
        <p className={`flex items-center gap-1 ${className}`}>
            Developed with
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-rose-500" stroke="none">
                <path d="M12 21s-7.5-4.6-10-9.3C.3 8.1 2 4.5 5.4 4c2-.3 3.9.6 5 2.2C11.5 4.6 13.4 3.7 15.4 4c3.4.5 5.1 4.1 3.4 7.7C19.5 16.4 12 21 12 21Z" />
            </svg>
            by{" "}
            <a href="https://technicmentors.com" target="_blank" rel="noreferrer" className="font-semibold hover:underline">
                Technic Mentors
            </a>
        </p>
    );
}
