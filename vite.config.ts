import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base를 상대 경로('./')로 두면 배포 경로가 무엇이든(예: GitHub Pages의
// https://<user>.github.io/<repo>/ , 또는 로컬 /shorts-viral-finder/) 자산 경로가 깨지지 않습니다.
// 저장소 이름이 바뀌어도 설정을 고칠 필요가 없습니다.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 5173,
    open: false,
  },
})
