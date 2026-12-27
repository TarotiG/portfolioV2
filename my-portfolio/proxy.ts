import { auth } from '@/auth'
import { NextResponse } from 'next/server'

export default auth((req) => {
    const isLoggedIn = Boolean(req.auth?.user)
    const isAdminRoute = req.nextUrl.pathname.startsWith('/admin')
    const isPublicAdminPage =
        req.nextUrl.pathname === '/admin/login' ||
        req.nextUrl.pathname === '/admin/reset-password'

    if (isAdminRoute && !isPublicAdminPage && !isLoggedIn) {
        return NextResponse.redirect(new URL('/admin/login', req.url))
    }

    if (isPublicAdminPage && isLoggedIn) {
        return NextResponse.redirect(new URL('/admin', req.url))
    }
})

export const config = {
    matcher: ['/admin/:path*'],
}