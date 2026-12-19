import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';
import { route as routeFn } from 'ziggy-js';
import { initializeTheme } from './hooks/use-appearance';

declare global {
    const route: typeof routeFn;
}

const appName = import.meta.env.VITE_APP_NAME || 'AgriSense';

const appPages = import.meta.glob('./pages/**/*.tsx');
const modulePages = import.meta.glob('../../Modules/*/resources/js/pages/**/*.tsx');

function resolvePage(name: string) {
    const [first, ...rest] = name.split('/');

    if (rest.length > 0) {
        const moduleKey = `../../Modules/${first}/resources/js/pages/${first}/${rest.join('/')}.tsx`;
        const moduleLoader = modulePages[moduleKey];

        if (moduleLoader) {
            return moduleLoader();
        }
    }

    const appKey = `./pages/${name}.tsx`;
    const appLoader = appPages[appKey];

    if (appLoader) {
        return appLoader();
    }

    throw new Error(`Halaman Inertia tidak ditemukan: ${name}`);
}

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: (name) => resolvePage(name),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(<App {...props} />);
    },
    progress: {
        color: '#059669',
    },
});

initializeTheme();
