import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { FlashMessage } from '@/components/sipustaka/flash-message';
import { PageHeader } from '@/components/sipustaka/page-header';
import { Pagination } from '@/components/sipustaka/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type UserItem = {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'user';
    created_at: string;
};

type Props = {
    users: {
        data: UserItem[];
        links: { url: string | null; label: string; active: boolean }[];
        from: number | null;
        to: number | null;
        total: number;
    };
    filters: { q: string };
    currentUserId: number;
};

export default function UserManagementIndex({ users, filters, currentUserId }: Props) {
    const [q, setQ] = useState(filters.q ?? '');

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        router.get('/user-management', { q }, { preserveState: true, replace: true, preserveScroll: true });
    };

    const handleDelete = (user: UserItem) => {
        if (user.id === currentUserId) {
            alert('Anda tidak dapat menghapus akun sendiri.');
            return;
        }
        if (confirm(`Hapus pengguna "${user.name}"?`)) {
            router.delete(`/user-management/${user.id}`, { preserveScroll: true });
        }
    };

    return (
        <>
            <Head title="Manajemen Pengguna" />
            <div className="p-4 md:p-6">
                <PageHeader
                    title="Manajemen Pengguna"
                    description="Kelola akun dan role pengguna SiPustaka. Menu ini hanya dapat diakses admin."
                    action={
                        <Button asChild className="bg-emerald-700 hover:bg-emerald-800">
                            <Link href="/user-management/create"><Plus className="size-4" /> Tambah Pengguna</Link>
                        </Button>
                    }
                />
                <FlashMessage />

                <div className="rounded-xl border border-border bg-card p-4 shadow-sm md:p-5">
                    <form onSubmit={submitSearch} className="mb-4 flex flex-wrap gap-2">
                        <div className="relative min-w-[220px] flex-1">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama atau email..." className="pl-9" />
                        </div>
                        <Button type="submit" variant="outline">Cari</Button>
                        {filters.q && <Button type="button" variant="ghost" onClick={() => router.get('/user-management')}>Reset</Button>}
                    </form>

                    <div className="overflow-x-auto rounded-lg border border-border">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3">Nama</th>
                                    <th className="px-4 py-3">Email</th>
                                    <th className="px-4 py-3">Role</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {users.data.length === 0 ? (
                                    <tr><td colSpan={4} className="px-4 py-10 text-center text-muted-foreground">Tidak ada pengguna yang cocok.</td></tr>
                                ) : (
                                    users.data.map((user) => (
                                        <tr key={user.id} className="hover:bg-muted/30">
                                            <td className="px-4 py-3 font-semibold">
                                                {user.name}
                                                {user.id === currentUserId && <span className="ml-2 text-xs font-normal text-muted-foreground">(Anda)</span>}
                                            </td>
                                            <td className="px-4 py-3">{user.email}</td>
                                            <td className="px-4 py-3">
                                                <Badge className={user.role === 'admin' ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100' : 'bg-slate-100 text-slate-700 hover:bg-slate-100'}>
                                                    {user.role === 'admin' ? 'Admin' : 'User'}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex justify-end gap-2">
                                                    <Button asChild size="sm" variant="outline">
                                                        <Link href={`/user-management/${user.id}/edit`}><Pencil className="size-3.5" /> Edit</Link>
                                                    </Button>
                                                    <Button size="sm" variant="destructive" disabled={user.id === currentUserId} onClick={() => handleDelete(user)}>
                                                        <Trash2 className="size-3.5" /> Hapus
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                    <Pagination links={users.links} from={users.from} to={users.to} total={users.total} />
                </div>
            </div>
        </>
    );
}
