import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import Hub from './hub/Hub.jsx'
import './styles.css'

// O hub mora na raiz. A Mansão fica em /mansao (e em /jogo/meia-noite-na-mansao),
// além dos convites antigos, que chegam como /?sala=CODIGO.
const caminho = window.location.pathname
const parametros = new URLSearchParams(window.location.search)
const naMansao =
  caminho.startsWith('/mansao') ||
  caminho.startsWith('/jogo/meia-noite-na-mansao') ||
  parametros.has('sala')

createRoot(document.getElementById('root')).render(naMansao ? <App /> : <Hub />)
