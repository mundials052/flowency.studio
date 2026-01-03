"use client"

import { useState } from "react"
import { Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { createBrowserClient } from "@/lib/supabase/client"

export function LikeButton({ postId, initialLikes }: { postId: string; initialLikes: number }) {
  const [likes, setLikes] = useState(initialLikes)
  const [isLiked, setIsLiked] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleLike = async () => {
    setIsLoading(true)
    const supabase = createBrowserClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    if (isLiked) {
      // Unlike
      await supabase.from("post_likes").delete().eq("post_id", postId).eq("user_id", user.id)
      setLikes(likes - 1)
      setIsLiked(false)
    } else {
      // Like
      await supabase.from("post_likes").insert({ post_id: postId, user_id: user.id })
      setLikes(likes + 1)
      setIsLiked(true)
    }

    setIsLoading(false)
  }

  return (
    <Button variant="ghost" size="sm" className="gap-2 font-mono text-xs" onClick={handleLike} disabled={isLoading}>
      <Heart className={`size-4 ${isLiked ? "fill-red-500 text-red-500" : ""}`} />
      {likes}
    </Button>
  )
}
