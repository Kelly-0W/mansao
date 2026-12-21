export default function CardJogo({ jogo, aoAbrir }) {
  const conteudo = (
    <>
      <img src={jogo.capa} alt={`Capa de ${jogo.nome}`} />
      {jogo.status !== 'disponivel' && <span className="tag">Em breve</span>}
      <div className="corpo">
        <h3>{jogo.nome}</h3>
        <span className="seta" aria-hidden="true">›</span>
        {jogo.status === 'disponivel' && jogo.descricao && (
          <p className="card-desc">{jogo.descricao}</p>
        )}
      </div>
    </>
  )

  if (jogo.status !== 'disponivel') {
    return (
      <article className="card-jogo" data-disponivel="false">
        {conteudo}
      </article>
    )
  }

  return (
    <a
      className="card-jogo"
      href={jogo.rota || '#'}
      data-disponivel="true"
      onClick={(e) => {
        e.preventDefault()
        aoAbrir(jogo)
      }}
    >
      {conteudo}
    </a>
  )
}
