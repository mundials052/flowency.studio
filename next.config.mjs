/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'flowency.s3.sa-east-1.amazonaws.com',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'cdn.discordapp.com',
      },
      {
        protocol: 'https',
        hostname: 'graph.facebook.com',
      },
      {
        protocol: 'https',
        hostname: 'flowency.studio.app',
      },
      {
        protocol: 'https',
        hostname: 'flowencystudio.netlify.app',
      },
    ],
  },
  // Configuração para lidar com rotas dinâmicas em hospedagem estática
  trailingSlash: false,
  // Garante que as rotas dinâmicas sejam tratadas corretamente
  generateBuildId: () => 'build'
}

export default nextConfig
