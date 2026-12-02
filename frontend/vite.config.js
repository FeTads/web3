import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

const VARIAVEIS_PUBLICAS = [
  'API_URL',
  'GOOGLE_CLIENT_ID',
  'UPLOAD_TAMANHO_MAXIMO_MB',
  'SENHA_TAMANHO_MINIMO',
  'BIO_TAMANHO_MAXIMO',
  'PUBLICACAO_TAMANHO_MAXIMO',
  'COMENTARIO_TAMANHO_MAXIMO',
]

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '..', '')

  const define = Object.fromEntries(
    VARIAVEIS_PUBLICAS.map((nome) => [`import.meta.env.${nome}`, JSON.stringify(env[nome] ?? '')])
  )

  return {
    plugins: [react()],
    define,
  }
})
