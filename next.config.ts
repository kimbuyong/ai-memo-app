import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  transpilePackages: ['@uiw/react-md-editor', '@uiw/react-markdown-preview'],
  /** API Route에서 Node 전용 SDK가 웹 번들로 잘못 묶이면 런타임 오류가 날 수 있음 */
  serverExternalPackages: ['@google/genai'],
}

export default nextConfig
