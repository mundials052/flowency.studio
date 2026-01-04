import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import Link from "next/link"
import type { Profile } from "@/lib/types"
import { Heart, MessageCircle } from "lucide-react"
import { CreatePostForm } from "@/components/create-post-form"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"

export default async function CommunityPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single<Profile>()
  if (!profile) redirect("/auth/login")

  // Fetch all posts with profile info
  const { data: posts } = await supabase
    .from("user_posts")
    .select(
      `
      *,
      profile:user_id(id, full_name, avatar_url, subscription_tier, role, level)
    `,
    )
    .order("created_at", { ascending: false })
    .limit(50)

  // Check if user has liked each post
  const postsWithLikes = await Promise.all(
    (posts || []).map(async (post) => {
      const { data: like } = await supabase
        .from("post_likes")
        .select("id")
        .eq("user_id", user.id)
        .eq("post_id", post.id)
        .maybeSingle()

      return {
        ...post,
        has_liked: !!like,
      }
    }),
  )

  const getRoleBadge = (role: string) => {
    if (role === "head_admin") return { label: "Head Admin", variant: "destructive" as const }
    if (role === "admin") return { label: "Admin", variant: "default" as const }
    return null
  }

  const getTierBadge = (tier: string) => {
    if (tier === "master") return { label: "Master", color: "bg-purple-500" }
    if (tier === "accentia") return { label: "Accentia", color: "bg-blue-500" }
    if (tier === "basic") return { label: "Basic", color: "bg-gray-500" }
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold">Comunidade Flowency</h1>
          <p className="mt-2 font-mono text-muted-foreground">
            Compartilhe sua jornada e conecte-se com outros learners
          </p>
        </div>

        <CreatePostForm userId={user.id} />

        <div className="mt-8 space-y-4">
          {postsWithLikes.map((post) => {
            const roleBadge = getRoleBadge(post.profile?.role || "student")
            const tierBadge = getTierBadge(post.profile?.subscription_tier || "basic")

            return (
              <Card key={post.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Link href={`/dashboard/profile/${post.user_id}`}>
                        <Avatar>
                          <AvatarImage src={post.profile?.avatar_url || ""} />
                          <AvatarFallback className="font-mono">
                            {post.profile?.full_name?.charAt(0) || "?"}
                          </AvatarFallback>
                        </Avatar>
                      </Link>
                      <div>
                        <Link href={`/dashboard/profile/${post.user_id}`}>
                          <p className="font-serif font-semibold hover:underline">
                            {post.profile?.full_name || "Usuário"}
                          </p>
                        </Link>
                        <div className="flex items-center gap-2 mt-1">
                          <p className="font-mono text-xs text-muted-foreground">Nível {post.profile?.level || 1}</p>
                          {roleBadge && (
                            <Badge variant={roleBadge.variant} className="font-mono text-[10px]">
                              {roleBadge.label}
                            </Badge>
                          )}
                          {tierBadge && (
                            <Badge className={`font-mono text-[10px] text-white ${tierBadge.color}`}>
                              {tierBadge.label}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <p className="font-mono text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(post.created_at), { addSuffix: true, locale: ptBR })}
                    </p>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="font-mono text-sm whitespace-pre-wrap">{post.content}</p>
                  {post.media_urls && post.media_urls.length > 0 && (
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      {post.media_urls.map((url: string, idx: number) => (
                        <img
                          key={idx}
                          src={url || "/placeholder.svg"}
                          alt=""
                          className="rounded-lg w-full h-48 object-cover"
                        />
                      ))}
                    </div>
                  )}
                </CardContent>
                <CardFooter className="flex items-center gap-4">
                  <form action={`/dashboard/community/like/${post.id}`} method="POST">
                    <Button variant="ghost" size="sm" className="font-mono text-xs" type="submit">
                      <Heart className={`mr-1 h-4 w-4 ${post.has_liked ? "fill-red-500 text-red-500" : ""}`} />
                      {post.likes_count}
                    </Button>
                  </form>
                  <Link href={`/dashboard/community/post/${post.id}`}>
                    <Button variant="ghost" size="sm" className="font-mono text-xs">
                      <MessageCircle className="mr-1 h-4 w-4" />
                      {post.comments_count}
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            )
          })}

          {(!posts || posts.length === 0) && (
            <Card className="p-12 text-center">
              <p className="font-mono text-muted-foreground">Nenhuma publicação ainda.</p>
              <p className="font-mono text-sm text-muted-foreground mt-2">Seja o primeiro a compartilhar!</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
