import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import { FormEvent } from 'react';
import { PageHeader } from '@/components/sipustaka/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type UserItem = { id: number; name: string; email: string; role: 'admin' | 'user' };

export default function UserManagementEdit({ user, isSelf }: { user: UserItem; isSelf: boolean }) {
    const { data, setData, put, processing, errors } = useForm({
        name: user.name,
        email: user.email,
        role: user.role,
        password: '',
        password_confirmation: '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        put(`/user-management/${user.id}`);
    };

    return (
        <>
            <Head title="Edit Pengguna" />
            <div className="p-4 md:p-6">
                <PageHeader title="Edit Pengguna" description={isSelf ? 'Anda sedang mengedit akun sendiri. Role admin tidak dapat diturunkan.' : `Perbarui data akun ${user.name}.`} />
                <form onSubmit={submit} className="max-w-2xl space-y-5 rounded-xl border border-border bg-card p-5 shadow-sm md:p-6">
                    <div className="grid gap-2">
                        <Label htmlFor="name">Nama</Label>
                        <Input id="name" value={data.name} onChange={(e) => setData('name', e.target.value)} />
                        {errors.name && <p className="text-sm font-medium text-destructive">{errors.name}</p>}
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} />
                        {errors.email && <p className="text-sm font-medium text-destructive">{errors.email}</p>}
                    </div>
                    <div className="grid gap-2">
                        <Label>Role</Label>
                        <Select value={data.role} onValueChange={(value) => setData('role', value as 'admin' | 'user')}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="user">User</SelectItem>
                                <SelectItem value="admin">Admin</SelectItem>
                            </SelectContent>
                        </Select>
                        {errors.role && <p className="text-sm font-medium text-destructive">{errors.role}</p>}
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="password">Kata sandi baru (opsional)</Label>
                            <Input id="password" type="password" value={data.password} onChange={(e) => setData('password', e.target.value)} />
                            {errors.password && <p className="text-sm font-medium text-destructive">{errors.password}</p>}
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="password_confirmation">Konfirmasi kata sandi</Label>
                            <Input id="password_confirmation" type="password" value={data.password_confirmation} onChange={(e) => setData('password_confirmation', e.target.value)} />
                        </div>
                    </div>
                    <div className="flex gap-3 pt-2">
                        <Button type="submit" disabled={processing} className="bg-emerald-700 hover:bg-emerald-800">
                            <Save className="size-4" /> {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                        </Button>
                        <Button asChild variant="outline"><Link href="/user-management"><ArrowLeft className="size-4" /> Kembali</Link></Button>
                    </div>
                </form>
            </div>
        </>
    );
}
