export default function Sobre() {
  return (
    <section className="pagina ativa" aria-label="Sobre">
      <div className="cabecalho-pagina">
        <h1>Sobre</h1>
        <p>Um cantinho para vários jogos.</p>
      </div>

      <div className="painel sobre">
        <p>
          <strong>GameRoot</strong> é o compêndio de jogos da casa: cada jogo vive no seu
          canto, mas todos compartilham o mesmo site, o mesmo login e o mesmo carinho.
        </p>
        <p>
          Começou com <em>Meia-Noite na Mansão</em>, um mistério de detetive para jogar com
          os amigos. Novos mundos vão chegando devagar, como livros numa estante.
        </p>
        <div className="assinatura">
          <span className="versao">Hub · v1.0</span>
          <span aria-hidden="true">☕ ♥ 🎲</span>
        </div>
      </div>
    </section>
  )
}
