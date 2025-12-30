import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

// Routes that require authentication
const protectedRoutes = ['/dashboard', '/students', '/attendance', '/caretakers', '/admins'];

// Routes that require super_admin role
const superAdminRoutes = ['/admins'];

// Routes that are only for non-authenticated users
const authRoutes = ['/login', '/register'];

export async function middleware(request: NextRequest) {
    const token = await getToken({
        req: request,
        secret: process.env.NEXTAUTH_SECRET
    });
    const { pathname } = request.nextUrl;

    // Check if trying to access auth routes while logged in
    if (authRoutes.some(route => pathname.startsWith(route))) {
        if (token) {
            return NextResponse.redirect(new URL('/dashboard', request.url));
        }
        return NextResponse.next();
    }

    // Check if trying to access protected routes
    if (protectedRoutes.some(route => pathname.startsWith(route))) {
        if (!token) {
            return NextResponse.redirect(new URL('/login', request.url));
        }

        // Check super admin routes
        if (superAdminRoutes.some(route => pathname.startsWith(route))) {
            if (token.role !== 'super_admin') {
                return NextResponse.redirect(new URL('/dashboard', request.url));
            }
        }
    }

    // Redirect root to dashboard if logged in, otherwise to login
    if (pathname === '/') {
        if (token) {
            return NextResponse.redirect(new URL('/dashboard', request.url));
        }
        return NextResponse.redirect(new URL('/login', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
