import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6">
      <div className="w-full max-w-md">
        <Card>
          <CardHeader className="space-y-1">
            <CardTitle className="text-3xl font-serif">Verifique seu Email</CardTitle>
            <CardDescription className="font-mono text-sm">Obrigado por se cadastrar!</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground font-mono leading-relaxed">
              Enviamos um link de confirmação para seu email. Por favor, verifique sua caixa de entrada e clique no link
              para ativar sua conta antes de fazer login.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
