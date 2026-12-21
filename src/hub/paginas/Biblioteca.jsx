import CardJogo from '../componentes/CardJogo.jsx'
import { IconeGamepadContorno } from '../icones.jsx'

export default function Biblioteca({ jogos, abrirJogo, abrirAdicionar }) {
  return (
    <section className="pagina ativa" aria-label="Biblioteca">
      <div className="cabecalho-pagina">
        <h1>Biblioteca</h1>
        <p>Todos os jogos do compêndio, em um só lugar.</p>
      </div>

      <div className="grade-jogos grade-completa">
        {jogos.map((jogo) => (
          <CardJogo key={jogo.id} jogo={jogo} aoAbrir={abrirJogo} />
        ))}
        <button className="card-adicionar" onClick={abrirAdicionar}>
          <IconeGamepadContorno />
          <span>Adicionar Jogo</span>
        </button>
      </div>
    </section>
  )
}
