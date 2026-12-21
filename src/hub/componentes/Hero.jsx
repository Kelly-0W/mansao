export default function Hero({ jogo, aoJogar, aoVerBiblioteca }) {
  return (
    <header className="hero">
      <div className="hero-texto">
        <h1>{jogo.nome}</h1>
        <p className="hero-desc">{jogo.descricaoLonga}</p>

        <div className="hero-meta" aria-label="Detalhes do jogo">
          <span>{jogo.genero}</span>
          <span>{jogo.jogadores}</span>
          <span>Salas online</span>
        </div>

        <div className="hero-acoes">
          <a
            className="botao-principal"
            href={jogo.rota || '#'}
            onClick={(e) => {
              e.preventDefault()
              aoJogar()
            }}
          >
            Jogar agora
          </a>
          <button className="botao-fantasma" onClick={aoVerBiblioteca}>
            Ver biblioteca
          </button>
        </div>
      </div>
    </header>
  )
}
