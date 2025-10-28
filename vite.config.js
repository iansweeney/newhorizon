import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.jsx'],
            refresh: true,
        }),
        react(),
        tailwindcss(),
    ],
    server: {
        host: true,
        origin: 'https://newhorizonvite.ngrok.io',
        cors: {
            origin: ['https://newhorizon.ngrok.io'],
            credentials: true,
        },
        allowedHosts: [
            'newhorizon.ngrok.io',
            'newhorizonvite.ngrok.io',
            '.ngrok.io',
            '.ngrok-free.app',
        ],
        hmr: {
            host: 'newhorizonvite.ngrok.io',
            protocol: 'wss',
        },
    },
});
