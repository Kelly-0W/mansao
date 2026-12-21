import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import Hub from './hub/Hub.jsx'
import JogoPanela from './jogos/panela-em-jogo/Jogo.jsx'
import './styles.css'

// O hub mora na raiz. Cada jogo tem sua rota:
// - /mansao (e /jogo/meia-noite-na-mansao): Meia-Noite na Mansão
// - /jogo/panela-em-jogo: Panela em Jogo
// Convites antigos da Mansão chegam como /?sala=CODIGO.
const caminho = window.location.pathname
const parametros = new URLSearchParams(window.location.search)
const naMansao =
  caminho.startsWith('/mansao') ||
  caminho.startsWith('/jogo/meia-noite-na-mansao') ||
  // convites antigos da Mansão: /?sala=CODIGO (só na raiz)
  (caminho === '/' && parametros.has('sala'))
const naPanela = caminho.startsWith('/jogo/panela-em-jogo')

createRoot(document.getElementById('root')).render(
  naMansao ? <App /> : naPanela ? <JogoPanela /> : <Hub />,
)
