import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Backend Spring Boot (rodando separadamente em dev: ./mvnw spring-boot:run)
// changeOrigin é deixado em false (padrão) de propósito: o Spring Security gera
// redirects (/login -> /conta -> /painel) usando o Host da requisição recebida.
// Preservando o Host original (localhost:5173) esses redirects continuam
// apontando para o dev server do Vite em vez de "escapar" para localhost:8080.
const target = 'http://localhost:8080'
const proxyAll = { target }
// /login, /cadastro e /suporte/login servem o shell da SPA via GET (Vite cuida disso
// nativamente); só o POST (submissão do form) precisa ir para o backend.
const proxyPostOnly = {
  target,
  bypass(req) {
    if (req.method !== 'POST') return req.url
  },
}

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/login': proxyPostOnly,
      '/cadastro': proxyPostOnly,
      '/suporte/login': proxyPostOnly,
      '/logout': proxyAll,
      '/suporte/logout': proxyAll,
      '/conta': proxyAll,
      '/api': proxyAll,
      '/pedidos': proxyAll,
      '/agendamentos': proxyAll,
      '/pagamentos': proxyAll,
      '/uploads': proxyAll,
      '/suporte/chamados': proxyAll,
      '/suporte/painel-data': proxyAll,
      '/chamados': proxyAll,
      '/avaliacoes': proxyAll,
      '/servicos': proxyAll,
      '/prestadores': proxyAll,
      '/contratantes': proxyAll,
      '/usuarios': proxyAll,
    },
  },
  build: {
    outDir: '../src/main/resources/static',
    emptyOutDir: true,
  },
})
