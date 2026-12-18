import { usePage } from '@inertiajs/react';
import { BookOpen } from 'lucide-react';

export default function AppLogo() {
    const { name } = usePage().props;

    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center rounded-md bg-emerald-700 text-white">
                <BookOpen className="size-4" />
            </div>
            <div className="ml-1 grid flex-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-tight font-semibold">
                    {name || 'SiPustaka'}
                </span>
                <span className="truncate text-[10px] font-normal text-muted-foreground">
                    Perpustakaan Kampus
                </span>
            </div>
        </>
    );
}
