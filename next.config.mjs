/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: true,
  },
  images: {
    domains: ['flowency.s3.sa-east-1.amazonaws.com', 'lh3.googleusercontent.com', 'avatars.githubusercontent.com', 'cdn.discordapp.com', 'graph.facebook.com', 'flowency.studio.app', 'flowencystudio.netlify.app'],
  },
  // Configuração para lidar com rotas dinâmicas em hospedagem estática
  trailingSlash: false,
  // Garante que as rotas dinâmicas sejam tratadas corretamente
  generateBuildId: () => 'build'
}

export default nextConfig
