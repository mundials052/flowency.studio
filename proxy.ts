import { updateSession } from "@/lib/supabase/proxy"
import type { NextRequest } from "next/server"

export async function proxy(request: NextRequest) {
  // Verifica se a URL é um perfil com @ e a mantém intacta
  const url = request.nextUrl.clone();
  const path = url.pathname;
  
  // Se for uma URL de perfil no formato /profile/@username, permite que continue
  if (path.startsWith('/profile/@')) {
    // Não faz alterações, permite que continue normalmente
  }
  
  return await updateSession(request)
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
}
