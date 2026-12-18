import { Link } from '@inertiajs/react';

type LinkItem = {
    url: string | null;
    label: string;
    active: boolean;
};

export function Pagination({
    links,
    from,
    to,
    total,
}: {
    links: LinkItem[];
    from: number | null;
    to: number | null;
    total: number;
}) {
    if (!links || links.length <= 3) {
        return null;
    }

    return (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
                Menampilkan {from ?? 0}–{to ?? 0} dari {total} data
            </p>
            <div className="flex flex-wrap items-center gap-1">
                {links.map((link, index) => {
                    const label = link.label
                        .replace('&laquo;', '‹')
                        .replace('&raquo;', '›');

                    if (!link.url) {
                        return (
                            <span
                                key={index}
                                className="rounded-md border border-border px-3 py-1.5 text-sm text-muted-foreground opacity-50"
                            >
                                {label}
                            </span>
                        );
                    }

                    return (
                        <Link
                            key={index}
                            href={link.url}
                            preserveScroll
                            className={`rounded-md border px-3 py-1.5 text-sm transition ${
                                link.active
                                    ? 'border-emerald-700 bg-emerald-700 font-semibold text-white'
                                    : 'border-border hover:bg-muted'
                            }`}
                        >
                            {label}
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}
