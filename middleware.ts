import { withAuth } from 'next-auth/middleware';

// Route protection at the edge, before any rendering:
//   /admin/*   → ADMIN role only
//   /account/* → any authenticated user
// Unauthorized visitors are redirected to /login?callbackUrl=…
// The API routes enforce the same rules server-side via requireUser/requireAdmin,
// so this is defense-in-depth rather than the only gate.
export default withAuth({
  callbacks: {
    authorized: ({ token, req }) => {
      const { pathname } = req.nextUrl;
      if (pathname.startsWith('/admin')) return token?.role === 'ADMIN';
      if (pathname.startsWith('/account')) return !!token;
      return true;
    },
  },
  pages: {
    signIn: '/login',
  },
});

export const config = {
  matcher: ['/admin/:path*', '/account/:path*'],
};
