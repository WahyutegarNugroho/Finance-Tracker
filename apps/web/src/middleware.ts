import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const PROTECTED_ROUTES = ['/dashboard', '/transactions', '/budget', '/analytics', '/settings']
const LOGIN_ROUTE = '/login'

function buildCspHeader(nonce: string): string {
  const isDev = process.env.NODE_ENV !== 'production'
  const scriptSrc = [
    "'self'",
    `'nonce-${nonce}'`,
    ...(isDev ? ["'unsafe-eval'"] : []),
    'https://apis.google.com',
    'https://identitytoolkit.googleapis.com',
  ].join(' ')

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' https://lh3.googleusercontent.com https://firebasestorage.googleapis.com data: blob:",
    "connect-src 'self' http://localhost:5000 http://192.168.3.165:5000 https://apis.google.com https://fonts.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://finance-tracker-api-one.vercel.app ws:",
    "frame-src 'self' https://apis.google.com https://finance-tracker-2a358.firebaseapp.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
  ].join('; ')
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const nonce = btoa(crypto.randomUUID())
  const cspHeader = buildCspHeader(nonce)

  const isProtected = PROTECTED_ROUTES.some((route) => pathname.startsWith(route))

  if (isProtected) {
    const token = request.cookies.get('auth_token')?.value

    if (!token) {
      const loginUrl = new URL(LOGIN_ROUTE, request.url)
      loginUrl.searchParams.set('from', pathname)
      const redirectResponse = NextResponse.redirect(loginUrl)
      redirectResponse.headers.set('Content-Security-Policy', cspHeader)
      return redirectResponse
    }
  }

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)
  requestHeaders.set('Content-Security-Policy', cspHeader)

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  })
  response.headers.set('Content-Security-Policy', cspHeader)
  return response
}

export const config = {
  matcher: [
    {
      source:
        '/((?!api|_next/static|_next/image|favicon.ico|sw\\.js|manifest\\.json|offline\\.html|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff2|otf)$).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
}
