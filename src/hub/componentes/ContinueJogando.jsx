import { IconeMarcador } from '../icones.jsx'

export default function ContinueJogando({ sessao, aoVoltar, aoDispensar }) {
  if (!sessao) return null

  return (
    <section className="secao secao-continuar" aria-labelledby="titulo-continuar">
      <div className="secao-cabecalho">
        <h2 id="titulo-continuar">
          <IconeMarcador className="estrela" />
          Continue jogando
        </h2>
      </div>

      <div className="continuar-card">
        <img src="/img/mansao/telas/capa.webp" alt="" />
        <div className="continuar-info">
          <strong>Meia-Noite na Mansão</strong>
          <span>Sala {sessao.codigo} · sessão salva neste navegador</span>
        </div>
        <div className="continuar-acoes">
          <a
            className="botao-principal botao-pequeno"
            href="/jogo/meia-noite-na-mansao"
            onClick={(e) => {
              e.preventDefault()
              aoVoltar()
            }}
          >
            Voltar à sala
          </a>
          <button className="botao-fantasma botao-pequeno" onClick={aoDispensar}>
            Depois
          </button>
        </div>
      </div>
    </section>
  )
}
