import { useState } from 'react'
import './jogo.css'
import {
  CARTA,
  CONJUNTOS,
  NIVEIS,
  PREPARO_POR_ID,
  RECEITA_POR_ID,
  pontosDaReceita,
} from './conteudo.js'
import * as M from './motor.js'
import CartaImagem from './CartaImagem.jsx'

const TAGS = {
  brasil: 'brasileira',
  italiana: 'italiana',
  japonesa: 'japonesa',
  chinesa: 'chinesa',
  coreana: 'coreana',
  'fast-food': 'fast-food',
  fruta: 'de fruta',
}

function Custo({ custo }) {
  return (
    <span className="custo" aria-label="Custo">
      {custo.map((t, i) => (
        <span key={i} title={CARTA[t]?.nome || t}>
          {CARTA[t]?.emoji || '·'} {CARTA[t]?.nome || t}
        </span>
      ))}
    </span>
  )
}

function CartaReceita({ inst, jogador, acoes, aoComprar }) {
  const r = RECEITA_POR_ID[inst.tipo]
  const pode = acoes > 0 && M.podePagar(jogador.mao, r.custo)
  return (
    <article className={'carta carta-receita' + (pode ? ' compravel' : '')}>
      <div className="carta-arte">
        <CartaImagem pasta="receitas" id={r.id} emoji={r.emoji} alt={r.nome} />
        <span className="nivel">{NIVEIS[r.nivel].nome}</span>
      </div>
      <h4>{r.nome}</h4>
      <Custo custo={r.custo} />
      <div className="carta-rodape">
        <b>{pontosDaReceita(r)} pts</b>
        <button disabled={!pode} onClick={aoComprar}>Comprar</button>
      </div>
    </article>
  )
}

function CartaPreparo({ inst, jogador, acoes, aoComprar }) {
  const p = PREPARO_POR_ID[inst.tipo]
  const pode = acoes > 0 && M.podePagar(jogador.mao, p.custo)
  return (
    <article className={'carta carta-preparo' + (pode ? ' compravel' : '')}>
      <div className="carta-arte">
        <CartaImagem pasta="preparos" id={p.id} emoji={p.emoji} alt={p.nome} />
        <span className="nivel">Preparo</span>
      </div>
      <h4>{p.nome}</h4>
      <Custo custo={p.custo} />
      <div className="carta-rodape">
        <b>3 usos</b>
        <button disabled={!pode} onClick={aoComprar}>Comprar</button>
      </div>
    </article>
  )
}

function descreverSlot(slot) {
  if (slot.receita) return RECEITA_POR_ID[slot.receita].nome
  const partes = []
  if (slot.nivel) partes.push(NIVEIS[slot.nivel].nome)
  if (slot.tag) partes.push(TAGS[slot.tag] || slot.tag)
  return partes.join(' ') || 'carta'
}

export default function Jogo() {
  const [estado, setEstado] = useState(null)
  const [qtd, setQtd] = useState(2)
  const [nomes, setNomes] = useState([
    'Jogador 1', 'Jogador 2', 'Jogador 3', 'Jogador 4',
    'Jogador 5', 'Jogador 6', 'Jogador 7', 'Jogador 8',
  ])

  const [trocaAberta, setTrocaAberta] = useState(false)
  const [alvoTroca, setAlvoTroca] = useState(null)
  const [oferecidos, setOferecidos] = useState([])
  const [resposta, setResposta] = useState([])
  const [processarPrep, setProcessarPrep] = useState(null)
  const [descartes, setDescartes] = useState([])
  const [abaInfo, setAbaInfo] = useState('cozinha')
  const [cartaAberta, setCartaAberta] = useState(null)

  function comecar() {
    const lista = nomes.slice(0, qtd).map((n, i) => n.trim() || `Jogador ${i + 1}`)
    setEstado(M.criarPartida(lista))
  }

  function mudarNome(i, valor) {
    setNomes((atual) => atual.map((n, idx) => (idx === i ? valor : n)))
  }

  function alternar(lista, setLista, iid, limite) {
    setLista((atual) => {
      if (atual.includes(iid)) return atual.filter((x) => x !== iid)
      if (atual.length >= limite) return atual
      return [...atual, iid]
    })
  }

  if (!estado) {
    return (
      <div className="panela">
        <div className="panela-setup">
          <div className="setup-conteudo">
            <div className="setup-barra">
              <a className="voltar" href="/">← Voltar ao hub</a>
              <span className="setup-marca">
                <img src="/img/hub/logo.png" alt="" />
                GameRoot
              </span>
            </div>

            <div className="setup-folha">
              <div className="setup-titulo">
                <svg className="setup-utensilios" viewBox="0 0 180 72" aria-hidden="true">
                  <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <ellipse cx="42" cy="26" rx="9" ry="13" transform="rotate(-24 42 26)" fill="#e6d2a6" />
                    <path d="M49 36l14 24" />
                    <path d="M136 38c-7-9-7-20 0-26 7 6 7 17 0 26z" />
                    <path d="M136 12v26M130 18c4 3 8 3 12 0M129 25c5 3 9 3 14 0" />
                    <path d="M136 38v22" />
                  </g>
                  <g fill="#f3e5c6" stroke="#7a5a2e" strokeWidth="2" strokeLinejoin="round">
                    <circle cx="76" cy="34" r="10" />
                    <circle cx="90" cy="25" r="12" />
                    <circle cx="104" cy="34" r="10" />
                    <rect x="73" y="34" width="34" height="13" rx="4" />
                    <rect x="76" y="47" width="28" height="9" rx="3" fill="#e6d2a6" />
                  </g>
                </svg>

                <h1>Panela em Jogo</h1>
                <p className="setup-sub">Prepare receitas, colete ingredientes e vença na cozinha!</p>
                <span className="ornamento" aria-hidden="true"><i />✦<i /></span>
              </div>

              <div className="setup-campos">
                <label className="setup-campo">
                  <span className="campo-rotulo">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="9" cy="8" r="3.2" />
                      <path d="M2.5 20c0-3.6 2.9-6.2 6.5-6.2s6.5 2.6 6.5 6.2z" />
                      <circle cx="17" cy="9" r="2.6" />
                      <path d="M15.5 14.2c3.3-.4 6 2 6 5.3h-4.2" />
                    </svg>
                    Quantos jogadores?
                  </span>
                  <select value={qtd} onChange={(e) => setQtd(Number(e.target.value))}>
                    {[2, 3, 4, 5, 6, 7, 8].map((n) => (
                      <option key={n} value={n}>{n} jogadores</option>
                    ))}
                  </select>
                </label>

                <div className="setup-nomes">
                  {nomes.slice(0, qtd).map((n, i) => (
                    <label className="campo-nome" key={i}>
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <circle cx="12" cy="8" r="3.6" />
                        <path d="M5 20c0-3.9 3.1-6.8 7-6.8s7 2.9 7 6.8z" />
                      </svg>
                      <input
                        value={n}
                        aria-label={`Nome do jogador ${i + 1}`}
                        onChange={(e) => mudarNome(i, e.target.value)}
                      />
                    </label>
                  ))}
                </div>

                <button className="botao-iniciar" onClick={comecar}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <g fill="currentColor">
                      <circle cx="7.5" cy="10" r="3.6" />
                      <circle cx="12" cy="7.5" r="4.2" />
                      <circle cx="16.5" cy="10" r="3.6" />
                      <rect x="6.5" y="10" width="11" height="5" rx="1.6" />
                      <rect x="7.5" y="16" width="9" height="3.4" rx="1" />
                    </g>
                  </svg>
                  Começar partida
                </button>

                <details className="como-jogar">
                  <summary>Como jogar</summary>
                  <p>Cada jogador tem <b>2 ações</b> por turno: comprar uma receita ou preparo do mercado, processar um ingrediente com um preparo ou propor uma troca.</p>
                  <p>No fim do turno todos compram 1 ingrediente. A mão cabe <b>7 ingredientes</b>.</p>
                  <p>Receitas dão pontos na hora; completar um <b>conjunto</b> rende um bônus. A partida acaba quando ninguém consegue comprar receita ou após duas rodadas sem compras.</p>
                </details>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const j = estado.jogadores[estado.atual]

  if (estado.fase === 'fim') {
    const ranking = M.ranking(estado)
    return (
      <div className="panela">
        <div className="panela-fim">
          <h1>Fim da partida</h1>
          <ol className="ranking">
            {ranking.map((p, i) => (
              <li key={p.id} className={estado.vencedores.includes(p.id) ? 'vencedor' : ''}>
                <span className="posicao">{i + 1}º</span>
                <span className="nome">{p.nome}</span>
                <span className="pontos">{p.pontos} pts</span>
                <span className="detalhe">{p.receitas.length} receitas · {p.conjuntos.length} conjuntos</span>
              </li>
            ))}
          </ol>
          <div className="fim-acoes">
            <button className="botao-grande" onClick={() => setEstado(null)}>Jogar de novo</button>
            <a className="botao-secundario" href="/">Voltar ao hub</a>
          </div>
        </div>
      </div>
    )
  }

  if (estado.fase === 'passar') {
    return (
      <div className="panela">
        <div className="panela-tela">
          <span className="tela-rotulo">Rodada {estado.rodada}</span>
          <h2>Passe o dispositivo para</h2>
          <p className="tela-nome">{j.nome}</p>
          <p className="tela-dica">As mãos ficam escondidas entre os turnos.</p>
          <button className="botao-grande" onClick={() => setEstado(M.iniciarTurno(estado))}>
            Sou {j.nome}, estou pronto
          </button>
          <a className="voltar" href="/">← Sair para o hub</a>
        </div>
      </div>
    )
  }

  if (estado.fase === 'troca' && estado.troca) {
    const t = estado.troca
    const proponente = estado.jogadores[t.de]
    const alvo = estado.jogadores[t.para]
    const oferecidas = proponente.mao.filter((c) => t.oferecidos.includes(c.iid))

    if (t.etapa === 'passar') {
      return (
        <div className="panela">
          <div className="panela-tela">
            <span className="tela-rotulo">Proposta de troca</span>
            <h2>Passe para <em>{alvo.nome}</em></h2>
            <p className="tela-dica">{proponente.nome} ofereceu {t.oferecidos.length} ingrediente{t.oferecidos.length > 1 ? 's' : ''} e espera resposta.</p>
            <button className="botao-grande" onClick={() => setEstado(M.passarTroca(estado))}>Sou {alvo.nome}</button>
          </div>
        </div>
      )
    }

    if (t.etapa === 'responder') {
      return (
        <div className="panela">
          <div className="panela-tela tela-troca">
            <span className="tela-rotulo">Proposta de {proponente.nome}</span>
            <h2>Troca de ingredientes</h2>
            <div className="troca-oferta">
              <p>Oferece:</p>
              <div className="chips">
                {oferecidas.map((c) => (
                  <span className="chip" key={c.iid}>{CARTA[c.tipo].emoji} {CARTA[c.tipo].nome}</span>
                ))}
              </div>
            </div>
            <p className="tela-dica">Escolha exatamente {t.oferecidos.length} ingrediente{t.oferecidos.length > 1 ? 's' : ''} da sua mão para trocar.</p>
            <div className="chips selecionaveis">
              {alvo.mao.map((c) => (
                <button
                  key={c.iid}
                  className={'chip' + (resposta.includes(c.iid) ? ' sel' : '')}
                  onClick={() => alternar(resposta, setResposta, c.iid, t.oferecidos.length)}
                >
                  {CARTA[c.tipo].emoji} {CARTA[c.tipo].nome}
                </button>
              ))}
            </div>
            <div className="troca-acoes">
              <button
                className="botao-grande"
                disabled={resposta.length !== t.oferecidos.length}
                onClick={() => {
                  setEstado(M.responderTroca(estado, true, resposta))
                  setResposta([])
                }}
              >
                Aceitar troca
              </button>
              <button
                className="botao-secundario"
                onClick={() => {
                  setEstado(M.responderTroca(estado, false, []))
                  setResposta([])
                }}
              >
                Recusar
              </button>
            </div>
          </div>
        </div>
      )
    }

    return (
      <div className="panela">
        <div className="panela-tela">
          <span className="tela-rotulo">Resultado</span>
          <h2>Troca encerrada</h2>
          <p className="tela-dica">{t.resultado}</p>
          <button className="botao-grande" onClick={() => setEstado(M.concluirTroca(estado))}>
            Devolver para {proponente.nome} e continuar
          </button>
        </div>
      </div>
    )
  }

  if (estado.fase === 'descarte') {
    const excesso = estado.pendente.excesso
    return (
      <div className="panela">
        <div className="panela-tela tela-troca">
          <span className="tela-rotulo">{j.nome}</span>
          <h2>Descarte {excesso} ingrediente{excesso > 1 ? 's' : ''}</h2>
          <p className="tela-dica">Sua mão passou do limite de 7. Selecione o que descartar.</p>
          <div className="chips selecionaveis">
            {j.mao.map((c) => (
              <button
                key={c.iid}
                className={'chip' + (descartes.includes(c.iid) ? ' sel' : '')}
                onClick={() => alternar(descartes, setDescartes, c.iid, excesso)}
              >
                {CARTA[c.tipo].emoji} {CARTA[c.tipo].nome}
              </button>
            ))}
          </div>
          <button
            className="botao-grande"
            disabled={descartes.length !== excesso}
            onClick={() => {
              setEstado(M.descartar(estado, descartes))
              setDescartes([])
            }}
          >
            Descartar e continuar
          </button>
        </div>
      </div>
    )
  }

  const validas = (prep) =>
    PREPARO_POR_ID[prep.tipo].transformacoes.filter((t) => j.mao.some((c) => c.tipo === t.de))

  return (
    <div className="panela">
      <div className="panela-app">
        <header className="panela-topo">
          <a className="voltar" href="/">← Hub</a>
          <div className="hud-placas">
            <div className="placa">
              <span className="placa-rotulo">Rodada {estado.rodada} · Turno {estado.turno}</span>
              <b>{j.nome}</b>
            </div>
            <div className="placa acoes-placa" aria-label={`${estado.acoes} ações restantes`}>
              {[0, 1].map((i) => (
                <i key={i} className={i < estado.acoes ? 'cheia' : ''} />
              ))}
            </div>
            <div className="placa pontos-placa">
              <span aria-hidden="true">★</span> {j.pontos} pts
            </div>
          </div>
        </header>

        <div className="mercados">
          <section className="mercado" aria-labelledby="mercado-receitas">
            <h2 id="mercado-receitas">Mercado de Receitas</h2>
          <div className="linha-cartas">
            {estado.mercados.receitas.map((inst, i) =>
              inst ? (
                <CartaReceita
                  key={inst.iid}
                  inst={inst}
                  jogador={j}
                  acoes={estado.acoes}
                  aoComprar={() => setEstado(M.comprarReceita(estado, i))}
                />
              ) : (
                <div className="carta vazia" key={`v${i}`}>Baralho vazio</div>
              ),
            )}
          </div>
        </section>

          <section className="mercado" aria-labelledby="mercado-preparos">
            <h2 id="mercado-preparos">Mercado de Preparos</h2>
          <div className="linha-cartas">
            {estado.mercados.preparos.map((inst, i) =>
              inst ? (
                <CartaPreparo
                  key={inst.iid}
                  inst={inst}
                  jogador={j}
                  acoes={estado.acoes}
                  aoComprar={() => setEstado(M.comprarPreparo(estado, i))}
                />
              ) : (
                <div className="carta vazia" key={`v${i}`}>Baralho vazio</div>
              ),
            )}
          </div>
          </section>
        </div>

        <section className="bloco bloco-mao" aria-labelledby="titulo-mao">
          <div className="mao-cabecalho">
            <h2 id="titulo-mao">Sua mão <span className="contador">{j.mao.length}/7</span></h2>
            <span className="dica-mao">Toque ou clique para destacar</span>
          </div>
          <div className="mao-leque">
            {j.mao.map((c, i) => {
              const meio = (j.mao.length - 1) / 2
              const d = i - meio
              const aberta = cartaAberta === c.iid
              return (
                <button
                  type="button"
                  className={'carta-mao' + (aberta ? ' aberta' : '')}
                  key={c.iid}
                  style={{ '--rot': `${d * 5}deg`, '--y': `${Math.abs(d) * 7}px`, zIndex: aberta ? 60 : i }}
                  aria-pressed={aberta}
                  aria-label={`${CARTA[c.tipo].nome}${aberta ? ' (destacada)' : ''}`}
                  onClick={() => setCartaAberta(aberta ? null : c.iid)}
                >
                  <span className="carta-mao-arte">
                    <CartaImagem
                      pasta="ingredientes"
                      id={c.tipo}
                      emoji={CARTA[c.tipo].emoji}
                      alt={CARTA[c.tipo].nome}
                    />
                  </span>
                  <span className="carta-mao-nome">{CARTA[c.tipo].nome}</span>
                </button>
              )
            })}
          </div>
        </section>

        <section className="bloco painel-info" aria-label="Informações da partida">
          <div className="abas" role="tablist" aria-label="Informações da partida">
            {[['cozinha', 'Cozinha'], ['conjuntos', 'Conjuntos'], ['mesa', 'Na mesa'], ['registro', 'Registro']].map(([id, rotulo]) => (
              <button
                key={id}
                role="tab"
                aria-selected={abaInfo === id}
                className={abaInfo === id ? 'ativa' : ''}
                onClick={() => setAbaInfo(id)}
              >
                {rotulo}
              </button>
            ))}
          </div>

          <div className="aba-conteudo" role="tabpanel">
            {abaInfo === 'cozinha' && (
              <>
                <h3 className="sub-titulo">Preparos</h3>
                <div className="preparos">
                  {j.preparos.length === 0 && <p className="vazio-texto">Nenhum preparo ainda.</p>}
                  {j.preparos.map((p) => (
                    <div className="preparo-item" key={p.iid}>
                      <span className="preparo-nome">{PREPARO_POR_ID[p.tipo].emoji} {PREPARO_POR_ID[p.tipo].nome}</span>
                      <span className="usos" aria-label={`${p.usos} usos`}>
                        {[0, 1, 2].map((i) => <i key={i} className={i < p.usos ? 'cheio' : ''} />)}
                      </span>
                      <button disabled={!validas(p).length || estado.acoes === 0} onClick={() => setProcessarPrep(p)}>Usar</button>
                    </div>
                  ))}
                </div>

                <h3 className="sub-titulo">Receitas na coleção</h3>
                <div className="chips">
                  {j.receitas.length === 0 && <p className="vazio-texto">Nenhuma receita comprada.</p>}
                  {j.receitas.map((r) => (
                    <span className="chip receita" key={r.iid}>
                      {RECEITA_POR_ID[r.tipo].emoji} {RECEITA_POR_ID[r.tipo].nome}
                    </span>
                  ))}
                </div>
              </>
            )}

            {abaInfo === 'conjuntos' && (
              <div className="conjuntos">
                {CONJUNTOS.map((c) => {
                  const donos = estado.jogadores.filter((p) => p.conjuntos.some((x) => x.id === c.id))
                  return (
                    <div className="conjunto" key={c.id}>
                      <div>
                        <strong>{c.nome} <span className="bonus">+{c.bonus}</span></strong>
                        <span className="requisito">{c.slots.map(descreverSlot).join(' + ')}</span>
                      </div>
                      <div className="donos">
                        {donos.length === 0 ? <span className="sem">ninguém ainda</span> : donos.map((p) => <span key={p.id}>{p.nome}</span>)}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {abaInfo === 'mesa' && (
              <ul className="placar">
                {estado.jogadores.map((p) => (
                  <li key={p.id} className={p.id === estado.atual ? 'atual' : ''}>
                    <span>{p.nome}</span>
                    <b>{p.pontos} pts</b>
                    <small>{p.receitas.length} receitas</small>
                  </li>
                ))}
              </ul>
            )}

            {abaInfo === 'registro' && (
              <ul className="registro-lista">
                {estado.log.slice(0, 8).map((l, i) => (
                  <li key={i}><span className="rodada-log">R{l.rodada}</span> {l.texto}</li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <div className="panela-acoes">
          <button className="botao-secundario" disabled={estado.acoes === 0} onClick={() => setTrocaAberta(true)}>
            Propor troca
          </button>
          <button className="botao-grande" onClick={() => setEstado(M.encerrarTurno(estado))}>
            Encerrar turno
          </button>
        </div>
      </div>

      {trocaAberta && (
        <div className="panela-modal" role="dialog" aria-modal="true" aria-label="Propor troca">
          <div className="modal-caixa">
            <h2>Propor troca</h2>
            <p className="tela-dica">Escolha quem vai receber a proposta e quais ingredientes você oferece.</p>

            <div className="alvos">
              {estado.jogadores.filter((p) => p.id !== estado.atual).map((p) => (
                <button
                  key={p.id}
                  className={'alvo' + (alvoTroca === p.id ? ' sel' : '')}
                  onClick={() => setAlvoTroca(p.id)}
                >
                  {p.nome}
                </button>
              ))}
            </div>

            <p className="rotulo-mini">Você oferece ({oferecidos.length}/7):</p>
            <div className="chips selecionaveis">
              {j.mao.map((c) => (
                <button
                  key={c.iid}
                  className={'chip' + (oferecidos.includes(c.iid) ? ' sel' : '')}
                  onClick={() => alternar(oferecidos, setOferecidos, c.iid, 7)}
                >
                  {CARTA[c.tipo].emoji} {CARTA[c.tipo].nome}
                </button>
              ))}
            </div>

            <div className="troca-acoes">
              <button
                className="botao-grande"
                disabled={alvoTroca === null || oferecidos.length === 0}
                onClick={() => {
                  setEstado(M.proporTroca(estado, alvoTroca, oferecidos))
                  setTrocaAberta(false)
                  setOferecidos([])
                  setAlvoTroca(null)
                }}
              >
                Enviar proposta
              </button>
              <button className="botao-secundario" onClick={() => { setTrocaAberta(false); setOferecidos([]); setAlvoTroca(null) }}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {processarPrep && (
        <div className="panela-modal" role="dialog" aria-modal="true" aria-label="Processar ingrediente">
          <div className="modal-caixa">
            <h2>{PREPARO_POR_ID[processarPrep.tipo].emoji} {PREPARO_POR_ID[processarPrep.tipo].nome}</h2>
            <p className="tela-dica">Escolha o que processar. O preparo perde 1 uso.</p>
            <div className="transformacoes">
              {validas(processarPrep).map((t, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setEstado(M.processar(estado, processarPrep.iid, t.de, t.para))
                    setProcessarPrep(null)
                  }}
                >
                  {CARTA[t.de].emoji} {CARTA[t.de].nome} → {CARTA[t.para].emoji} {CARTA[t.para].nome}
                </button>
              ))}
            </div>
            <button className="botao-secundario" onClick={() => setProcessarPrep(null)}>Cancelar</button>
          </div>
        </div>
      )}
    </div>
  )
}
