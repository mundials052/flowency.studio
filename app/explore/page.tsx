import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MessageCircle, Users } from "lucide-react"
import Link from "next/link"
import { LikeButton } from "@/components/like-button"
import { ShareButton } from "@/components/share-button"

export default async function ExplorePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  // Get posts from followed users and suggestions
  const { data: posts } = await supabase
    .from("user_posts")
    .select(
      `
      *,
      profile:user_id(id, username, full_name, email, avatar_url, subscription_tier),
      likes:post_likes(count),
      comments:post_comments(count)
    `,
    )
    .order("created_at", { ascending: false })
    .limit(20)

  // Get suggested users
  const { data: suggestedUsers } = await supabase
    .from("profiles")
    .select("id, username, full_name, email, avatar_url, bio, followers_count, subscription_tier")
    .neq("id", user.id)
    .limit(5)

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      {/* Feed */}
      <div className="space-y-6">
        <h1 className="text-3xl font-serif font-bold">Explorar</h1>

        {posts && posts.length > 0 ? (
          posts.map((post: any) => {
            const profile = post.profile
            const initials =
              profile?.full_name
                ?.split(" ")
                .map((n: string) => n[0])
                .join("")
                .toUpperCase() || profile?.email[0].toUpperCase()

            return (
              <Card key={post.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Link href={profile.username ? `/profile/@${profile.username}` : `/dashboard/profile/${profile.id}`} className="flex items-center gap-3">
                      <Avatar>
                        {profile.avatar_url && <AvatarImage src={profile.avatar_url || "/placeholder.svg"} />}
                        <AvatarFallback className="font-mono text-sm">{initials}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-serif font-semibold">{profile.full_name || "Usuário"}</p>
                        <p className="font-mono text-xs text-muted-foreground">
                          {new Date(post.created_at).toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                    </Link>
                    {profile.subscription_tier !== "basic" && (
                      <Badge className="font-mono text-xs">{profile.subscription_tier}</Badge>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="space-y-3">
                  <p className="font-mono text-sm leading-relaxed">{post.content}</p>
                  {post.image_url && (
                    <img
                      src={post.image_url || "/placeholder.svg"}
                      alt=""
                      className="w-full rounded-lg object-cover max-h-96"
                    />
                  )}
                </CardContent>

                <CardFooter className="flex items-center justify-between border-t pt-4">
                  <div className="flex items-center gap-4">
                    <LikeButton postId={post.id} initialLikes={post.likes_count || 0} />
                    <Button variant="ghost" size="sm" className="gap-2 font-mono text-xs">
                      <MessageCircle className="size-4" />
                      {post.comments_count || 0}
                    </Button>
                  </div>
                  <ShareButton postId={post.id} />
                </CardFooter>
              </Card>
            )
          })
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="font-mono text-sm text-muted-foreground">Nenhuma publicação ainda</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Sidebar: Suggested Users */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <h3 className="font-serif text-lg font-bold flex items-center gap-2">
              <Users className="size-5" />
              Sugestões para Você
            </h3>
          </CardHeader>
          <CardContent className="space-y-4">
            {suggestedUsers?.map((suggestedUser: any) => {
              const initials =
                suggestedUser.full_name
                  ?.split(" ")
                  .map((n: string) => n[0])
                  .join("")
                  .toUpperCase() || suggestedUser.email[0].toUpperCase()

              return (
                <div key={suggestedUser.id} className="flex items-center gap-3">
                  <Link href={suggestedUser.username ? `/profile/@${suggestedUser.username}` : `/dashboard/profile/${suggestedUser.id}`}>
                    <Avatar className="size-12">
                      {suggestedUser.avatar_url && <AvatarImage src={suggestedUser.avatar_url || "/placeholder.svg"} />}
                      <AvatarFallback className="font-mono text-sm">{initials}</AvatarFallback>
                    </Avatar>
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link href={suggestedUser.username ? `/profile/@${suggestedUser.username}` : `/dashboard/profile/${suggestedUser.id}`}>
                      <p className="font-serif text-sm font-semibold truncate hover:underline">
                        {suggestedUser.full_name || "Usuário"}
                      </p>
                    </Link>
                    <p className="font-mono text-xs text-muted-foreground truncate">{suggestedUser.bio || "..."}</p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {suggestedUser.followers_count || 0} seguidores
                    </p>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
