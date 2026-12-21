import { useEffect, useState } from 'react'
import './hub.css'
import Aviso from './componentes/Aviso.jsx'
import BarraLateral from './componentes/BarraLateral.jsx'
import ModalAdicionar from './componentes/ModalAdicionar.jsx'
import NavInferior from './componentes/NavInferior.jsx'
import TopoMobile from './componentes/TopoMobile.jsx'
import { jogosIniciais } from './dados.js'
import Biblioteca from './paginas/Biblioteca.jsx'
import Configuracoes from './paginas/Configuracoes.jsx'
import Inicio from './paginas/Inicio.jsx'
import Sobre from './paginas/Sobre.jsx'

const ROTA_MANSAO = '/jogo/meia-noite-na-mansao'

function lerSessao() {
  try {
    const s = JSON.parse(localStorage.getItem('mansao'))
    return s && s.codigo ? s : null
  } catch {
    return null
  }
}

export default function Hub() {
  const [pagina, setPagina] = useState('inicio')
  const [menuAberto, setMenuAberto] = useState(false)
  const [jogos, setJogos] = useState(jogosIniciais)
  const [modalAberto, setModalAberto] = useState(false)
  const [aviso, setAviso] = useState('')
  const [sessao] = useState(lerSessao)
  const [sessaoVisivel, setSessaoVisivel] = useState(true)

  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(''), 2600)
    return () => clearTimeout(t)
  }, [aviso])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [pagina])

  function irPara(destino) {
    setPagina(destino)
    setMenuAberto(false)
  }

  function abrirJogo(jogo) {
    if (jogo.rota) window.location.assign(jogo.rota)
    else setAviso('Este jogo ainda não tem uma página.')
  }

  function adicionarJogo({ nome, capa }) {
    setJogos((atuais) => [
      ...atuais,
      {
        id: `novo-${Date.now()}`,
        nome,
        descricao: 'Adicionado ao protótipo do hub.',
        capa: capa || '/img/mansao/locais/hall.webp',
        rota: null,
        status: 'disponivel',
        genero: 'Novo',
        jogadores: '—',
        ordem: atuais.length + 1,
      },
    ])
    setModalAberto(false)
    setAviso(`${nome} adicionado à estante!`)
  }

  return (
    <div className="hub">
      <div className="cenario" aria-hidden="true" />

      <div className="app">
        <BarraLateral pagina={pagina} irPara={irPara} aberta={menuAberto} />
        <div
          className={'overlay-menu' + (menuAberto ? ' visivel' : '')}
          onClick={() => setMenuAberto(false)}
          aria-hidden="true"
        />

        <main className="conteudo">
          <TopoMobile aoAbrirMenu={() => setMenuAberto(true)} />

          {pagina === 'inicio' && (
            <Inicio
              jogos={jogos}
              sessao={sessaoVisivel ? sessao : null}
              irPara={irPara}
              abrirJogo={abrirJogo}
              abrirAdicionar={() => setModalAberto(true)}
              voltarSala={() => window.location.assign(ROTA_MANSAO)}
              dispensarSessao={() => setSessaoVisivel(false)}
            />
          )}
          {pagina === 'biblioteca' && (
            <Biblioteca
              jogos={jogos}
              abrirJogo={abrirJogo}
              abrirAdicionar={() => setModalAberto(true)}
            />
          )}
          {pagina === 'config' && <Configuracoes />}
          {pagina === 'sobre' && <Sobre />}
        </main>
      </div>

      <NavInferior pagina={pagina} irPara={irPara} />
      <Aviso texto={aviso} />
      <ModalAdicionar
        aberto={modalAberto}
        aoFechar={() => setModalAberto(false)}
        aoAdicionar={adicionarJogo}
      />
    </div>
  )
}
