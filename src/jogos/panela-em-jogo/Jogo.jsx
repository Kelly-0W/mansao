import { useCallback, useEffect, useState } from 'react'
import './jogo.css'
import { escutar } from '../../api.js'
import CartaImagem from './CartaImagem.jsx'

const CHAVE = 'panela'

function lerSessao() {
  try { return JSON.parse(localStorage.getItem(CHAVE)) } catch { return null }
}
function gravarSessao(s) {
  try { s ? localStorage.setItem(CHAVE, JSON.stringify(s)) : localStorage.removeItem(CHAVE) } catch { /* sem storage */ }
}

async function pedir(caminho, token, corpo) {
  let r
  try {
    r = await fetch('/api/panela/salas' + caminho, {
      method: corpo === undefined ? 'GET' : 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Token': token || '' },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    })
  } catch {
    throw new Error('Sem conexão. Confira a internet e tente de novo.')
  }
  const d = await r.json().catch(() => null)
  if (!r.ok || !d) throw new Error(d?.erro || 'O servidor não respondeu direito. Tente de novo.')
  return d
}

function Custo({ custo }) {
  const fixos = custo.filter((c) => c.id !== '*')
  const quaisquer = custo.length - fixos.length
  return (
    <span className="custo" aria-label="Custo">
      {fixos.map((c, i) => (
        <span key={i}>{c.emoji} {c.nome}</span>
      ))}
      {quaisquer > 0 && <span>🎲 {quaisquer} quaisquer</span>}
    </span>
  )
}

function CartaReceita({ inst, acoes, meuTurno, aoComprar }) {
  const pode = meuTurno && acoes > 0 && inst.pode
  return (
    <article className={'carta carta-receita' + (pode ? ' compravel' : '')}>
      <div className="carta-arte">
        <CartaImagem pasta="receitas" id={inst.id} emoji={inst.emoji} alt={inst.nome} />
        <span className="nivel">{inst.nivel}</span>
      </div>
      <h4>{inst.nome}</h4>
      <Custo custo={inst.custo} />
      <div className="carta-rodape">
        <b>{inst.pontos} pts</b>
        <button disabled={!pode} onClick={aoComprar}>Comprar</button>
      </div>
    </article>
  )
}

function CartaPreparo({ inst, acoes, meuTurno, aoComprar }) {
  const pode = meuTurno && acoes > 0 && inst.pode
  return (
    <article className={'carta carta-preparo' + (pode ? ' compravel' : '')}>
      <div className="carta-arte">
        <CartaImagem pasta="preparos" id={inst.id} emoji={inst.emoji} alt={inst.nome} />
        <span className="nivel">Preparo</span>
      </div>
      <h4>{inst.nome}</h4>
      <Custo custo={inst.custo} />
      <ul className="preparo-receitas">
        {inst.transformacoes.map((t, i) => (
          <li key={i}>{t.de.emoji} {t.de.nome} → {t.para.emoji} {t.para.nome}</li>
        ))}
      </ul>
      <div className="carta-rodape">
        <b>3 usos</b>
        <button disabled={!pode} onClick={aoComprar}>Comprar</button>
      </div>
    </article>
  )
}

export default function Jogo() {
  const convite = new URLSearchParams(window.location.search).get('sala') || ''

  const [sessao, setSessao] = useState(lerSessao)
  const [v, setV] = useState(null)
  const [erro, setErro] = useState('')
  const [ocupado, setOcupado] = useState(false)

  const [nome, setNome] = useState('')
  const [codigo, setCodigo] = useState(convite.toUpperCase())

  const [cartaAberta, setCartaAberta] = useState(null)
  const [abaInfo, setAbaInfo] = useState('cozinha')
  const [trocaAberta, setTrocaAberta] = useState(false)
  const [alvoTroca, setAlvoTroca] = useState(null)
  const [oferecidos, setOferecidos] = useState([])
  const [resposta, setResposta] = useState([])
  const [processarPrep, setProcessarPrep] = useState(null)
  const [descartes, setDescartes] = useState([])
  const [pagamento, setPagamento] = useState(null)
  const [itensPagamento, setItensPagamento] = useState([])
  const [redistribuirAberto, setRedistribuirAberto] = useState(false)
  const [itensRedistribuir, setItensRedistribuir] = useState([])
  const [filtroLivro, setFiltroLivro] = useState('')
  const [saidaAberta, setSaidaAberta] = useState(false)

  const atualizar = useCallback(async () => {
    if (!sessao) return
    try {
      const d = await pedir('/' + sessao.codigo, sessao.token)
      setV(d)
    } catch (e) {
      if (/não encontrada|não está nesta sala/.test(e.message)) {
        gravarSessao(null)
        setSessao(null)
      }
      setErro(e.message)
    }
  }, [sessao])

  useEffect(() => {
    if (!sessao) return
    atualizar()
    return escutar('panela-' + sessao.codigo, atualizar)
  }, [sessao, atualizar])

  async function agir(acao, corpo = {}) {
    setOcupado(true)
    setErro('')
    try {
      const d = await pedir(`/${sessao.codigo}/${acao}`, sessao.token, corpo)
      setV(d)
      return true
    } catch (e) {
      setErro(e.message)
      atualizar()
      return false
    } finally {
      setOcupado(false)
    }
  }

  async function criar() {
    if (!nome.trim()) return setErro('Digite seu nome.')
    setOcupado(true)
    setErro('')
    try {
      const d = await pedir('', null, { nome: nome.trim() })
      const s = { codigo: d.codigo, token: d.token }
      gravarSessao(s)
      setSessao(s)
    } catch (e) {
      setErro(e.message)
    }
    setOcupado(false)
  }

  async function entrar() {
    if (!nome.trim()) return setErro('Digite seu nome.')
    if (codigo.trim().length !== 5) return setErro('O código da sala tem 5 caracteres.')
    setOcupado(true)
    setErro('')
    try {
      const d = await pedir(`/${codigo.trim().toUpperCase()}/entrar`, null, { nome: nome.trim() })
      const s = { codigo: d.codigo, token: d.token }
      gravarSessao(s)
      setSessao(s)
    } catch (e) {
      setErro(e.message)
    }
    setOcupado(false)
  }

  function sair() {
    gravarSessao(null)
    setSessao(null)
    setV(null)
    setErro('')
  }

  function alternar(iid, lista, setLista, limite) {
    setLista((atual) => {
      if (atual.includes(iid)) return atual.filter((x) => x !== iid)
      if (atual.length >= limite) return atual
      return [...atual, iid]
    })
  }

  // ------------------------------------------------------------ lobby

  if (!sessao) {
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
                      <circle cx="12" cy="8" r="3.6" />
                      <path d="M5 20c0-3.9 3.1-6.8 7-6.8s7 2.9 7 6.8z" />
                    </svg>
                    Seu nome
                  </span>
                  <input
                    className="campo-simples"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Como quer ser chamado?"
                    maxLength={16}
                  />
                </label>

                <div className="entrada-dupla">
                  <button className="botao-iniciar" onClick={criar} disabled={ocupado}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <g fill="currentColor">
                        <circle cx="7.5" cy="10" r="3.6" />
                        <circle cx="12" cy="7.5" r="4.2" />
                        <circle cx="16.5" cy="10" r="3.6" />
                        <rect x="6.5" y="10" width="11" height="5" rx="1.6" />
                        <rect x="7.5" y="16" width="9" height="3.4" rx="1" />
                      </g>
                    </svg>
                    Criar sala
                  </button>
                  <span className="ou-texto">ou</span>
                  <div className="entrar-caixa">
                    <input
                      value={codigo}
                      onChange={(e) => setCodigo(e.target.value.toUpperCase().slice(0, 5))}
                      placeholder="CÓDIGO"
                      aria-label="Código da sala"
                      maxLength={5}
                    />
                    <button className="botao-secundario" onClick={entrar} disabled={ocupado || codigo.trim().length !== 5}>
                      Entrar
                    </button>
                  </div>
                </div>

                {erro && <p className="erro-tela" role="alert">{erro}</p>}

                <details className="como-jogar">
                  <summary>Como jogar</summary>
                  <p>Cada jogador tem <b>2 ações</b> por turno: comprar receita, comprar preparo (custa 2 ingredientes quaisquer), processar, redistribuir até 3 cartas ou propor troca.</p>
                  <p>No fim do turno todos compram 1 ingrediente; quem não usou nenhuma ação compra 2. A mão cabe <b>7 ingredientes</b>.</p>
                  <p>Receitas dão pontos na hora; completar um <b>conjunto</b> rende um bônus. A partida acaba quando ninguém consegue comprar receita ou após duas rodadas sem compras.</p>
                </details>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!v) {
    return (
      <div className="panela">
        <div className="panela-tela">
          <p className="tela-rotulo">Sala {sessao.codigo}</p>
          <h2>Abrindo a cozinha…</h2>
          {erro && <p className="erro-tela" role="alert">{erro}</p>}
          <button className="botao-secundario" onClick={sair}>Sair da sala</button>
        </div>
      </div>
    )
  }

  // ------------------------------------------------------------ sala de espera

  if (v.fase === 'lobby') {
    const link = `${window.location.origin}/jogo/panela-em-jogo?sala=${v.codigo}`
    return (
      <div className="panela">
        <div className="panela-tela">
          <p className="tela-rotulo">Sala de espera</p>
          <h2>{v.codigo}</h2>
          <p className="tela-dica">Mande o código (ou o link) para quem vai jogar com você.</p>

          <div className="espera-lista">
            {v.jogadores.map((p) => (
              <span className="espera-jogador" key={p.id}>{p.nome}</span>
            ))}
            {v.jogadores.length < 2 && <span className="espera-jogador vazio">esperando mais gente…</span>}
          </div>

          <div className="fim-acoes">
            {v.sou_dono ? (
              <button className="botao-grande" disabled={v.jogadores.length < 2 || ocupado} onClick={() => agir('iniciar')}>
                Começar partida
              </button>
            ) : (
              <span className="tela-dica">Esperando o anfitrião começar…</span>
            )}
            <button className="botao-secundario" onClick={() => navigator.clipboard?.writeText(link)}>
              Copiar convite
            </button>
            <button className="botao-secundario" onClick={sair}>Sair</button>
          </div>
          {erro && <p className="erro-tela" role="alert">{erro}</p>}
        </div>
      </div>
    )
  }

  // ------------------------------------------------------------ fim de jogo

  if (v.fase === 'fim') {
    return (
      <div className="panela">
        <div className="panela-fim">
          <h1>Fim da partida</h1>
          <ol className="ranking">
            {v.ranking.map((p, i) => (
              <li key={p.nome} className={i === 0 ? 'vencedor' : ''}>
                <span className="posicao">{i + 1}º</span>
                <span className="nome">{p.nome}</span>
                <span className="pontos">{p.pontos} pts</span>
                <span className="detalhe">{p.receitas} receitas · {p.conjuntos} conjuntos</span>
              </li>
            ))}
          </ol>
          <div className="fim-acoes">
            <button className="botao-grande" onClick={sair}>Nova sala</button>
            <a className="botao-secundario" href="/">Voltar ao hub</a>
          </div>
        </div>
      </div>
    )
  }

  // ------------------------------------------------------------ mesa

  const eu = v.eu
  const meuTurno = v.sou_atual && v.fase === 'turno'
  const troca = v.troca
  const validas = (prep) =>
    prep.transformacoes.filter((t) => eu.mao.some((c) => c.id === t.de.id))

  const abas = [
    ['cozinha', 'Cozinha'],
    ['livro', 'Livro'],
    ['conjuntos', 'Conjuntos'],
    ['mesa', 'Na mesa'],
    ['registro', 'Registro'],
  ]

  const ingredientesDoLivro = [...new Map(v.livro.map((l) => [l.de.id, l.de])).values()]

  return (
    <div className="panela">
      <div className="panela-app">
        <header className="panela-topo">
          <div className="topo-esquerda">
            <a className="voltar" href="/">← Hub</a>
            <button className="saida" onClick={() => setSaidaAberta(true)}>
              {v.sou_dono ? 'Encerrar partida' : 'Sair da partida'}
            </button>
          </div>
          <div className="hud-placas">
            <div className="placa">
              <span className="placa-rotulo">Rodada {v.rodada} · Turno {v.turno}</span>
              <b>{v.atual_nome}</b>
            </div>
            <div className="placa acoes-placa" aria-label={`${v.acoes} ações restantes`}>
              {[0, 1].map((i) => (
                <i key={i} className={i < v.acoes ? 'cheia' : ''} />
              ))}
            </div>
            <div className="placa pontos-placa">
              <span aria-hidden="true">★</span> {eu.pontos} pts
            </div>
          </div>
        </header>

        {!meuTurno && v.fase === 'turno' && (
          <p className="vez-de">Vez de <b>{v.atual_nome}</b> · aguarde seu turno</p>
        )}

        <div className={'mercados' + (v.mercados.receitas.length > 4 ? ' mercados-largo' : '')}>
          <section className="mercado" aria-labelledby="mercado-receitas">
            <h2 id="mercado-receitas">Mercado de Receitas</h2>
            <div className="linha-cartas">
              {v.mercados.receitas.map((inst, i) =>
                inst ? (
                  <CartaReceita
                    key={inst.iid}
                    inst={inst}
                    acoes={v.acoes}
                    meuTurno={meuTurno}
                    aoComprar={() => agir('comprar-receita', { indice: i })}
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
              {v.mercados.preparos.map((inst, i) =>
                inst ? (
                  <CartaPreparo
                    key={inst.iid}
                    inst={inst}
                    acoes={v.acoes}
                    meuTurno={meuTurno}
                    aoComprar={() => {
                      setPagamento({ indice: i, nome: inst.nome, custo: inst.custo })
                      setItensPagamento([])
                    }}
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
            <h2 id="titulo-mao">Sua mão <span className="contador">{eu.mao.length}/{v.limite_mao}</span></h2>
            <span className="dica-mao">Toque ou clique para destacar</span>
          </div>
          <div className="mao-leque">
            {eu.mao.map((c, i) => {
              const meio = (eu.mao.length - 1) / 2
              const d = i - meio
              const aberta = cartaAberta === c.iid
              return (
                <button
                  type="button"
                  className={'carta-mao' + (aberta ? ' aberta' : '')}
                  key={c.iid}
                  style={{ '--rot': `${d * 5}deg`, '--y': `${Math.abs(d) * 7}px`, zIndex: aberta ? 60 : i }}
                  aria-pressed={aberta}
                  aria-label={`${c.nome}${aberta ? ' (destacada)' : ''}`}
                  onClick={() => setCartaAberta(aberta ? null : c.iid)}
                >
                  <span className="carta-mao-arte">
                    <CartaImagem pasta="ingredientes" id={c.id} emoji={c.emoji} alt={c.nome} />
                  </span>
                  <span className="carta-mao-nome">{c.nome}</span>
                </button>
              )
            })}
          </div>
        </section>

        <section className="bloco painel-info" aria-label="Informações da partida">
          <div className="abas" role="tablist" aria-label="Informações da partida">
            {abas.map(([id, rotulo]) => (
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
                  {eu.preparos.length === 0 && <p className="vazio-texto">Nenhum preparo ainda.</p>}
                  {eu.preparos.map((p) => (
                    <div className="preparo-item" key={p.iid}>
                      <div className="preparo-linha">
                        <span className="preparo-nome">{p.emoji} {p.nome}</span>
                        <span className="usos" aria-label={`${p.usos} usos`}>
                          {[0, 1, 2].map((i) => <i key={i} className={i < p.usos ? 'cheio' : ''} />)}
                        </span>
                        <button
                          disabled={!meuTurno || v.acoes === 0 || !validas(p).length}
                          onClick={() => setProcessarPrep(p)}
                        >
                          Usar
                        </button>
                      </div>
                      <ul className="preparo-receitas">
                        {p.transformacoes.map((t, k) => {
                          const possivel = eu.mao.some((c) => c.id === t.de.id)
                          return (
                            <li key={k} className={possivel ? 'possivel' : ''}>
                              {t.de.emoji} {t.de.nome} → {t.para.emoji} {t.para.nome}
                              {possivel && <span className="selo">na mão</span>}
                            </li>
                          )
                        })}
                      </ul>
                    </div>
                  ))}
                </div>

                <h3 className="sub-titulo">Receitas na coleção</h3>
                <div className="chips">
                  {eu.receitas.length === 0 && <p className="vazio-texto">Nenhuma receita comprada.</p>}
                  {eu.receitas.map((r) => (
                    <span className="chip receita" key={r.iid}>{r.emoji} {r.nome}</span>
                  ))}
                </div>
              </>
            )}

            {abaInfo === 'livro' && (
              <>
                <div className="livro-filtro">
                  <label>
                    Filtrar por ingrediente
                    <select value={filtroLivro} onChange={(e) => setFiltroLivro(e.target.value)}>
                      <option value="">Todos</option>
                      {ingredientesDoLivro.map((c) => (
                        <option key={c.id} value={c.id}>{c.emoji} {c.nome}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <ul className="livro-lista">
                  {v.livro
                    .filter((l) => !filtroLivro || l.de.id === filtroLivro)
                    .map((l, i) => (
                      <li key={i}>
                        <span className="livro-preparo">{l.preparo.emoji} {l.preparo.nome}</span>
                        <span className="livro-transformacao">{l.de.emoji} {l.de.nome} → {l.para.emoji} {l.para.nome}</span>
                      </li>
                    ))}
                </ul>
              </>
            )}

            {abaInfo === 'conjuntos' && (
              <div className="conjuntos">
                {v.conjuntos.map((c) => (
                  <div className="conjunto" key={c.id}>
                    <div>
                      <strong>{c.nome} <span className="bonus">+{c.bonus}</span></strong>
                      <span className="requisito">{c.requisito}</span>
                    </div>
                    <div className="donos">
                      {c.donos.length === 0
                        ? <span className="sem">ninguém ainda</span>
                        : c.donos.map((n) => <span key={n}>{n}</span>)}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {abaInfo === 'mesa' && (
              <ul className="placar">
                {v.jogadores.map((p) => (
                  <li key={p.id} className={p.na_vez ? 'atual' : ''}>
                    <span>{p.nome}</span>
                    <b>{p.pontos} pts</b>
                    <small>{p.saiu ? 'saiu da partida' : `${p.receitas} receitas · ${p.preparos} preparos`}</small>
                  </li>
                ))}
              </ul>
            )}

            {abaInfo === 'registro' && (
              <ul className="registro-lista">
                {v.log.map((l, i) => (
                  <li key={i}><span className="rodada-log">R{l.rodada}</span> {l.texto}</li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {troca && (
          <section className="bloco troca-bloco">
            {troca.resultado ? (
              <>
                <p>{troca.resultado}</p>
                {troca.sou_proponente && (
                  <button className="botao-grande" onClick={() => agir('concluir-troca')}>Continuar</button>
                )}
              </>
            ) : troca.sou_proponente ? (
              <>
                <p>Aguardando <b>{troca.para_nome}</b> responder à sua troca…</p>
                <button className="botao-secundario" onClick={() => agir('cancelar-troca')}>Cancelar</button>
              </>
            ) : (
              <>
                <p><b>{troca.de_nome}</b> oferece:</p>
                <div className="chips">
                  {troca.oferecidos.map((c) => (
                    <span className="chip" key={c.iid}>{c.emoji} {c.nome}</span>
                  ))}
                </div>
                <p className="tela-dica">Escolha {troca.oferecidos.length} ingrediente(s) da sua mão para trocar.</p>
                <div className="chips selecionaveis">
                  {eu.mao.map((c) => (
                    <button
                      key={c.iid}
                      className={'chip' + (resposta.includes(c.iid) ? ' sel' : '')}
                      onClick={() => alternar(c.iid, resposta, setResposta, troca.oferecidos.length)}
                    >
                      {c.emoji} {c.nome}
                    </button>
                  ))}
                </div>
                <div className="troca-acoes">
                  <button
                    className="botao-grande"
                    disabled={resposta.length !== troca.oferecidos.length}
                    onClick={() => { agir('responder-troca', { aceita: true, itens: resposta }); setResposta([]) }}
                  >
                    Aceitar troca
                  </button>
                  <button
                    className="botao-secundario"
                    onClick={() => { agir('responder-troca', { aceita: false }); setResposta([]) }}
                  >
                    Recusar
                  </button>
                </div>
              </>
            )}
          </section>
        )}

        <div className="panela-acoes">
          <button
            className="botao-secundario"
            disabled={!meuTurno || v.acoes === 0 || v.redistribuiu || !eu.mao.length}
            onClick={() => { setRedistribuirAberto(true); setItensRedistribuir([]) }}
          >
            Redistribuir
          </button>
          <button
            className="botao-secundario"
            disabled={!meuTurno || v.acoes === 0 || !!troca}
            onClick={() => setTrocaAberta(true)}
          >
            Propor troca
          </button>
          <button className="botao-grande" disabled={!meuTurno || ocupado} onClick={() => agir('encerrar')}>
            Encerrar turno
          </button>
        </div>

        {erro && <p className="erro-tela" role="alert">{erro}</p>}
      </div>

      {v.pendente && (
        <div className="panela-modal" role="dialog" aria-modal="true" aria-label="Descartar ingredientes">
          <div className="modal-caixa">
            <h2>Descarte {v.pendente.excesso} ingrediente{v.pendente.excesso > 1 ? 's' : ''}</h2>
            <p className="tela-dica">Sua mão passou do limite de {v.limite_mao}. Selecione o que descartar.</p>
            <div className="chips selecionaveis">
              {eu.mao.map((c) => (
                <button
                  key={c.iid}
                  className={'chip' + (descartes.includes(c.iid) ? ' sel' : '')}
                  onClick={() => alternar(c.iid, descartes, setDescartes, v.pendente.excesso)}
                >
                  {c.emoji} {c.nome}
                </button>
              ))}
            </div>
            <button
              className="botao-grande"
              disabled={descartes.length !== v.pendente.excesso}
              onClick={() => { agir('descartar', { itens: descartes }); setDescartes([]) }}
            >
              Descartar e continuar
            </button>
          </div>
        </div>
      )}

      {trocaAberta && (
        <div className="panela-modal" role="dialog" aria-modal="true" aria-label="Propor troca">
          <div className="modal-caixa">
            <h2>Propor troca</h2>
            <p className="tela-dica">Escolha quem vai receber a proposta e quais ingredientes você oferece.</p>

            <div className="alvos">
              {v.jogadores.filter((p) => p.id !== eu.id).map((p) => (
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
              {eu.mao.map((c) => (
                <button
                  key={c.iid}
                  className={'chip' + (oferecidos.includes(c.iid) ? ' sel' : '')}
                  onClick={() => alternar(c.iid, oferecidos, setOferecidos, 7)}
                >
                  {c.emoji} {c.nome}
                </button>
              ))}
            </div>

            <div className="troca-acoes">
              <button
                className="botao-grande"
                disabled={alvoTroca === null || oferecidos.length === 0}
                onClick={() => {
                  agir('propor-troca', { alvo: alvoTroca, itens: oferecidos })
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
            <h2>{processarPrep.emoji} {processarPrep.nome}</h2>
            <p className="tela-dica">Escolha o que processar. O preparo perde 1 uso.</p>
            <div className="transformacoes">
              {validas(processarPrep).map((t, i) => (
                <button
                  key={i}
                  onClick={() => {
                    agir('processar', { prep: processarPrep.iid, de: t.de.id, para: t.para.id })
                    setProcessarPrep(null)
                  }}
                >
                  {t.de.emoji} {t.de.nome} → {t.para.emoji} {t.para.nome}
                </button>
              ))}
            </div>
            <button className="botao-secundario" onClick={() => setProcessarPrep(null)}>Cancelar</button>
          </div>
        </div>
      )}

      {saidaAberta && (
        <div className="panela-modal" role="dialog" aria-modal="true" aria-label="Confirmar saída">
          <div className="modal-caixa">
            <h2>{v.sou_dono ? 'Encerrar a partida?' : 'Sair da partida?'}</h2>
            <p className="tela-dica">
              {v.sou_dono
                ? 'A partida termina agora para todos e o placar atual define o resultado. Não dá para desfazer.'
                : 'Sua mão vai para o descarte e você não volta a esta partida.'}
            </p>
            <div className="troca-acoes">
              <button
                className="botao-grande"
                disabled={ocupado}
                onClick={async () => {
                  setSaidaAberta(false)
                  if (v.sou_dono) {
                    await agir('encerrar-partida')
                  } else {
                    const ok = await agir('sair')
                    if (ok) sair()
                  }
                }}
              >
                {v.sou_dono ? 'Sim, encerrar' : 'Sim, sair'}
              </button>
              <button className="botao-secundario" onClick={() => setSaidaAberta(false)}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {pagamento && (
        <div className="panela-modal" role="dialog" aria-modal="true" aria-label="Pagar preparo">
          <div className="modal-caixa">
            <h2>{pagamento.nome}</h2>
            <p className="tela-dica">Escolha {pagamento.custo.length} ingredientes da sua mão para pagar.</p>
            <div className="chips selecionaveis">
              {eu.mao.map((c) => (
                <button
                  key={c.iid}
                  className={'chip' + (itensPagamento.includes(c.iid) ? ' sel' : '')}
                  onClick={() => alternar(c.iid, itensPagamento, setItensPagamento, pagamento.custo.length)}
                >
                  {c.emoji} {c.nome}
                </button>
              ))}
            </div>
            <div className="troca-acoes">
              <button
                className="botao-grande"
                disabled={itensPagamento.length !== pagamento.custo.length}
                onClick={() => {
                  agir('comprar-preparo', { indice: pagamento.indice, itens: itensPagamento })
                  setPagamento(null)
                  setItensPagamento([])
                }}
              >
                Pagar e comprar
              </button>
              <button className="botao-secundario" onClick={() => { setPagamento(null); setItensPagamento([]) }}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {redistribuirAberto && (
        <div className="panela-modal" role="dialog" aria-modal="true" aria-label="Redistribuir ingredientes">
          <div className="modal-caixa">
            <h2>Redistribuir</h2>
            <p className="tela-dica">Devolva até 3 cartas ao descarte e compre a mesma quantidade. Gasta 1 ação (1x por turno).</p>
            <div className="chips selecionaveis">
              {eu.mao.map((c) => (
                <button
                  key={c.iid}
                  className={'chip' + (itensRedistribuir.includes(c.iid) ? ' sel' : '')}
                  onClick={() => alternar(c.iid, itensRedistribuir, setItensRedistribuir, 3)}
                >
                  {c.emoji} {c.nome}
                </button>
              ))}
            </div>
            <div className="troca-acoes">
              <button
                className="botao-grande"
                disabled={itensRedistribuir.length === 0}
                onClick={() => {
                  agir('redistribuir', { itens: itensRedistribuir })
                  setRedistribuirAberto(false)
                  setItensRedistribuir([])
                }}
              >
                Redistribuir
              </button>
              <button className="botao-secundario" onClick={() => { setRedistribuirAberto(false); setItensRedistribuir([]) }}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
