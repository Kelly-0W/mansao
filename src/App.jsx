import { useCallback, useEffect, useRef, useState } from 'react'
import { api, escutar } from './api.js'
import Imagem from './Imagem.jsx'
import npcs from '../data/npcs.json'
import armas from '../data/armas.json'
import mapa from '../data/mapa.json'
import regras from '../data/regras.json'

const porId = (l) => Object.fromEntries(l.map((x) => [x.id, x]))
const NPC = porId(npcs), ARMA = porId(armas), LOCAL = porId(mapa.locais)
const CAT = {
  suspeito: { titulo: 'Suspeitos', pasta: 'retratos', mapa: NPC, rotulo: 'Suspeito' },
  arma: { titulo: 'Armas', pasta: 'armas', mapa: ARMA, rotulo: 'Arma' },
  local: { titulo: 'Locais', pasta: 'locais', mapa: LOCAL, rotulo: 'Local' },
}
const CHAVE = { suspeito: 'npcs', arma: 'armas', local: 'locais' }
// Só o elenco ativo da partida (varia com o número de jogadores)
const opcoes = (cat, v) => Object.values(CAT[cat].mapa)
  .filter((x) => v.elenco[CHAVE[cat]].includes(x.id))
  .filter((x) => cat !== 'suspeito' || x.id !== v.vitima)
const npcsAtivos = (v) => npcs.filter((n) => v.elenco.npcs.includes(n.id))
const quemNoPosto = (v, id, vazio = '') => {
  const l = npcsAtivos(v).filter((x) => x.posto === id).map((n) => (n.id === v.vitima ? `${n.nome} †` : n.nome))
  return l.length ? l.join(' · ') : vazio
}
const nomeDe = (chave) => { const [c, id] = chave.split(':'); return CAT[c].mapa[id].nome }

function lerSessao() {
  try { return JSON.parse(localStorage.getItem('mansao')) } catch { return null }
}
function gravarSessao(s) {
  try { s ? localStorage.setItem('mansao', JSON.stringify(s)) : localStorage.removeItem('mansao') } catch { /* sem storage */ }
}

function hora(rodada) {
  const [h, m] = regras.hora_inicial.split(':').map(Number)
  const t = h * 60 + m + (rodada - 1) * regras.minutos_por_rodada
  return `${String(Math.floor(t / 60) % 24).padStart(2, '0')}h${String(t % 60).padStart(2, '0')}`
}

export default function App() {
  const [sessao, setSessao] = useState(lerSessao)
  const [v, setV] = useState(null)
  const [erro, setErro] = useState('')
  const [aba, setAba] = useState('jogo')
  const [ocupado, setOcupado] = useState(false)
  const seq = useRef(0)
  const partida = v?.partida
  useEffect(() => { setAba('jogo') }, [partida])

  const atualizar = useCallback(async () => {
    if (!sessao) return
    const n = ++seq.current
    try {
      const d = await api.ver(sessao)
      if (n === seq.current) setV(d)
    } catch (e) {
      if (/não encontrada|não está nesta sala/.test(e.message)) { gravarSessao(null); setSessao(null); setErro(e.message) }
    }
  }, [sessao])

  useEffect(() => {
    if (!sessao) return
    atualizar()
    return escutar(sessao.codigo, atualizar)
  }, [sessao, atualizar])

  async function agir(acao, corpo) {
    setOcupado(true); setErro('')
    try {
      const d = await api.agir(sessao, acao, corpo)
      seq.current++
      setV(d)
    } catch (e) { setErro(e.message); atualizar() }
    setOcupado(false)
  }

  async function deixar() {
    setOcupado(true); setErro('')
    try {
      await api.agir(sessao, 'sair')
      sair()
    } catch (e) { setErro(e.message); atualizar() }
    setOcupado(false)
  }

  function entrou(s) { gravarSessao(s); setErro(''); setV(null); setAba('jogo'); setSessao(s) }
  function sair() { gravarSessao(null); setSessao(null); setV(null); setErro('') }

  if (!sessao) return <Inicio entrou={entrou} aviso={erro} />
  if (!v) return <main className="centro"><p>Abrindo a mansão…</p><button className="link" onClick={sair}>Voltar ao início</button></main>
  if (v.fase === 'lobby') return <Lobby v={v} codigo={sessao.codigo} agir={agir} erro={erro} sair={sair} />

  const comMao = aba === 'jogo' && (v.fase === 'turno' || v.fase === 'resposta')
  return (
    <div className={'app' + (comMao ? ' com-mao' : '')}>
      <Cenario />
      <header>
        <div><b>{hora(v.fase === 'turno' || v.fase === 'resposta' ? v.rodada : v.rodada + 1)}</b> · rodada {v.rodada}</div>
        <div>{v.baralho} {v.baralho === 1 ? 'carta' : 'cartas'} no baralho</div>
        <div className="cod">{sessao.codigo}</div>
      </header>
      {erro && <div className="erro" onClick={() => setErro('')}>{erro}</div>}
      <main>
        <div key={'jogo-' + v.partida} hidden={aba !== 'jogo'}><Jogo v={v} agir={agir} ocupado={ocupado} sair={sair} deixar={deixar} verMapa={() => setAba('mansao')} /></div>
        {aba === 'diario' && <div className="folha"><Diario v={v} /></div>}
        <div key={'notas-' + v.partida} hidden={aba !== 'bloquinho'}><div className="folha caderno"><Bloquinho v={v} sessao={sessao} depois={atualizar} /></div></div>
        {aba === 'mansao' && <div className="folha"><Mansao v={v} /></div>}
      </main>
      {comMao && <Mao v={v} agir={agir} ocupado={ocupado} />}
      <nav>
        {[['jogo', 'Mesa'], ['diario', 'Diário'], ['bloquinho', 'Bloquinho'], ['mansao', 'Mansão']].map(([id, t]) => (
          <button key={id} className={aba === id ? 'on' : ''} onClick={() => setAba(id)}>{t}</button>
        ))}
      </nav>
    </div>
  )
}

function useImagem(caminho) {
  const [src, setSrc] = useState(null)
  useEffect(() => {
    let vivo = true
    setSrc(null)
    ;(async () => {
      for (const e of ['webp', 'png', 'jpg']) {
        const u = `/img/mansao/${caminho}.${e}`
        const ok = await new Promise((r) => { const i = new Image(); i.onload = () => r(true); i.onerror = () => r(false); i.src = u })
        if (!vivo) return
        if (ok) { setSrc(u); return }
      }
    })()
    return () => { vivo = false }
  }, [caminho])
  return src
}

function useDeitado() {
  const q = '(orientation: landscape)'
  const [d, setD] = useState(() => matchMedia(q).matches)
  useEffect(() => {
    const m = matchMedia(q), f = () => setD(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return d
}

function Cenario() {
  const src = useImagem(useDeitado() ? 'telas/mesa' : 'telas/mesa-celular')
  return (
    <div className={'cenario' + (src ? ' com-arte' : '')} style={src ? { backgroundImage: `url(${src})` } : undefined}>
      {!src && <><i className="lareira" /><i className="abajur" /><i className="tampo" /></>}
    </div>
  )
}

function Inicio({ entrou, aviso }) {
  const convite = new URLSearchParams(location.search).get('sala') || ''
  const [modo, setModo] = useState(convite ? 'entrar' : 'criar')
  const [nome, setNome] = useState(() => {
    try { return localStorage.getItem('mansao-nome') || '' } catch { return '' }
  })
  const [cod, setCod] = useState(convite.toUpperCase())
  const [erro, setErro] = useState(aviso)
  const [ocupado, setOcupado] = useState(false)
  async function enviar(e) {
    e.preventDefault()
    setOcupado(true); setErro('')
    try {
      const s = modo === 'criar' ? await api.criar(nome) : await api.entrar(cod, nome)
      try { localStorage.setItem('mansao-nome', nome.trim()) } catch { /* sem storage */ }
      entrou(s)
    } catch (x) { setErro(x.message); setOcupado(false) }
  }
  return (
    <div className="arquivo-inicio">
      <div className="arquivo-topo">
        <a className="voltar-hub" href="/">← Voltar ao hub</a>
        <span className="marca-hub">GameRoot · Arquivo confidencial</span>
      </div>

      <main className="dossie-inicio">
        <span className="carimbo-inicio" aria-hidden="true">Confidencial</span>

        <div className="foto-inicio">
          <span className="fita fita-esq" aria-hidden="true" />
          <span className="fita fita-dir" aria-hidden="true" />
          <img src="/img/mansao/telas/capa-inicio.webp" alt="Capa de Meia-Noite na Mansão" />
        </div>

        <p className="protocolo-inicio">Caso nº 013 · Jogo de dedução</p>
        <h1 className="titulo-inicio">Meia-Noite<br /><em>na</em> Mansão</h1>
        <p className="resumo-inicio">
          Um crime entre a meia-noite e o amanhecer. Reúna de 3 a 8 detetives,
          interrompa os suspeitos e descubra quem foi.
        </p>

        <div className="pastas-inicio" role="tablist" aria-label="Criar ou entrar numa sala">
          {[['criar', 'Criar sala'], ['entrar', 'Entrar numa sala']].map(([id, t]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={modo === id}
              className={'pasta-inicio' + (modo === id ? ' ativa' : '')}
              onClick={() => { setModo(id); setErro('') }}
            >
              {t}
            </button>
          ))}
        </div>

        <form className="formulario-inicio" onSubmit={enviar}>
          <label className="campo-inicio">
            <span>Detetive responsável</span>
            <input name="nome" value={nome} maxLength={20} placeholder="Seu nome" onChange={(e) => setNome(e.target.value)} />
          </label>

          {modo === 'entrar' && (
            <label className="campo-inicio">
              <span>Código do caso</span>
              <input name="codigo" value={cod} maxLength={5} placeholder="ABCDE" autoCapitalize="characters" onChange={(e) => setCod(e.target.value.toUpperCase())} />
            </label>
          )}

          <button className="abrir-inicio" disabled={ocupado || !nome.trim() || (modo === 'entrar' && cod.length !== 5)}>
            {modo === 'criar' ? 'Criar sala' : 'Entrar no caso'}
          </button>
        </form>

        {erro && <div className="erro-inicio" role="alert">{erro}</div>}

        <p className="rodape-dossie">3 a 8 detetives · uma mesa, um culpado</p>
      </main>
    </div>
  )
}

const MODOS = [
  { id: 'gradual', nome: 'Gradual', texto: 'As cartas chegam aos poucos, rodada a rodada.' },
  { id: 'classico', nome: 'Clássico', texto: 'Todas as cartas são dadas no início. As que sobram ficam à vista.' },
]

function Lobby({ v, codigo, agir, erro, sair }) {
  const [copiado, setCopiado] = useState(false)
  async function copiar() {
    try { await navigator.clipboard.writeText(`${location.origin}/?sala=${codigo}`); setCopiado(true) } catch { /* */ }
  }
  return (
    <main className="inicio">
      <Imagem caminho="telas/sala" rotulo="sala de espera" forma="larga" />
      <p className="sub">Código da sala</p>
      <div className="codigao">{codigo}</div>
      <button className="sec" onClick={copiar}>{copiado ? 'Link copiado' : 'Copiar link de convite'}</button>
      <h3>Modo de jogo</h3>
      <div className="modos">
        {MODOS.map((m) => (
          <button key={m.id} type="button" className={'modo' + (v.modo === m.id ? ' ativo' : '')}
            disabled={v.eu !== 0} onClick={() => agir('modo', { modo: m.id })}>
            <b>{m.nome}</b><small>{m.texto}</small>
          </button>
        ))}
      </div>
      {v.eu !== 0 && <p className="dica">Quem criou a sala escolhe o modo.</p>}
      <h3>Detetives ({v.jogadores.length}/{regras.max_jogadores})</h3>
      <ul className="lista">{v.jogadores.map((j, i) => <li key={i}>{j.nome}{i === v.eu ? ' (você)' : ''}</li>)}</ul>
      {v.eu === 0
        ? <button disabled={v.jogadores.length < regras.min_jogadores} onClick={() => agir('iniciar')}>
            {v.jogadores.length < regras.min_jogadores ? `Faltam ${regras.min_jogadores - v.jogadores.length} para começar` : 'Começar partida'}
          </button>
        : <p>Esperando {v.jogadores[0].nome} começar…</p>}
      {erro && <div className="erro">{erro}</div>}
      <button className="link" onClick={sair}>Voltar ao início</button>
    </main>
  )
}

function Escolha({ v, titulo, aviso, acao, perigo, ocupado, confirmar, fechar }) {
  const [t, setT] = useState({})
  const [aberta, setAberta] = useState('suspeito')
  const ok = t.suspeito && t.arma && t.local
  function pegar(c, id) {
    const n = { ...t, [c]: id }
    setT(n)
    setAberta(['suspeito', 'arma', 'local'].find((k) => !n[k]) || null)
  }
  return (
    <div className={'escolha' + (perigo ? ' acusando' : '')}>
      <div className="bilhete"><b>{titulo}</b><span>{aviso}</span></div>
      <div className="lugares">{['suspeito', 'arma', 'local'].map((c) => (
        <button key={c} data-lugar={c} className={'lugar' + (aberta === c ? ' aberto' : '') + (t[c] ? ' cheio' : '')} onClick={() => setAberta(c)}>
          {t[c] ? <><b>{CAT[c].mapa[t[c]].nome}</b><Imagem key={t[c]} caminho={`${CAT[c].pasta}/${t[c]}`} rotulo="" /></> : <span>{CAT[c].rotulo}</span>}
        </button>))}</div>
      {aberta ? <div className="opcoes">{opcoes(aberta, v).map((o) => (
        <button key={o.id} data-opcao={o.id} className={'mini-carta' + (t[aberta] === o.id ? ' sel' : '')} onClick={() => pegar(aberta, o.id)}>
          <Imagem caminho={`${CAT[aberta].pasta}/${o.id}`} rotulo="" /><b>{o.nome}</b>
        </button>))}</div>
        : <p className="dica centrada">Toque numa carta da mesa para trocar.</p>}
      <div className="acoes">
        <button className={perigo ? 'perigo' : ''} disabled={!ok || ocupado} onClick={() => confirmar(t)}>{acao}</button>
        <button className="sec" onClick={fechar}>Cancelar</button>
      </div>
    </div>
  )
}

function Palpite({ v, agir, ocupado }) {
  const [aberto, setAberto] = useState(false)
  return (
    <>
      <button className="perigo" onClick={() => setAberto(true)}>Fazer palpite final</button>
      {aberto && <Escolha v={v} perigo titulo="Acusação" acao="Confirmar acusação" ocupado={ocupado}
        aviso="Coloque as três cartas na mesa. Se errar, você não pergunta, não interroga e não palpita mais."
        fechar={() => setAberto(false)} confirmar={(t) => { agir('palpite', t); setAberto(false) }} />}
    </>
  )
}

function Tabuleiro({ v, abrir }) {
  const src = useImagem('telas/mapa')
  return (
    <button className="tabuleiro" onClick={abrir} aria-label="Ver o mapa da mansão">
      <span className={'plano' + (src ? ' com-arte' : '')} style={src ? { backgroundImage: `url(${src})` } : undefined}>
        {mapa.grade.flat().map((id) => {
          return <span key={id}><b>{LOCAL[id].nome}</b><small>{quemNoPosto(v, id)}</small></span>
        })}
      </span>
    </button>
  )
}

function Jogo({ v, agir, ocupado, sair, deixar, verMapa }) {
  // key por partida: nada de escolha pela metade sobrando da partida anterior

  const eu = v.jogadores[v.eu]
  let conteudo, vez = null, mesa = false
  if (v.fase === 'fim') conteudo = <Fim v={v} agir={agir} ocupado={ocupado} sair={sair} />
  else if (v.fase === 'interrogatorio') { vez = 'Interrogatório'; conteudo = <Interrogatorio key={v.rodada} v={v} agir={agir} ocupado={ocupado} /> }
  else if (v.fase === 'ultima') { vez = 'Última chance'; conteudo = !eu.ativo || v.ja_palpitei
    ? <div className="caixa"><h2>Última chance</h2><p>Esperando: {v.faltam.join(', ')}</p></div>
    : <div className="caixa"><h2>Última chance</h2><p>Todos decidem ao mesmo tempo. Se ninguém acertar, o assassino foge.</p>
        <Palpite v={v} agir={agir} ocupado={ocupado} />
        <button className="sec" disabled={ocupado} onClick={() => agir('palpite')}>Não vou palpitar</button></div> }
  else {
    mesa = true
    vez = v.vez === v.eu ? 'Sua vez' : `Vez de ${v.jogadores[v.vez].nome}`
    if (v.fase === 'resposta') conteudo = <Resposta v={v} agir={agir} ocupado={ocupado} />
    else if (v.vez === v.eu) conteudo = <MeuTurno key={v.rodada} v={v} agir={agir} ocupado={ocupado} />
    else conteudo = <p className="bilhete solto">Acompanhe as perguntas e vá marcando o bloquinho.</p>
  }
  return (
    <>
      <div className="hud">
        <div className="bilhete vitima">
          <Imagem caminho={`retratos/${v.vitima}`} rotulo={NPC[v.vitima].nome} forma="mini" />
          <div><small>Vítima</small><b>{NPC[v.vitima].nome}</b></div>
        </div>
        {vez && <div className="bilhete turno">{vez}</div>}
      </div>
      {!eu.ativo && v.fase !== 'fim' && <p className="bilhete solto">Você errou o palpite. Continue na mesa para mostrar suas cartas.</p>}
      {mesa && <Tabuleiro v={v} abrir={verMapa} />}
      {conteudo}
      {mesa && v.log.length > 0 && <p className="ultimo">{v.log.at(-1)}</p>}
      {v.fase !== 'fim' && <Saida v={v} agir={agir} deixar={deixar} ocupado={ocupado} />}
    </>
  )
}

function Saida({ v, agir, deixar, ocupado }) {
  const [aberto, setAberto] = useState(false)
  const anfitriao = v.eu === 0
  const confirmar = () => { setAberto(false); return anfitriao ? agir('encerrar') : deixar() }
  return (
    <>
      <button className="link saida" onClick={() => setAberto(true)}>{anfitriao ? 'Encerrar partida' : 'Sair da partida'}</button>
      {aberto && (
        <div className="modal-fundo" onClick={() => setAberto(false)}>
          <div className="caixa modal" role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <h2>{anfitriao ? 'Encerrar a partida?' : 'Sair da partida?'}</h2>
            <p>{anfitriao
              ? 'A partida termina agora para todos, com a tela de derrota. Isso não pode ser desfeito.'
              : 'Suas cartas serão reveladas na hora para os outros jogadores e você não poderá voltar a esta partida.'}</p>
            <div className="botoes">
              <button className="sec" onClick={() => setAberto(false)}>Cancelar</button>
              <button className="perigo" disabled={ocupado} onClick={confirmar}>{anfitriao ? 'Sim, encerrar' : 'Sim, sair'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function MeuTurno({ v, agir, ocupado }) {
  const [aberto, setAberto] = useState(false)
  return (
    <div className="comandos">
      {!v.perguntou
        ? <button onClick={() => setAberto(true)}>Perguntar à mesa</button>
        : <p className="bilhete solto">Pergunta feita.{v.vistos.length > 0 && <> Última carta que te mostraram: <b>{nomeDe(v.vistos.at(-1).carta)}</b> ({v.vistos.at(-1).de}).</>}</p>}
      <div className="par">
        <button className="sec" disabled={ocupado} onClick={() => agir('passar')}>Passar a vez</button>
        <Palpite v={v} agir={agir} ocupado={ocupado} />
      </div>
      {aberto && !v.perguntou && <Escolha v={v} titulo="Pergunta à mesa" acao="Perguntar" ocupado={ocupado}
        aviso="Coloque na mesa um suspeito, uma arma e um local."
        fechar={() => setAberto(false)} confirmar={(t) => { agir('perguntar', t); setAberto(false) }} />}
    </div>
  )
}

function Resposta({ v, agir, ocupado }) {
  const p = v.pergunta
  const minha = p.responde === v.eu
  return (
    <div className="bilhete pergunta-mesa">
      <b>{minha ? `${v.jogadores[v.vez].nome} perguntou a você` : `${v.jogadores[v.vez].nome} perguntou`}</b>
      <span className="pergunta">{NPC[p.suspeito].nome} · {ARMA[p.arma].nome} · {LOCAL[p.local].nome}</span>
      {!minha && <span>Esperando {v.jogadores[p.responde].nome} responder…</span>}
      {minha && (v.uteis?.length
        ? <span>Toque numa carta que brilha e aperte Mostrar.</span>
        : <><span>Você não tem nenhuma dessas cartas.</span>
            <button disabled={ocupado} onClick={() => agir('responder')}>Não posso ajudar</button></>)}
      {minha && v.uteis?.length > 0 && <button className="sec" disabled={ocupado} onClick={() => agir('responder')}>Não posso ajudar</button>}
    </div>
  )
}

function textoPergunta(r) {
  if (r.tipo === 'passou') return 'Quem você viu passar?'
  if (r.tipo === 'suspeita') return 'Você suspeita de alguém?'
  if (r.tipo === 'local') return `Ouviu ou viu algo ${LOCAL[r.alvo].no}?`
  if (r.tipo === 'arma') return `Viu alguém com ${ARMA[r.alvo].frase}?`
  return `O que sabe sobre ${nomeDe(r.alvo)}?`
}

function Interrogatorio({ v, agir, ocupado }) {
  const [npc, setNpc] = useState('')
  const [tipo, setTipo] = useState('')
  const eu = v.jogadores[v.eu]
  const ultima = [...v.respostas].reverse().find((r) => r.rodada === v.rodada)
  if (!eu.ativo || v.ja_interroguei) return (
    <div className="cena">
      {ultima && <>
        <div className="balao"><small>{textoPergunta(ultima)}</small><p>{ultima.texto}</p></div>
        <div className="npc"><Imagem caminho={`retratos/${ultima.npc}`} rotulo={NPC[ultima.npc].nome} /><b>{NPC[ultima.npc].nome}</b></div>
        <p className="dica centrada">Só você viu essa resposta. Conte o que quiser.</p>
      </>}
      <p className="bilhete solto">Esperando: {v.faltam.join(', ')}</p>
    </div>
  )
  if (!npc) return (
    <div className="caixa">
      <h2>Quem você quer interrogar?</h2>
      <div className="retratos">{opcoes('suspeito', v).map((n) => (
        <button key={n.id} data-npc={n.id} onClick={() => setNpc(n.id)}>
          <Imagem caminho={`retratos/${n.id}`} rotulo={n.nome} />
          <b>{n.nome}</b><small>{LOCAL[n.posto].nome}</small>
        </button>))}</div>
    </div>
  )
  const perguntar = (t, alvo) => agir('interrogar', { npc, tipo: t, alvo: alvo || null })
  const precisa = tipo === 'local' || tipo === 'arma'
  return (
    <div className="cena">
      <div className="balao"><p>{precisa ? (tipo === 'local' ? 'Sobre qual lugar?' : 'Sobre qual arma?') : 'O que quer saber, detetive?'}</p></div>
      <div className="npc"><Imagem key={npc} caminho={`retratos/${npc}`} rotulo={NPC[npc].nome} /><b>{NPC[npc].nome}</b></div>
      {precisa ? <div className="falas duas">
        {opcoes(tipo, v).map((o) => <button key={o.id} disabled={ocupado} onClick={() => perguntar(tipo, o.id)}>{o.nome}</button>)}
      </div> : <div className="falas">
        <button data-tipo="passou" disabled={ocupado} onClick={() => perguntar('passou')}>Quem você viu passar?</button>
        <button onClick={() => setTipo('local')}>Ouviu ou viu algo em…</button>
        <button onClick={() => setTipo('arma')}>Viu alguém com…</button>
        <button disabled={ocupado} onClick={() => perguntar('suspeita')}>Você suspeita de alguém?</button>
        {(v.extras || []).map((e) => <button key={e} disabled={ocupado} onClick={() => perguntar('extra', e)}>O que sabe sobre {nomeDe(e)}?</button>)}
      </div>}
      <button className="link" onClick={() => (precisa ? setTipo('') : setNpc(''))}>Voltar</button>
    </div>
  )
}

function Fala({ r }) {
  return (
    <div className="fala">
      <Imagem caminho={`retratos/${r.npc}`} rotulo={NPC[r.npc].nome} forma="mini" />
      <div><small>{hora(r.rodada + 1)} · {NPC[r.npc].nome} · {textoPergunta(r)}</small><p>{r.texto}</p></div>
    </div>
  )
}

const SIGLA = { suspeito: '♟', arma: '†', local: '⌂' }

function Mao({ v, agir, ocupado }) {
  const [sel, setSel] = useState(null)
  const respondendo = v.fase === 'resposta' && v.pergunta.responde === v.eu
  const uteis = (respondendo && v.uteis) || []
  const ordem = Object.keys(CAT)
  const mao = [...v.mao].sort((a, b) => ordem.indexOf(a.split(':')[0]) - ordem.indexOf(b.split(':')[0]))
  if (!mao.length) return null
  return (
    <>
      <MaosArte n={mao.length} />
      {sel && <div className="mao-fundo" onClick={() => setSel(null)} />}
      <div className="mao" style={{ '--n': mao.length }}>
        {mao.map((c, i) => {
          const [cat, id] = c.split(':')
          const desvio = i - (mao.length - 1) / 2
          return (
            <button key={c} data-carta={c} aria-label={nomeDe(c)}
              className={`naipe ${cat}${sel === c ? ' sel' : ''}${uteis.includes(c) ? ' util' : ''}${respondendo && !uteis.includes(c) ? ' apagada' : ''}`}
              style={{ '--giro': `${desvio * Math.min(4, 24 / mao.length)}deg`, '--desce': `${Math.abs(desvio) * Math.min(3, 16 / mao.length)}px` }}
              onClick={() => setSel(sel === c ? null : c)}>
              <span className="canto"><i>{SIGLA[cat]}</i>{nomeDe(c)}</span>
              <Imagem caminho={`${CAT[cat].pasta}/${id}`} rotulo="" />
              <span className="nome">{nomeDe(c)}</span>
              <small>{CAT[cat].rotulo}</small>
            </button>
          )
        })}
      </div>
      {sel && uteis.includes(sel) && (
        <button className="mostrar" disabled={ocupado} onClick={() => { agir('responder', { carta: sel }); setSel(null) }}>
          Mostrar {nomeDe(sel)}
        </button>
      )}
    </>
  )
}

function MaosArte({ n }) {
  const e = useImagem('telas/mao-esquerda'), d = useImagem('telas/mao-direita')
  return (
    <div className="maos-arte" style={{ '--n': n }}>
      {e && <img className="mao-arte esq" src={e} alt="" />}
      {d && <img className="mao-arte dir" src={d} alt="" />}
    </div>
  )
}

function Diario({ v }) {
  return (
    <>
      <h3>Mesa</h3>
      <ul className="lista">{v.jogadores.map((j, i) => (
        <li key={i} className={(j.ativo ? '' : 'fora') + (j.saiu ? ' saiu' : '')}>
          <div>
            {j.nome}{i === v.eu ? ' (você)' : ''}{j.saiu && ' · saiu'}
            {j.saiu && <small className="reveladas">Cartas reveladas: {j.reveladas.length ? j.reveladas.map(nomeDe).join(', ') : 'nenhuma'}</small>}
          </div>
          <span>{j.cartas} {j.cartas === 1 ? 'carta' : 'cartas'}</span>
        </li>))}</ul>
      <div className="vitima baralho">
        <Imagem caminho="cartas/verso" rotulo="verso" forma="mini" />
        <div><small>Baralho</small><b>{v.baralho} {v.baralho === 1 ? 'carta restante' : 'cartas restantes'}</b></div>
      </div>
      {v.reveladas.length > 0 && <>
        <h3>Cartas reveladas do baralho</h3>
        <ul className="lista">{v.reveladas.map((c) => <li key={c}>{nomeDe(c)} <span>{CAT[c.split(':')[0]].rotulo}</span></li>)}</ul>
      </>}
      <h3>Cartas que te mostraram</h3>
      {v.vistos.length ? <ul className="lista">{v.vistos.map((x, i) => <li key={i}>{nomeDe(x.carta)} <span>de {x.de}</span></li>)}</ul> : <p className="dica">Nenhuma ainda.</p>}
      <h3>Seus interrogatórios</h3>
      {v.respostas.length ? v.respostas.map((r, i) => <Fala key={i} r={r} />) : <p className="dica">O primeiro interrogatório é às 22h30.</p>}
      <h3>O que aconteceu</h3>
      <ul className="log">{[...v.log].reverse().map((l, i) => <li key={v.log.length - i}>{l}</li>)}</ul>
    </>
  )
}

const CICLO = [undefined, 'descartado', 'suspeito', 'duvida']
const SIMBOLO = { descartado: '✕', suspeito: '!', duvida: '?' }

function Bloquinho({ v, sessao, depois }) {
  const chave = 'mansao-notas-' + sessao.codigo + '-' + v.eu + '-' + v.partida
  const [notas, setNotas] = useState(() => {
    try { return JSON.parse(localStorage.getItem(chave)) || v.notas } catch { return v.notas }
  })
  const [estado, setEstado] = useState('')
  const fila = useRef(Promise.resolve())
  const timer = useRef()
  const faseAtual = useRef(v.fase)
  faseAtual.current = v.fase

  function mudar(n) {
    setNotas(n)
    try { localStorage.setItem(chave, JSON.stringify(n)) } catch { /* */ }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      fila.current = fila.current.then(async () => {
        try {
          await api.agir(sessao, 'anotar', n)
          setEstado('')
          if (faseAtual.current === 'interrogatorio') depois()
        } catch { setEstado('Não consegui salvar no servidor. Suas anotações estão guardadas neste aparelho.') }
      })
    }, 500)
  }
  function tocar(k) {
    const prox = CICLO[(CICLO.indexOf(notas.marcas[k]) + 1) % CICLO.length]
    const marcas = { ...notas.marcas }
    if (prox) marcas[k] = prox; else delete marcas[k]
    mudar({ ...notas, marcas })
  }
  return (
    <>
      <p className="dica">Toque para alternar: vazio, ✕ descartado, ! suspeito, ? dúvida.</p>
      {Object.keys(CAT).map((c) => <section key={c}>
        <h3>{CAT[c].titulo}</h3>
        <div className="grade">{opcoes(c, v).map((o) => {
          const k = `${c}:${o.id}`, m = notas.marcas[k]
          return <button key={k} data-k={k} className={'item ' + (m || '')} onClick={() => tocar(k)}>
            <span>{o.nome}</span><i>{SIMBOLO[m] || ''}</i>
          </button>
        })}</div>
      </section>)}
      <h3>Anotações</h3>
      <textarea rows={6} value={notas.texto} maxLength={4000} onChange={(e) => mudar({ ...notas, texto: e.target.value })} />
      {estado && <p className="aviso">{estado}</p>}
    </>
  )
}

const ACESS = { luvas: 'luvas', oculos: 'óculos', chapeu: 'chapéu' }
function Mansao({ v }) {
  return (
    <>
      <h3>Mapa</h3>
      <Imagem caminho="telas/mapa" rotulo="mapa da mansão" />
      <div className="mapa">{mapa.grade.flat().map((id) => {
        return <div key={id}><b>{LOCAL[id].nome}</b><small>{quemNoPosto(v, id, '—')}</small></div>
      })}</div>
      <p className="dica">Cada pessoa percebe o próprio posto e os cômodos colados nele (cima, baixo, esquerda e direita).</p>
      <h3>Quem estava na festa</h3>
      {npcsAtivos(v).map((n) => <div key={n.id} className={'ficha' + (n.id === v.vitima ? ' morta' : '')}>
        <Imagem caminho={`retratos/${n.id}`} rotulo={n.nome} />
        <div>
          <b>{n.nome}{n.id === v.vitima ? ' (vítima)' : ''}</b> <small>{n.papel} · {LOCAL[n.posto].nome}</small>
          <p>Roupa {n.roupa}{n.cor ? ` (${n.cor})` : ''} · {ACESS[n.acessorio]} · {n.mao}</p>
          <p>Rival: <b>{NPC[n.rival].nome}</b>. {n.intriga}</p>
        </div>
      </div>)}
    </>
  )
}

function Fim({ v, agir, ocupado, sair }) {
  const venceu = v.vencedores.length > 0
  const s = v.solucao
  return (
    <div className="caixa fim">
      <Imagem caminho={`telas/${venceu ? 'vitoria' : 'derrota'}`} rotulo={venceu ? 'vitória' : 'derrota'} forma="larga" />
      <h2>{venceu ? 'Caso resolvido' : v.encerrada ? 'Partida encerrada' : 'O assassino fugiu'}</h2>
      {v.encerrada && <p>{v.jogadores[0].nome} encerrou a partida.</p>}
      {venceu && <p>{v.vencedores.join(' e ')} {v.vencedores.length > 1 ? 'descobriram' : 'descobriu'} a verdade.</p>}
      <div className="cartas tres">
        {[['suspeito', s.suspeito], ['arma', s.arma], ['local', s.local]].map(([c, id]) => (
          <div key={c} className="carta"><Imagem caminho={`${CAT[c].pasta}/${id}`} rotulo={CAT[c].mapa[id].nome} /><b>{CAT[c].mapa[id].nome}</b></div>))}
      </div>
      {v.eu === 0 ? <>
        <button disabled={ocupado} onClick={() => agir('revanche')}>Jogar de novo</button>
        <button className="sec" disabled={ocupado} onClick={() => agir('revanche', { tipo: 'sala' })}>Chamar mais gente antes</button>
      </> : <p className="dica">Esperando {v.jogadores[0].nome} começar outra partida…</p>}
      <button className="link" onClick={sair}>Sair da sala</button>
    </div>
  )
}
