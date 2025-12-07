import NextAuth from 'next-auth';
import { authConfig } from './auth.config';
import Credentials from 'next-auth/providers/credentials';
import { z } from 'zod';

export const { auth, signIn, signOut } = NextAuth({
    ...authConfig,
    providers: [
        Credentials({
            async authorize(credentials) {
                const parsedCredentials = z
                    .object({ email: z.string().email(), password: z.string().min(6) })
                    .safeParse(credentials);

                if (parsedCredentials.success) {
                    const { email, password } = parsedCredentials.data;

                    if (email === 'consultant@ai.com' && password === 'password') {
                        return {
                            id: '1',
                            name: 'Senior Consultant',
                            email: 'consultant@ai.com',
                        };
                    }

                    if (email === 'manager@ai.com' && password === 'password') {
                        return {
                            id: '2',
                            name: 'Project Manager',
                            email: 'manager@ai.com',
                        };
                    }
                }

                console.log('Invalid credentials');
                return null;
            },
        }),
    ],
});
