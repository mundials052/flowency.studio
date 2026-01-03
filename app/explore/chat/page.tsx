import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { MessageCircle } from "lucide-react"
import Link from "next/link"

export default async function ChatPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  // Get mutual follows (both following each other)
  const { data: mutualFollows } = await supabase.rpc("get_mutual_follows", { user_id: user.id })

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-serif font-bold mb-8">Chat</h1>

      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-xl">Conversas</CardTitle>
        </CardHeader>
        <CardContent>
          {mutualFollows && mutualFollows.length > 0 ? (
            <div className="space-y-4">
              {mutualFollows.map((follow: any) => {
                const initials =
                  follow.full_name
                    ?.split(" ")
                    .map((n: string) => n[0])
                    .join("")
                    .toUpperCase() || follow.email[0].toUpperCase()

                return (
                  <Link
                    key={follow.id}
                    href={`/explore/chat/${follow.id}`}
                    className="flex items-center gap-4 p-4 rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <Avatar className="size-12">
                      {follow.avatar_url && <AvatarImage src={follow.avatar_url || "/placeholder.svg"} />}
                      <AvatarFallback className="font-mono">{initials}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-serif font-semibold">{follow.full_name || "Usuário"}</p>
                      <p className="font-mono text-sm text-muted-foreground">{follow.email}</p>
                    </div>
                    <MessageCircle className="size-5 text-muted-foreground" />
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="py-12 text-center">
              <MessageCircle className="mx-auto size-12 text-muted-foreground mb-3" />
              <p className="font-mono text-sm text-muted-foreground mb-2">Nenhuma conversa ainda</p>
              <p className="font-mono text-xs text-muted-foreground">
                Siga pessoas e seja seguido de volta para iniciar conversas
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
