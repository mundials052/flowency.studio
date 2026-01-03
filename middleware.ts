import { NextRequest, NextResponse } from 'next/server';

// Middleware para lidar com URLs de perfil dinâmico
export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const path = url.pathname;
  
  // Se for uma URL de perfil no formato /profile/@username
  if (path.startsWith('/profile/@')) {
    // Extrai o username
    const username = path.split('/')[2];
    
    if (username && username.startsWith('@')) {
      // A rota já está no formato correto, permitir que continue
      return NextResponse.next();
    } else if (username && !username.startsWith('@')) {
      // Se não tiver @, redireciona para o formato correto com @
      const correctedPath = `/profile/@${username}`;
      return NextResponse.rewrite(new URL(correctedPath, request.url));
    }
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    {
      source: '/profile/:path*',
      // Não inclui _next, api, etc. para evitar loops
      has: [
        {
          type: 'host',
          value: '(www\\.)?flowencystudio\\.netlify\\.app',
        },
      ],
    },
  ],
};