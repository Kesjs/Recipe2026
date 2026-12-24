import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

const PROTECTED_PATHS = ['/dashboard', '/recettes/creer', '/profil', '/admin']
const AUTH_PATHS = ['/auth']

export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req })

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  // If env not configured, just let the request through
  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('[Middleware] Supabase env variables not configured')
    return res
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        const cookies = req.cookies.getAll()
        return cookies
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          req.cookies.set(name, value)
        })

        res = NextResponse.next({ request: req })

        cookiesToSet.forEach(({ name, value, options }) => {
          res.cookies.set(name, value, options)
        })
      },
    },
  })

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname } = req.nextUrl

  // Protect specific routes — redirige vers /auth si non connecté
  const isProtected = PROTECTED_PATHS.some((p) => pathname.startsWith(p))
  if (isProtected && !user) {
    console.log(`[Middleware] Redirecting to /auth from ${pathname}`)
    const url = req.nextUrl.clone()
    url.pathname = '/auth'
    url.searchParams.set('redirect', pathname)
    return NextResponse.redirect(url)
  }

  // Administration : réservée aux comptes inscrits dans la table admins
  if (user && pathname.startsWith('/admin')) {
    const { data: isAdmin } = await supabase.rpc('is_admin')
    if (isAdmin !== true) return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  // Si utilisateur EST connecté et tente d'accéder à /auth
  // → le laisser (client-side gère la redirection via useEffect)
  const isAuthPage = AUTH_PATHS.some((p) => pathname.startsWith(p))
  if (isAuthPage && user) {
    console.log(`[Middleware] User connected on auth page, allowing (client will redirect)`)
    return res
  }

  return res
}

export const config = {
  matcher: ['/admin/:path*', '/profil/:path*', '/dashboard/:path*', '/recettes/creer/:path*', '/auth/:path*'],
}