import { Link } from "react-router-dom";

export default function Breadcrumbs({ items }) {
    return (
        <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-1.5 text-xs text-[#8a94a6]">
            {items.map((item, index) => {
                const isLast = index === items.length - 1;
                return (
                    <span key={item.label} className="flex items-center gap-1.5">
                        {item.to && !isLast ? (
                            <Link to={item.to} className="font-medium hover:text-[#F69133]">
                                {item.label}
                            </Link>
                        ) : (
                            <span className={isLast ? "font-semibold text-[#2c3752]" : ""}>{item.label}</span>
                        )}
                        {!isLast && <span aria-hidden="true">/</span>}
                    </span>
                );
            })}
        </nav>
    );
}
