"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ArrowLeft, Loader2 } from "lucide-react"
import Link from "next/link"

export default function EditProfilePage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [fullName, setFullName] = useState("")
  const [bio, setBio] = useState("")
  const [avatarUrl, setAvatarUrl] = useState("")
  const [email, setEmail] = useState("")
  const [profileHeaderUrl, setProfileHeaderUrl] = useState("")
  const [profileLink, setProfileLink] = useState("")
  const [profileLinkIcon, setProfileLinkIcon] = useState("🔗")
  const [customLocation, setCustomLocation] = useState("")
  const [textSelectionColor, setTextSelectionColor] = useState("#7fd9cb")
  const [preferredPlatforms, setPreferredPlatforms] = useState<string[]>([])
  const [platforms, setPlatforms] = useState<any[]>([])
  const [username, setUsername] = useState("")
  const [instagramUrl, setInstagramUrl] = useState("")
  const [tiktokUrl, setTiktokUrl] = useState("")
  const [otherSocialUrl, setOtherSocialUrl] = useState("")
  const [otherSocialIconUrl, setOtherSocialIconUrl] = useState("")

  useEffect(() => {
    loadProfile()
    loadPlatforms()
  }, [])

  async function loadPlatforms() {
    const { data } = await supabase.from("platforms").select("*").order("name")
    if (data) setPlatforms(data)
  }

  async function loadProfile() {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      router.push("/auth/login")
      return
    }

    const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

    if (profile) {
      setFullName(profile.full_name || "")
      setBio(profile.bio || "")
      setAvatarUrl(profile.avatar_url || "")
      setEmail(profile.email || "")
      setProfileHeaderUrl(profile.profile_header_url || "")
      setProfileLink(profile.profile_link || "")
      setProfileLinkIcon(profile.profile_link_icon || "🔗")
      setCustomLocation(profile.custom_location || "")
      setTextSelectionColor(profile.text_selection_color || "#7fd9cb")
      setPreferredPlatforms(profile.preferred_platforms || [])
      setUsername(profile.username || "")
      setInstagramUrl(profile.instagram_url || "")
      setTiktokUrl(profile.tiktok_url || "")
      setOtherSocialUrl(profile.other_social_url || "")
      setOtherSocialIconUrl(profile.other_social_icon_url || "")
    }
    setLoading(false)
  }

  async function handleSave() {
    setSaving(true)
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: fullName,
        bio: bio,
        avatar_url: avatarUrl,
        profile_header_url: profileHeaderUrl,
        profile_link: profileLink,
        profile_link_icon: profileLinkIcon,
        custom_location: customLocation,
        text_selection_color: textSelectionColor,
        preferred_platforms: preferredPlatforms,
        username: username,
        instagram_url: instagramUrl,
        tiktok_url: tiktokUrl,
        other_social_url: otherSocialUrl,
        other_social_icon_url: otherSocialIconUrl,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id)

    setSaving(false)

    if (!error) {
      router.push("/dashboard/profile")
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    )
  }

  const initials =
    fullName
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase() ||
    email[0]?.toUpperCase() ||
    "?"

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-8 max-w-3xl">
        <div className="mb-6">
          <Link href="/dashboard/profile">
            <Button variant="ghost" size="sm" className="gap-2 font-mono text-sm mb-4">
              <ArrowLeft className="size-4" />
              Voltar ao Perfil
            </Button>
          </Link>
          <h1 className="text-4xl font-serif font-bold">Editar Perfil</h1>
          <p className="mt-2 font-mono text-muted-foreground">Atualize suas informações pessoais</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="font-serif">Informações do Perfil</CardTitle>
            <CardDescription className="font-mono text-sm">
              Essas informações serão visíveis no ranking e para outros usuários
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Avatar */}
            <div>
              <Label className="font-mono text-sm mb-2 block">Foto de Perfil</Label>
              <div className="flex items-center gap-4">
                <Avatar className="size-20">
                  {avatarUrl && <AvatarImage src={avatarUrl || "/placeholder.svg"} />}
                  <AvatarFallback className="text-xl font-mono">{initials}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <Input
                    type="url"
                    placeholder="URL da imagem (ex: https://...)"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    className="font-mono text-sm"
                  />
                  <p className="mt-1 font-mono text-xs text-muted-foreground">Cole o link de uma imagem da internet</p>
                </div>
              </div>
            </div>

            {/* Email (read-only) */}
            <div>
              <Label className="font-mono text-sm">Email</Label>
              <Input type="email" value={email} disabled className="font-mono text-sm mt-1" />
              <p className="mt-1 font-mono text-xs text-muted-foreground">O email não pode ser alterado</p>
            </div>

            {/* Full Name */}
            <div>
              <Label className="font-mono text-sm">Nome Completo</Label>
              <Input
                type="text"
                placeholder="Seu nome completo"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="font-mono text-sm mt-1"
              />
            </div>

            {/* Bio */}
            <div>
              <Label className="font-mono text-sm">Bio</Label>
              <Textarea
                placeholder="Conte um pouco sobre você e suas motivações para aprender idiomas..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="font-mono text-sm mt-1 min-h-[120px]"
                maxLength={500}
              />
              <p className="mt-1 font-mono text-xs text-muted-foreground">{bio.length}/500 caracteres</p>
            </div>

            <div>
              <Label className="font-mono text-sm">Imagem de Capa do Perfil</Label>
              <Input
                type="url"
                placeholder="URL da imagem de capa (ex: https://...)"
                value={profileHeaderUrl}
                onChange={(e) => setProfileHeaderUrl(e.target.value)}
                className="font-mono text-sm mt-1"
              />
              <p className="mt-1 font-mono text-xs text-muted-foreground">Imagem que aparece no topo do seu perfil</p>
            </div>

            <div>
              <Label className="font-mono text-sm">Link Pessoal</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  type="text"
                  placeholder="Emoji/Ícone (ex: 🌐, 💼, 🎵)"
                  value={profileLinkIcon}
                  onChange={(e) => setProfileLinkIcon(e.target.value)}
                  className="font-mono text-sm w-24"
                  maxLength={2}
                />
                <Input
                  type="url"
                  placeholder="https://seu-site.com"
                  value={profileLink}
                  onChange={(e) => setProfileLink(e.target.value)}
                  className="font-mono text-sm flex-1"
                />
              </div>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                Adicione um link personalizado com um ícone brilhante
              </p>
            </div>

            <div>
              <Label className="font-mono text-sm">Localização</Label>
              <Input
                type="text"
                placeholder="Onde você mora (ex: São Paulo, Brasil ou Narnia)"
                value={customLocation}
                onChange={(e) => setCustomLocation(e.target.value)}
                className="font-mono text-sm mt-1"
              />
              <p className="mt-1 font-mono text-xs text-muted-foreground">Seja criativo! Pode colocar qualquer local</p>
            </div>

            <div>
              <Label className="font-mono text-sm">Cor de Seleção de Texto</Label>
              <div className="flex gap-3 mt-1">
                <input
                  type="color"
                  value={textSelectionColor}
                  onChange={(e) => setTextSelectionColor(e.target.value)}
                  className="h-10 w-20 cursor-pointer rounded border"
                />
                <Input
                  type="text"
                  value={textSelectionColor}
                  onChange={(e) => setTextSelectionColor(e.target.value)}
                  className="font-mono text-sm flex-1"
                  placeholder="#7fd9cb"
                />
              </div>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                Cor que aparece quando você seleciona texto no seu perfil
              </p>
            </div>

            <div>
              <Label className="font-mono text-sm">Nome de Usuário</Label>
              <Input
                type="text"
                placeholder="Seu nome de usuário único"
                value={username}
                onChange={(e) => {
                  const value = e.target.value;
                  // Validação em tempo real
                  if (value.length <= 20 && !value.includes(' ')) {
                    setUsername(value);
                  }
                }}
                className="font-mono text-sm mt-1"
                maxLength={20}
              />
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                Nome único (máx. 20 caracteres, sem espaços)
              </p>
            </div>

            <div>
              <Label className="font-mono text-sm">Instagram</Label>
              <Input
                type="url"
                placeholder="https://instagram.com/seu_perfil"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                className="font-mono text-sm mt-1"
              />
            </div>

            <div>
              <Label className="font-mono text-sm">TikTok</Label>
              <Input
                type="url"
                placeholder="https://tiktok.com/@seu_perfil"
                value={tiktokUrl}
                onChange={(e) => setTiktokUrl(e.target.value)}
                className="font-mono text-sm mt-1"
              />
            </div>

            <div>
              <Label className="font-mono text-sm">Outra Rede Social</Label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <Input
                  type="url"
                  placeholder="URL da rede social"
                  value={otherSocialUrl}
                  onChange={(e) => setOtherSocialUrl(e.target.value)}
                  className="font-mono text-sm"
                />
                <Input
                  type="url"
                  placeholder="URL do ícone"
                  value={otherSocialIconUrl}
                  onChange={(e) => setOtherSocialIconUrl(e.target.value)}
                  className="font-mono text-sm"
                />
              </div>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                Adicione uma outra rede social com seu ícone personalizado
              </p>
            </div>

            <div>
              <Label className="font-mono text-sm">Plataformas Preferidas</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                {platforms.map((platform) => (
                  <label key={platform.id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={preferredPlatforms.includes(platform.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setPreferredPlatforms([...preferredPlatforms, platform.id])
                        } else {
                          setPreferredPlatforms(preferredPlatforms.filter((id) => id !== platform.id))
                        }
                      }}
                      className="rounded"
                    />
                    <span className="font-mono text-xs">{platform.name}</span>
                  </label>
                ))}
              </div>
              <p className="mt-2 font-mono text-xs text-muted-foreground">
                Selecione onde você prefere consumir conteúdo
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button onClick={handleSave} disabled={saving} className="font-mono">
                {saving && <Loader2 className="mr-2 size-4 animate-spin" />}
                {saving ? "Salvando..." : "Salvar Alterações"}
              </Button>
              <Link href="/dashboard/profile">
                <Button variant="outline" className="font-mono bg-transparent">
                  Cancelar
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
