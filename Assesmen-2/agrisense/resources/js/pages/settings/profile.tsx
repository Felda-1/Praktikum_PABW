import DeleteUser from '@/components/delete-user';
import InputError from '@/components/input-error';
import AgriSenseLayout from '@/layouts/agrisense-layout';
import { type SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { CheckCircle2, KeyRound, Loader2, Palette, Save, ShieldCheck } from 'lucide-react';
import { FormEventHandler } from 'react';

export default function Profile({ mustVerifyEmail, status }: { mustVerifyEmail: boolean; status?: string }) {
    const { auth } = usePage<SharedData>().props;
    const isAdmin = auth.user.role === 'admin';

    const { data, setData, patch, errors, processing, recentlySuccessful } = useForm({
        name: auth.user.name,
        email: auth.user.email,
    });

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        patch('/settings/profile', { preserveScroll: true });
    };

    const inputClass =
        'mt-1 block w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 disabled:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:disabled:bg-neutral-800';

    return (
        <AgriSenseLayout>
            <Head title="Profile" />

            <div className="mx-auto max-w-3xl space-y-6">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">Profile</h2>
                    <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">Kelola informasi akun dan keamanan akun AgriSense Anda.</p>
                </div>

                <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-4 dark:border-neutral-800">
                        <div className="flex items-center gap-3">
                            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-lg font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                                {auth.user.name.charAt(0).toUpperCase()}
                            </span>
                            <div>
                                <p className="font-semibold text-neutral-900 dark:text-white">{auth.user.name}</p>
                                <p className="text-xs text-neutral-500 dark:text-neutral-400">{auth.user.email}</p>
                            </div>
                        </div>
                        <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                                isAdmin
                                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                                    : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'
                            }`}
                        >
                            <ShieldCheck className="h-3.5 w-3.5" />
                            {isAdmin ? 'Admin' : 'Petani'}
                        </span>
                    </div>

                    <form onSubmit={submit} className="mt-5 space-y-5">
                        <div>
                            <label htmlFor="name" className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
                                Nama Lengkap
                            </label>
                            <input
                                id="name"
                                type="text"
                                value={data.name}
                                onChange={(event) => setData('name', event.target.value)}
                                required
                                autoComplete="name"
                                disabled={processing}
                                className={inputClass}
                            />
                            <InputError className="mt-1" message={errors.name} />
                        </div>

                        <div>
                            <label htmlFor="email" className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
                                Alamat Email
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(event) => setData('email', event.target.value)}
                                required
                                autoComplete="username"
                                disabled={processing}
                                className={inputClass}
                            />
                            <InputError className="mt-1" message={errors.email} />
                        </div>

                        {mustVerifyEmail && auth.user.email_verified_at === null && (
                            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-500/20 dark:bg-amber-950/40 dark:text-amber-200">
                                Email Anda belum terverifikasi.
                                <Link href={route('verification.send')} method="post" as="button" className="ml-1 font-semibold underline">
                                    Kirim ulang tautan verifikasi.
                                </Link>
                                {status === 'verification-link-sent' && (
                                    <p className="mt-1 font-medium text-emerald-700 dark:text-emerald-300">Tautan verifikasi baru telah dikirim.</p>
                                )}
                            </div>
                        )}

                        <div className="flex flex-wrap items-center gap-3 border-t border-neutral-200 pt-4 dark:border-neutral-800">
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:opacity-60"
                            >
                                {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                {processing ? 'Menyimpan...' : 'Simpan Profile'}
                            </button>

                            {recentlySuccessful && (
                                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                                    <CheckCircle2 className="h-4 w-4" />
                                    Profile berhasil diperbarui.
                                </span>
                            )}
                        </div>
                    </form>
                </section>

                <section className="grid gap-3 sm:grid-cols-2">
                    <Link
                        href="/settings/password"
                        className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm transition-colors hover:border-emerald-300 hover:bg-emerald-50/40 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-emerald-500/30 dark:hover:bg-emerald-950/20"
                    >
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
                            <KeyRound className="h-5 w-5" />
                        </span>
                        <div>
                            <p className="text-sm font-semibold text-neutral-900 dark:text-white">Ubah Password</p>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400">Perbarui password akun Anda</p>
                        </div>
                    </Link>

                    <Link
                        href="/settings/appearance"
                        className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm transition-colors hover:border-emerald-300 hover:bg-emerald-50/40 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-emerald-500/30 dark:hover:bg-emerald-950/20"
                    >
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                            <Palette className="h-5 w-5" />
                        </span>
                        <div>
                            <p className="text-sm font-semibold text-neutral-900 dark:text-white">Tampilan</p>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400">Atur mode terang atau gelap</p>
                        </div>
                    </Link>
                </section>

                <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                    <DeleteUser />
                </section>
            </div>
        </AgriSenseLayout>
    );
}
