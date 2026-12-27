import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

// 미리보기 이미지는 전체 주소여야 메신저가 읽는다. 배포 주소는 Vercel이 빌드할 때 알려준다
function siteUrl(): Plugin {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL
  return {
    name: 'site-url',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => html.replaceAll('%SITE_URL%', host ? `https://${host}` : ''),
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), siteUrl()],
  server: {
    proxy: {
      // 개발 중 크레딧 요청은 백엔드 서버로 넘긴다
      '/api': 'http://localhost:8080',
    },
  },
})
