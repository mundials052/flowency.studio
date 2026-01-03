"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { UserPlus, UserMinus, Loader2 } from "lucide-react"

interface FollowButtonProps {
  currentUserId: string
  targetUserId: string
}

interface Profile {
  username: string | null
}

export function FollowButton({ currentUserId, targetUserId }: FollowButtonProps) {
  const [isFollowing, setIsFollowing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [targetUsername, setTargetUsername] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    checkFollowStatus()
    fetchTargetUsername()
  }, [])

  async function fetchTargetUsername() {
    const { data } = await supabase
      .from("profiles")
      .select("username")
      .eq("id", targetUserId)
      .single<Profile>()
    
    if (data?.username) {
      setTargetUsername(data.username)
    }
  }

  async function checkFollowStatus() {
    const { data } = await supabase
      .from("user_follows")
      .select("id")
      .eq("follower_id", currentUserId)
      .eq("following_id", targetUserId)
      .maybeSingle()

    setIsFollowing(!!data)
    setLoading(false)
  }

  async function handleFollow() {
    setActionLoading(true)

    if (isFollowing) {
      // Unfollow
      const { error } = await supabase
        .from("user_follows")
        .delete()
        .eq("follower_id", currentUserId)
        .eq("following_id", targetUserId)

      if (!error) {
        setIsFollowing(false)
      }
    } else {
      // Follow
      const { error } = await supabase.from("user_follows").insert({
        follower_id: currentUserId,
        following_id: targetUserId,
      })

      if (!error) {
        setIsFollowing(true)
      }
    }

    setActionLoading(false)
  }

  if (loading) {
    return (
      <Button variant="outline" size="sm" disabled className="font-mono text-sm bg-transparent">
        <Loader2 className="size-4 animate-spin" />
      </Button>
    )
  }

  return (
    <Button
      variant={isFollowing ? "outline" : "default"}
      size="sm"
      onClick={handleFollow}
      disabled={actionLoading}
      className="font-mono text-sm gap-2"
    >
      {actionLoading ? (
        <Loader2 className="size-4 animate-spin" />
      ) : isFollowing ? (
        <>
          <UserMinus className="size-4" />
          Deixar de Seguir
        </>
      ) : (
        <>
          <UserPlus className="size-4" />
          Seguir
        </>
      )}
    </Button>
  )
}
