/**
 * The static/offline certificate preview - shown wherever the real PDF can't
 * be loaded (offline/demo mode, or a stale link) so there's always a real,
 * polished certificate design to look at instead of an empty placeholder.
 * This is the actual reference certificate image supplied for the platform's
 * design, served from /public so it needs no backend at all.
 */
export default function StaticCertificate() {
    return (
        <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-[#e7ece5]">
            <img src="/sample-certificate.png" alt="Sample certificate" className="w-full object-contain" />
        </div>
    );
}
