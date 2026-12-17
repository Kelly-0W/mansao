import { initializeApp } from 'firebase/app'
import { getDatabase, ref, onValue } from 'firebase/database'

async function pedir(caminho, token, corpo) {
  let r
  try {
    r = await fetch('/api/salas' + caminho, {
      method: corpo === undefined ? 'GET' : 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Token': token || '' },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    })
  } catch {
    throw new Error('Sem conexão. Confira a internet e tente de novo.')
  }
  const d = await r.json().catch(() => null)
  if (!r.ok || !d) throw new Error(d?.erro || 'O servidor não respondeu direito. Tente de novo.')
  return d
}

export const api = {
  criar: (nome) => pedir('', null, { nome }),
  entrar: (cod, nome) => pedir(`/${cod}/entrar`, null, { nome }),
  ver: (s) => pedir(`/${s.codigo}`, s.token),
  agir: (s, acao, corpo = {}) => pedir(`/${s.codigo}/${acao}`, s.token, corpo),
}

const url = import.meta.env.VITE_FIREBASE_DATABASE_URL
const db = url ? getDatabase(initializeApp({ databaseURL: url })) : null

// Chama fn sempre que algo mudar na sala. Retorna a função para parar.
export function escutar(codigo, fn) {
  const parar = db ? onValue(ref(db, `avisos/${codigo}`), fn) : () => {}
  const t = setInterval(fn, db ? 15000 : 2000)
  const voltou = () => document.visibilityState === 'visible' && fn()
  document.addEventListener('visibilitychange', voltou)
  return () => { parar(); clearInterval(t); document.removeEventListener('visibilitychange', voltou) }
}
