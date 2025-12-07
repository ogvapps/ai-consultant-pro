import type { NextAuthConfig } from 'next-auth';

export const authConfig = {
    pages: {
        signIn: '/login',
    },
    callbacks: {
        authorized({ auth, request: { nextUrl } }) {
            const isLoggedIn = !!auth?.user;
            const isOnDashboard = nextUrl.pathname.startsWith('/');
            const isLogin = nextUrl.pathname.startsWith('/login');

            if (isOnDashboard) {
                if (isLogin) {
                    if (isLoggedIn) return Response.redirect(new URL('/', nextUrl)); // Redirect to dashboard if already logged in
                    return true;
                }
                // Protect all other routes
                if (!isLoggedIn) return false; // Redirect to login
                return true;
            }
            return true;
        },
    },
    providers: [], // Configured in auth.ts
} satisfies NextAuthConfig;
