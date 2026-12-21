import CardJogo from '../componentes/CardJogo.jsx'
import ContinueJogando from '../componentes/ContinueJogando.jsx'
import Hero from '../componentes/Hero.jsx'
import {
  IconeCaneca,
  IconeDado,
  IconeEstrela,
  IconeGamepadContorno,
} from '../icones.jsx'
import { jogoDestaque } from '../dados.js'

export default function Inicio({
  jogos,
  sessao,
  irPara,
  abrirJogo,
  abrirAdicionar,
  voltarSala,
  dispensarSessao,
}) {
  return (
    <section className="pagina ativa" aria-label="Início">
      <Hero
        jogo={jogoDestaque}
        aoJogar={() => abrirJogo(jogoDestaque)}
        aoVerBiblioteca={() => irPara('biblioteca')}
      />

      <ContinueJogando sessao={sessao} aoVoltar={voltarSala} aoDispensar={dispensarSessao} />

      <section className="secao" aria-labelledby="titulo-nossos-jogos">
        <div className="secao-cabecalho">
          <h2 id="titulo-nossos-jogos">
            <IconeEstrela className="estrela" />
            Nossos Jogos
          </h2>
          <button className="botao-ver" onClick={() => irPara('biblioteca')}>
            Ver todos os jogos <span aria-hidden="true">→</span>
          </button>
        </div>

        <div className="grade-jogos">
          {jogos.slice(0, 4).map((jogo) => (
            <CardJogo key={jogo.id} jogo={jogo} aoAbrir={abrirJogo} />
          ))}
          <button className="card-adicionar" onClick={abrirAdicionar}>
            <IconeGamepadContorno />
            <span>Adicionar Jogo</span>
          </button>
        </div>
      </section>

      <div className="banner-pronto">
        <IconeDado className="dado" />
        <div className="banner-texto">
          <h3>Pronto para começar?</h3>
          <p>Explore, jogue e aproveite bons momentos!</p>
        </div>
        <IconeCaneca className="caneca" />
      </div>
    </section>
  )
}
