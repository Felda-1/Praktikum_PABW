<nav x-data="{ open: false }" class="border-b border-slate-200 bg-white">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="flex h-16 justify-between">
            <div class="flex items-center gap-8">
                <a href="{{ route('dashboard') }}" class="flex items-center gap-3">
                    <span class="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">LB</span>
                    <span class="hidden sm:block">
                        <span class="block text-sm font-bold leading-tight text-slate-900">LaporBanjir</span>
                        <span class="block text-[11px] text-slate-500">BPBD Kabupaten Bandung</span>
                    </span>
                </a>

                <div class="hidden items-center gap-1 sm:flex">
                    <a href="{{ route('dashboard') }}" class="rounded-lg px-3 py-2 text-sm font-semibold {{ request()->routeIs('dashboard') ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100' }}">Dashboard</a>
                    <a href="{{ route('laporan.index') }}" class="rounded-lg px-3 py-2 text-sm font-semibold {{ request()->routeIs('laporan.index', 'laporan.show', 'laporan.edit') ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100' }}">Daftar Laporan</a>
                    <a href="{{ route('laporan.create') }}" class="rounded-lg px-3 py-2 text-sm font-semibold {{ request()->routeIs('laporan.create') ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100' }}">Tambah Laporan</a>
                </div>
            </div>

            <div class="hidden items-center gap-3 sm:flex">
                <span class="text-sm text-slate-500">{{ Auth::user()->name }}</span>
                <form method="POST" action="{{ route('logout') }}">
                    @csrf
                    <button type="submit" class="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-semibold text-slate-600 hover:bg-slate-100">Logout</button>
                </form>
            </div>

            <div class="-me-2 flex items-center sm:hidden">
                <button @click="open = ! open" class="inline-flex items-center justify-center rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-500 focus:outline-none">
                    <svg class="h-6 w-6" stroke="currentColor" fill="none" viewBox="0 0 24 24">
                        <path :class="{'hidden': open, 'inline-flex': ! open }" class="inline-flex" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
                        <path :class="{'hidden': ! open, 'inline-flex': open }" class="hidden" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        </div>
    </div>

    <div :class="{'block': open, 'hidden': ! open}" class="hidden border-t border-slate-100 bg-white sm:hidden">
        <div class="space-y-1 px-4 py-3">
            <a href="{{ route('dashboard') }}" class="block rounded-lg px-3 py-2 text-sm font-semibold {{ request()->routeIs('dashboard') ? 'bg-blue-50 text-blue-700' : 'text-slate-600' }}">Dashboard</a>
            <a href="{{ route('laporan.index') }}" class="block rounded-lg px-3 py-2 text-sm font-semibold {{ request()->routeIs('laporan.index', 'laporan.show', 'laporan.edit') ? 'bg-blue-50 text-blue-700' : 'text-slate-600' }}">Daftar Laporan</a>
            <a href="{{ route('laporan.create') }}" class="block rounded-lg px-3 py-2 text-sm font-semibold {{ request()->routeIs('laporan.create') ? 'bg-blue-50 text-blue-700' : 'text-slate-600' }}">Tambah Laporan</a>
            <div class="mt-3 border-t border-slate-100 pt-3">
                <p class="px-3 text-sm font-semibold text-slate-800">{{ Auth::user()->name }}</p>
                <p class="px-3 text-xs text-slate-500">{{ Auth::user()->email }}</p>
                <form method="POST" action="{{ route('logout') }}" class="mt-2">
                    @csrf
                    <button type="submit" class="w-full rounded-lg border border-slate-200 px-3 py-2 text-left text-sm font-semibold text-slate-600">Logout</button>
                </form>
            </div>
        </div>
    </div>
</nav>
