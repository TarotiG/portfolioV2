import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { config } from 'dotenv'
import { resolve } from 'path'
import { getActiveAdminPasswordHash } from '@/lib/admin-auth'

config({ path: resolve(process.cwd(), '.env.local') })

export const { handlers, signIn, signOut, auth } = NextAuth({
    trustHost: true,
    providers: [
        Credentials({
            credentials: {
                email: { label: 'Email', type: 'email' },
                password: { label: 'Wachtwoord', type: 'password' },
            },
            async authorize(credentials) {
                const submittedEmail =
                    typeof credentials?.email === 'string'
                        ? credentials.email.trim().toLowerCase()
                        : ''
                const submittedPassword =
                    typeof credentials?.password === 'string'
                        ? credentials.password
                        : ''

                if (!submittedEmail || !submittedPassword) return null

                const expectedEmail = process.env.AUTH_EMAIL?.trim().toLowerCase()
                if (!expectedEmail || submittedEmail !== expectedEmail) {
                    return null
                }

                const activeHash = await getActiveAdminPasswordHash()
                const passwordMatch = await bcrypt.compare(
                    submittedPassword,
                    activeHash
                )

                if (passwordMatch) {
                    return { id: '1', email: process.env.AUTH_EMAIL, name: 'Admin' }
                }

                return null
            },
        }),
    ],
    session: {
        strategy: 'jwt',
    },
    pages: {
        signIn: '/admin/login',
    },
})