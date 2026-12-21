// Motor do Panela em Jogo: funções puras que recebem o estado e devolvem outro.
import {
  CARTA,
  CONJUNTOS,
  INGREDIENTES,
  PREPAROS,
  PREPARO_POR_ID,
  RECEITAS,
  RECEITA_POR_ID,
  atendeSlot,
  pontosDaReceita,
} from './conteudo.js'

const LIMITE_MAO = 7
const ACOES_POR_TURNO = 2

function copia(estado) {
  return structuredClone(estado)
}

function embaralhar(lista) {
  const a = [...lista]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function instancia(estado, tipo) {
  return { iid: `c${estado.contador++}`, tipo }
}

function registrar(estado, texto) {
  estado.log.unshift({ rodada: estado.rodada, texto })
  estado.log = estado.log.slice(0, 40)
}

function repor(estado, tipo, idx) {
  const baralho = estado.baralhos[tipo]
  estado.mercados[tipo][idx] = baralho.length ? instancia(estado, baralho.pop()) : null
}

export function podePagar(mao, custo) {
  const copia = mao.map((c) => c.tipo)
  for (const t of custo) {
    const i = copia.indexOf(t)
    if (i < 0) return false
    copia.splice(i, 1)
  }
  return true
}

function pagar(estado, jogador, custo) {
  for (const t of custo) {
    const i = jogador.mao.findIndex((c) => c.tipo === t)
    const [c] = jogador.mao.splice(i, 1)
    estado.descarte.ingredientes.push(c.tipo)
  }
}

function comprarIngrediente(estado, jogador) {
  if (!estado.baralhos.ingredientes.length) {
    if (!estado.descarte.ingredientes.length) return
    estado.baralhos.ingredientes = embaralhar(estado.descarte.ingredientes)
    estado.descarte.ingredientes = []
  }
  const tipo = estado.baralhos.ingredientes.pop()
  jogador.mao.push(instancia(estado, tipo))
}

function acharCombinacao(instancias, slots, alvoIid) {
  const usados = new Set()

  function buscar(i, usouAlvo) {
    if (i === slots.length) return usouAlvo ? [...usados] : null
    for (const inst of instancias) {
      if (usados.has(inst.iid)) continue
      if (!atendeSlot(RECEITA_POR_ID[inst.tipo], slots[i])) continue
      usados.add(inst.iid)
      const achou = buscar(i + 1, usouAlvo || inst.iid === alvoIid)
      if (achou) return achou
      usados.delete(inst.iid)
    }
    return null
  }

  return buscar(0, false)
}

function checarConjuntos(estado, jogador, novaInstancia) {
  for (const conjunto of CONJUNTOS) {
    const jaUsados = new Set(jogador.usados[conjunto.id] || [])
    const disponiveis = jogador.receitas.filter((r) => !jaUsados.has(r.iid))
    const combinacao = acharCombinacao(disponiveis, conjunto.slots, novaInstancia.iid)
    if (!combinacao) continue

    jogador.usados[conjunto.id] = [...(jogador.usados[conjunto.id] || []), ...combinacao]
    jogador.pontos += conjunto.bonus
    jogador.conjuntos.push({ id: conjunto.id, nome: conjunto.nome, bonus: conjunto.bonus })
    registrar(estado, `${jogador.nome} completou o conjunto ${conjunto.nome} (+${conjunto.bonus} pontos).`)
  }
}

export function semReceitaCompravel(estado) {
  return estado.mercados.receitas.every((inst) => {
    if (!inst) return true
    const receita = RECEITA_POR_ID[inst.tipo]
    return !estado.jogadores.some((j) => podePagar(j.mao, receita.custo))
  })
}

export function finalizar(estado) {
  estado.fase = 'fim'
  estado.troca = null
  estado.pendente = null
  const maior = Math.max(...estado.jogadores.map((j) => j.pontos))
  estado.vencedores = estado.jogadores.filter((j) => j.pontos === maior).map((j) => j.id)
  const nomes = estado.jogadores.filter((j) => estado.vencedores.includes(j.id)).map((j) => j.nome)
  registrar(estado, `Fim da partida. ${nomes.join(' e ')} ${nomes.length > 1 ? 'vencem' : 'vence'} com ${maior} pontos.`)
}

export function criarPartida(nomes) {
  const estado = {
    jogadores: nomes.map((nome, i) => ({
      id: i,
      nome,
      mao: [],
      receitas: [],
      preparos: [],
      pontos: 0,
      conjuntos: [],
      usados: {},
    })),
    atual: 0,
    inicio: 0,
    acoes: ACOES_POR_TURNO,
    mercados: { receitas: [null, null, null], preparos: [null, null, null] },
    baralhos: {
      ingredientes: embaralhar(INGREDIENTES.flatMap((c) => [c.id, c.id, c.id])),
      receitas: embaralhar(RECEITAS.map((r) => r.id)),
      preparos: embaralhar(PREPAROS.flatMap((p) => [p.id, p.id])),
    },
    descarte: { ingredientes: [], receitas: [], preparos: [] },
    fase: 'passar',
    pendente: null,
    troca: null,
    log: [],
    rodada: 1,
    turno: 1,
    comprasRodada: 0,
    rodadasSemCompra: 0,
    contador: 0,
    vencedores: [],
  }

  for (let n = 0; n < 5; n++) {
    for (const j of estado.jogadores) {
      j.mao.push(instancia(estado, estado.baralhos.ingredientes.pop()))
    }
  }

  for (const tipo of ['receitas', 'preparos']) {
    for (let i = 0; i < 3; i++) repor(estado, tipo, i)
  }

  // Garante que o mercado inicial tenha ao menos uma receita comprável.
  let tentativas = 0
  while (semReceitaCompravel(estado) && tentativas < 30) {
    tentativas += 1
    const abertas = estado.mercados.receitas.filter(Boolean).map((i) => i.tipo)
    estado.baralhos.receitas = embaralhar([...estado.baralhos.receitas, ...abertas])
    for (let i = 0; i < 3; i++) {
      estado.mercados.receitas[i] = null
      repor(estado, 'receitas', i)
    }
  }

  estado.inicio = Math.floor(Math.random() * estado.jogadores.length)
  estado.atual = estado.inicio
  registrar(estado, `A mesa está posta. ${estado.jogadores[estado.atual].nome} começa a partida.`)
  return estado
}

export function iniciarTurno(estado) {
  const novo = copia(estado)
  novo.fase = 'turno'
  return novo
}

export function comprarReceita(estado, idx) {
  if (estado.fase !== 'turno' || estado.acoes <= 0) return estado
  const inst = estado.mercados.receitas[idx]
  if (!inst) return estado
  const jogador = estado.jogadores[estado.atual]
  const receita = RECEITA_POR_ID[inst.tipo]
  if (!podePagar(jogador.mao, receita.custo)) return estado

  const novo = copia(estado)
  const j = novo.jogadores[novo.atual]
  pagar(novo, j, receita.custo)
  novo.mercados.receitas[idx] = null
  j.receitas.push(inst)
  j.pontos += pontosDaReceita(receita)
  checarConjuntos(novo, j, inst)
  repor(novo, 'receitas', idx)
  novo.acoes -= 1
  novo.comprasRodada += 1
  novo.rodadasSemCompra = 0
  registrar(novo, `${j.nome} comprou ${receita.nome} (+${pontosDaReceita(receita)} pontos).`)

  return novo
}

export function comprarPreparo(estado, idx) {
  if (estado.fase !== 'turno' || estado.acoes <= 0) return estado
  const inst = estado.mercados.preparos[idx]
  if (!inst) return estado
  const jogador = estado.jogadores[estado.atual]
  const preparo = PREPARO_POR_ID[inst.tipo]
  if (!podePagar(jogador.mao, preparo.custo)) return estado

  const novo = copia(estado)
  const j = novo.jogadores[novo.atual]
  pagar(novo, j, preparo.custo)
  novo.mercados.preparos[idx] = null
  j.preparos.push({ ...inst, usos: 3 })
  repor(novo, 'preparos', idx)
  novo.acoes -= 1
  registrar(novo, `${j.nome} comprou o preparo ${preparo.nome}.`)
  return novo
}

export function processar(estado, prepIid, de, para) {
  if (estado.fase !== 'turno' || estado.acoes <= 0) return estado
  const jogador = estado.jogadores[estado.atual]
  const prep = jogador.preparos.find((p) => p.iid === prepIid && p.usos > 0)
  if (!prep) return estado
  const definicao = PREPARO_POR_ID[prep.tipo]
  const transformacao = definicao.transformacoes.find((t) => t.de === de && t.para === para)
  if (!transformacao) return estado
  const idx = jogador.mao.findIndex((c) => c.tipo === de)
  if (idx < 0) return estado

  const novo = copia(estado)
  const j = novo.jogadores[novo.atual]
  const p = j.preparos.find((x) => x.iid === prepIid)
  const [base] = j.mao.splice(idx, 1)
  novo.descarte.ingredientes.push(base.tipo)
  j.mao.push(instancia(novo, para))
  p.usos -= 1
  if (p.usos <= 0) {
    j.preparos = j.preparos.filter((x) => x.iid !== prepIid)
    novo.descarte.preparos.push(p.tipo)
  }
  novo.acoes -= 1
  const nomeBase = CARTA[de]?.nome || de
  const nomeFinal = CARTA[para]?.nome || para
  registrar(novo, `${j.nome} processou ${nomeBase} em ${nomeFinal}.`)
  return novo
}

export function proporTroca(estado, alvo, oferecidos) {
  if (estado.fase !== 'turno' || estado.acoes <= 0) return estado
  if (alvo === estado.atual) return estado
  if (!oferecidos.length || oferecidos.length > 7) return estado
  const jogador = estado.jogadores[estado.atual]
  if (!oferecidos.every((iid) => jogador.mao.some((c) => c.iid === iid))) return estado

  const novo = copia(estado)
  novo.troca = {
    de: novo.atual,
    para: alvo,
    oferecidos,
    etapa: 'passar',
    resultado: null,
    dados: [],
  }
  novo.fase = 'troca'
  return novo
}

export function passarTroca(estado) {
  if (estado.fase !== 'troca' || !estado.troca) return estado
  const novo = copia(estado)
  novo.troca.etapa = 'responder'
  return novo
}

export function responderTroca(estado, aceita, dados) {
  if (estado.fase !== 'troca' || !estado.troca || estado.troca.etapa !== 'responder') return estado
  const novo = copia(estado)
  const t = novo.troca
  const proponente = novo.jogadores[t.de]
  const alvo = novo.jogadores[t.para]

  if (aceita) {
    if (dados.length !== t.oferecidos.length) return estado
    if (!dados.every((iid) => alvo.mao.some((c) => c.iid === iid))) return estado

    const recebidos = proponente.mao.filter((c) => t.oferecidos.includes(c.iid))
    proponente.mao = proponente.mao.filter((c) => !t.oferecidos.includes(c.iid))
    const entregues = alvo.mao.filter((c) => dados.includes(c.iid))
    alvo.mao = alvo.mao.filter((c) => !dados.includes(c.iid))
    proponente.mao.push(...entregues)
    alvo.mao.push(...recebidos)
    t.dados = dados
    novo.acoes -= 1
    t.resultado = `Troca feita entre ${proponente.nome} e ${alvo.nome} (${dados.length} ingrediente${dados.length > 1 ? 's' : ''} de cada lado).`
    registrar(novo, t.resultado)
  } else {
    t.resultado = `${alvo.nome} recusou a troca.`
    registrar(novo, t.resultado)
  }

  t.etapa = 'resultado'
  return novo
}

export function concluirTroca(estado) {
  if (estado.fase !== 'troca') return estado
  const novo = copia(estado)
  novo.troca = null
  novo.fase = 'turno'
  return novo
}

export function encerrarTurno(estado) {
  if (estado.fase !== 'turno') return estado
  const novo = copia(estado)
  const jogador = novo.jogadores[novo.atual]
  const antes = jogador.mao.length
  comprarIngrediente(novo, jogador)
  const comprada = jogador.mao.length > antes ? jogador.mao.at(-1) : null
  if (comprada) {
    const nome = CARTA[comprada.tipo]?.nome || comprada.tipo
    registrar(novo, `${jogador.nome} comprou ${nome} no fim do turno.`)
  }

  if (jogador.mao.length > LIMITE_MAO) {
    novo.fase = 'descarte'
    novo.pendente = { jogador: novo.atual, excesso: jogador.mao.length - LIMITE_MAO }
    return novo
  }

  return virar(novo)
}

export function descartar(estado, iids) {
  if (estado.fase !== 'descarte' || !estado.pendente) return estado
  if (iids.length !== estado.pendente.excesso) return estado
  const novo = copia(estado)
  const jogador = novo.jogadores[novo.pendente.jogador]
  if (!iids.every((iid) => jogador.mao.some((c) => c.iid === iid))) return estado

  for (const iid of iids) {
    const i = jogador.mao.findIndex((c) => c.iid === iid)
    const [c] = jogador.mao.splice(i, 1)
    novo.descarte.ingredientes.push(c.tipo)
  }
  registrar(novo, `${jogador.nome} descartou ${iids.length} ingrediente${iids.length > 1 ? 's' : ''}.`)
  novo.pendente = null
  return virar(novo)
}

function virar(estado) {
  const n = estado.jogadores.length
  const proximo = (estado.atual + 1) % n

  if (proximo === estado.inicio) {
    if (estado.comprasRodada === 0) estado.rodadasSemCompra += 1
    else estado.rodadasSemCompra = 0
    estado.comprasRodada = 0
    estado.rodada += 1
    const mercadoVazio = estado.mercados.receitas.every((r) => !r)
    if (estado.rodadasSemCompra >= 2 || mercadoVazio) {
      finalizar(estado)
      return estado
    }
  }

  estado.atual = proximo
  estado.acoes = ACOES_POR_TURNO
  estado.turno = (estado.turno || 1) + 1
  estado.fase = 'passar'

  return estado
}

export function ranking(estado) {
  return [...estado.jogadores].sort((a, b) => b.pontos - a.pontos || b.receitas.length - a.receitas.length)
}
