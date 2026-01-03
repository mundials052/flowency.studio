"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Upload, Save, X } from "lucide-react"
import { toast } from "sonner"

interface SiteSetting {
  setting_key: string;
  setting_value: string | null;
  description: string;
}

export function SiteSettingsForm({ initialSettings }: { initialSettings: SiteSetting[] }) {
  const supabase = createClient()
  const [settings, setSettings] = useState<Record<string, string>>(() => {
    const settingsMap: Record<string, string> = {}
    initialSettings.forEach(setting => {
      settingsMap[setting.setting_key] = setting.setting_value || ''
    })
    // Adiciona valores padrão para as novas configurações se não existirem
    if (!settingsMap['instagram_icon_url']) settingsMap['instagram_icon_url'] = ''
    if (!settingsMap['tiktok_icon_url']) settingsMap['tiktok_icon_url'] = ''
    if (!settingsMap['default_social_icon_url']) settingsMap['default_social_icon_url'] = ''
    return settingsMap
  })
  const [isSaving, setIsSaving] = useState(false)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [faviconPreview, setFaviconPreview] = useState<string | null>(null)

  const handleSettingChange = (key: string, value: string) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, settingKey: string) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validar tipo de arquivo
    if (!file.type.startsWith('image/')) {
      toast.error('Por favor, selecione um arquivo de imagem válido')
      return
    }

    // Validar tamanho (máximo 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('A imagem deve ter menos de 2MB')
      return
    }

    // Criar preview
    const reader = new FileReader()
    reader.onloadend = () => {
      if (settingKey === 'logo_url') {
        setLogoPreview(reader.result as string)
      } else if (settingKey === 'favicon_url') {
        setFaviconPreview(reader.result as string)
      }
    }
    reader.readAsDataURL(file)

    // Fazer upload para algum serviço (aqui você pode implementar o upload para o Supabase Storage ou outro serviço)
    // Por enquanto, vamos apenas atualizar o campo com a URL do arquivo local
    handleSettingChange(settingKey, URL.createObjectURL(file))
  }

  const removeImage = (settingKey: string) => {
    handleSettingChange(settingKey, '')
    if (settingKey === 'logo_url') {
      setLogoPreview(null)
    } else if (settingKey === 'favicon_url') {
      setFaviconPreview(null)
    }
  }

  const saveSettings = async () => {
    setIsSaving(true)
    try {
      // Salvar as configurações no banco de dados
      for (const [key, value] of Object.entries(settings)) {
        const { error } = await supabase
          .from('site_settings')
          .upsert({
            setting_key: key,
            setting_value: value,
            description: initialSettings.find(s => s.setting_key === key)?.description || ''
          }, { onConflict: 'setting_key' })

        if (error) {
          throw error
        }
      }

      toast.success('Configurações salvas com sucesso!')
    } catch (error) {
      console.error('Erro ao salvar configurações:', error)
      toast.error('Erro ao salvar configurações')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Configurações de Logo */}
      <Card>
        <CardHeader>
          <CardTitle className="font-serif">Logo do Site</CardTitle>
          <CardDescription className="font-mono text-sm">
            Configure a logo que aparece em todo o site
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-center mb-4">
            <div className="bg-muted rounded-lg p-4 flex items-center justify-center h-32 w-full">
              {settings.logo_url || logoPreview ? (
                <img 
                  src={logoPreview || settings.logo_url} 
                  alt="Logo Preview" 
                  className="max-h-24 max-w-full object-contain"
                />
              ) : (
                <span className="text-muted-foreground font-mono">Visualização da Logo</span>
              )}
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="logo-url" className="font-mono">URL da Logo</Label>
            <div className="flex gap-2">
              <Input 
                id="logo-url" 
                type="url" 
                value={settings.logo_url || ''}
                onChange={(e) => handleSettingChange('logo_url', e.target.value)}
                placeholder="https://exemplo.com/logo.png" 
                className="font-mono"
              />
              {settings.logo_url && (
                <Button 
                  type="button" 
                  size="sm" 
                  variant="outline" 
                  className="gap-2 font-mono"
                  onClick={() => removeImage('logo_url')}
                >
                  <X className="size-4" />
                  Remover
                </Button>
              )}
            </div>
            <p className="text-xs text-muted-foreground font-mono">
              Insira a URL completa da imagem da logo
            </p>
          </div>
          
          <div className="space-y-2">
            <Label className="font-mono">Fazer Upload</Label>
            <div className="flex items-center gap-2">
              <Input 
                id="logo-upload" 
                type="file" 
                accept="image/*"
                className="font-mono"
                onChange={(e) => handleFileUpload(e, 'logo_url')}
              />
              <Button type="button" size="sm" variant="outline" className="gap-2 font-mono">
                <Upload className="size-4" />
                Enviar
              </Button>
            </div>
            <p className="text-xs text-muted-foreground font-mono">
              Ou faça upload de uma nova imagem
            </p>
          </div>
        </CardContent>
      </Card>
      
      {/* Configurações de Favicon */}
      <Card>
        <CardHeader>
          <CardTitle className="font-serif">Favicon</CardTitle>
          <CardDescription className="font-mono text-sm">
            Configure o favicon do site (ícone que aparece na aba do navegador)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-center mb-4">
            <div className="bg-muted rounded-lg p-4 flex items-center justify-center h-32 w-full">
              {settings.favicon_url || faviconPreview ? (
                <img 
                  src={faviconPreview || settings.favicon_url} 
                  alt="Favicon Preview" 
                  className="w-16 h-16 object-contain"
                />
              ) : (
                <span className="text-muted-foreground font-mono">Visualização do Favicon</span>
              )}
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="favicon-url" className="font-mono">URL do Favicon</Label>
            <div className="flex gap-2">
              <Input 
                id="favicon-url" 
                type="url" 
                value={settings.favicon_url || ''}
                onChange={(e) => handleSettingChange('favicon_url', e.target.value)}
                placeholder="https://exemplo.com/favicon.png" 
                className="font-mono"
              />
              {settings.favicon_url && (
                <Button 
                  type="button" 
                  size="sm" 
                  variant="outline" 
                  className="gap-2 font-mono"
                  onClick={() => removeImage('favicon_url')}
                >
                  <X className="size-4" />
                  Remover
                </Button>
              )}
            </div>
            <p className="text-xs text-muted-foreground font-mono">
              Insira a URL completa da imagem do favicon (recomendado: 16x16 ou 32x32 pixels)
            </p>
          </div>
          
          <div className="space-y-2">
            <Label className="font-mono">Fazer Upload</Label>
            <div className="flex items-center gap-2">
              <Input 
                id="favicon-upload" 
                type="file" 
                accept="image/*"
                className="font-mono"
                onChange={(e) => handleFileUpload(e, 'favicon_url')}
              />
              <Button type="button" size="sm" variant="outline" className="gap-2 font-mono">
                <Upload className="size-4" />
                Enviar
              </Button>
            </div>
            <p className="text-xs text-muted-foreground font-mono">
              Ou faça upload de um novo favicon
            </p>
          </div>
        </CardContent>
      </Card>
      
      {/* Outras Configurações */}
      <Card>
        <CardHeader>
          <CardTitle className="font-serif">Outras Configurações</CardTitle>
          <CardDescription className="font-mono text-sm">
            Outras configurações gerais do site
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="site-name" className="font-mono">Nome do Site</Label>
            <Input 
              id="site-name" 
              value={settings.site_name || ''}
              onChange={(e) => handleSettingChange('site_name', e.target.value)}
              className="font-mono"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="site-description" className="font-mono">Descrição do Site</Label>
            <Input 
              id="site-description" 
              value={settings.site_description || ''}
              onChange={(e) => handleSettingChange('site_description', e.target.value)}
              className="font-mono"
            />
          </div>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="instagram-icon-url" className="font-mono">Ícone do Instagram</Label>
              <Input 
                id="instagram-icon-url" 
                type="url" 
                value={settings.instagram_icon_url || ''}
                onChange={(e) => handleSettingChange('instagram_icon_url', e.target.value)}
                placeholder="https://exemplo.com/instagram-icon.png" 
                className="font-mono"
              />
              <p className="text-xs text-muted-foreground font-mono">
                URL do ícone para o Instagram nos perfis de usuário
              </p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="tiktok-icon-url" className="font-mono">Ícone do TikTok</Label>
              <Input 
                id="tiktok-icon-url" 
                type="url" 
                value={settings.tiktok_icon_url || ''}
                onChange={(e) => handleSettingChange('tiktok_icon_url', e.target.value)}
                placeholder="https://exemplo.com/tiktok-icon.png" 
                className="font-mono"
              />
              <p className="text-xs text-muted-foreground font-mono">
                URL do ícone para o TikTok nos perfis de usuário
              </p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="default-social-icon-url" className="font-mono">Ícone Padrão para Redes Sociais</Label>
              <Input 
                id="default-social-icon-url" 
                type="url" 
                value={settings.default_social_icon_url || ''}
                onChange={(e) => handleSettingChange('default_social_icon_url', e.target.value)}
                placeholder="https://exemplo.com/default-social-icon.png" 
                className="font-mono"
              />
              <p className="text-xs text-muted-foreground font-mono">
                URL do ícone padrão para outras redes sociais nos perfis de usuário
              </p>
            </div>
            
            <Button 
              onClick={saveSettings} 
              className="gap-2 font-mono mt-4" 
              disabled={isSaving}
            >
              <Save className="size-4" />
              {isSaving ? 'Salvando...' : 'Salvar Configurações'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}