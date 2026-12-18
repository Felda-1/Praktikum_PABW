import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';

const pages = import.meta.glob([
    '../../Modules/Business/resources/js/pages/**/*.tsx',
    '../../Modules/Keuangan/resources/js/pages/**/*.tsx',
]);

void createInertiaApp({
    title: (title) => (title ? `${title} - FINBISKU` : 'FINBISKU'),
    resolve: async (name) => {
        const key = Object.keys(pages).find((path) =>
            path.endsWith(`/pages/${name}.tsx`),
        );

        if (!key) {
            throw new Error(`Halaman Inertia FINBISKU tidak ditemukan: ${name}`);
        }

        const module = (await pages[key]()) as { default?: unknown };
        return module.default ?? module;
    },
    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />);
    },
});
