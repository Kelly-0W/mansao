import { useState } from 'react'

export default function Configuracoes() {
  const [tema, setTema] = useState('Claro')
  const [sons, setSons] = useState(true)
  const [animacoes, setAnimacoes] = useState(true)

  return (
    <section className="pagina ativa" aria-label="Configurações">
      <div className="cabecalho-pagina">
        <h1>Configurações</h1>
        <p>Ajuste o hub do seu jeito.</p>
      </div>

      <div className="painel">
        <div className="linha-config">
          <div>
            <strong>Tema</strong>
            <p>Claro, como uma biblioteca ao entardecer.</p>
          </div>
          <div className="segmentado" role="group" aria-label="Tema">
            {['Claro', 'Escuro'].map((opcao) => (
              <button
                key={opcao}
                className={tema === opcao ? 'ativo' : ''}
                onClick={() => setTema(opcao)}
              >
                {opcao}
              </button>
            ))}
          </div>
        </div>

        <div className="linha-config">
          <div>
            <strong>Sons do hub</strong>
            <p>Um clique suave ao navegar.</p>
          </div>
          <button
            className={'interruptor' + (sons ? ' ativo' : '')}
            aria-label="Sons do hub"
            aria-pressed={sons}
            onClick={() => setSons((v) => !v)}
          >
            <span />
          </button>
        </div>

        <div className="linha-config">
          <div>
            <strong>Animações</strong>
            <p>Transições entre páginas e cards.</p>
          </div>
          <button
            className={'interruptor' + (animacoes ? ' ativo' : '')}
            aria-label="Animações"
            aria-pressed={animacoes}
            onClick={() => setAnimacoes((v) => !v)}
          >
            <span />
          </button>
        </div>

        <div className="linha-config">
          <div>
            <strong>Conta</strong>
            <p>Entre para salvar seus jogos favoritos.</p>
          </div>
          <button className="botao-contorno">Entrar</button>
        </div>
      </div>
    </section>
  )
}
