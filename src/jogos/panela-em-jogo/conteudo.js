// Conteúdo do Panela em Jogo.
// Base: documentos em desenvolvimento/panela-em-jogo (projeto "Restaurante").
// Os 4 ingredientes que faltavam para fechar 20 tipos foram definidos aqui:
// cebola, alho, limão e chocolate.

export const NIVEIS = {
  1: { nome: 'Bar', pontos: 10 },
  2: { nome: 'Lanchonete', pontos: 12 },
  3: { nome: 'Restaurante', pontos: 15 },
  4: { nome: 'Michelin', pontos: 20 },
}

export const INGREDIENTES = [
  { id: 'ovo', nome: 'Ovo', emoji: '🥚' },
  { id: 'farinha', nome: 'Farinha', emoji: '🌾' },
  { id: 'leite', nome: 'Leite', emoji: '🥛' },
  { id: 'manteiga', nome: 'Manteiga', emoji: '🧈' },
  { id: 'acucar', nome: 'Açúcar', emoji: '🍬' },
  { id: 'morango', nome: 'Morango', emoji: '🍓' },
  { id: 'banana', nome: 'Banana', emoji: '🍌' },
  { id: 'maca', nome: 'Maçã', emoji: '🍎' },
  { id: 'arroz', nome: 'Arroz', emoji: '🍚' },
  { id: 'macarrao', nome: 'Macarrão', emoji: '🍝' },
  { id: 'carne', nome: 'Carne', emoji: '🥩' },
  { id: 'frango', nome: 'Frango', emoji: '🍗' },
  { id: 'peixe', nome: 'Peixe', emoji: '🐟' },
  { id: 'tomate', nome: 'Tomate', emoji: '🍅' },
  { id: 'batata', nome: 'Batata', emoji: '🥔' },
  { id: 'queijo', nome: 'Queijo', emoji: '🧀' },
  { id: 'cebola', nome: 'Cebola', emoji: '🧅' },
  { id: 'alho', nome: 'Alho', emoji: '🧄' },
  { id: 'limao', nome: 'Limão', emoji: '🍋' },
  { id: 'chocolate', nome: 'Chocolate', emoji: '🍫' },
]

export const PROCESSADOS = [
  { id: 'ovo-frito', nome: 'Ovo frito', emoji: '🍳' },
  { id: 'ovo-mexido', nome: 'Ovo mexido', emoji: '🍳' },
  { id: 'ovo-cozido', nome: 'Ovo cozido', emoji: '🥚' },
  { id: 'arroz-cozido', nome: 'Arroz cozido', emoji: '🍚' },
  { id: 'pao', nome: 'Pão assado', emoji: '🥖' },
  { id: 'batata-assada', nome: 'Batata assada', emoji: '🥔' },
  { id: 'carne-grelhada', nome: 'Carne grelhada', emoji: '🥩' },
  { id: 'peixe-grelhado', nome: 'Peixe grelhado', emoji: '🐟' },
  { id: 'molho-de-tomate', nome: 'Molho de tomate', emoji: '🥫' },
  { id: 'creme', nome: 'Creme', emoji: '🥛' },
]

const TODOS_INGREDIENTES = [...INGREDIENTES, ...PROCESSADOS]

export const CARTA = Object.fromEntries(TODOS_INGREDIENTES.map((c) => [c.id, c]))

export const PROCESSADO = new Set(PROCESSADOS.map((c) => c.id))

export const PREPAROS = [
  {
    id: 'fogao',
    nome: 'Fogão',
    emoji: '♨️',
    custo: ['arroz'],
    transformacoes: [
      { de: 'arroz', para: 'arroz-cozido' },
      { de: 'ovo', para: 'ovo-cozido' },
    ],
  },
  {
    id: 'frigideira',
    nome: 'Frigideira',
    emoji: '🍳',
    custo: ['ovo'],
    transformacoes: [
      { de: 'ovo', para: 'ovo-frito' },
      { de: 'ovo', para: 'ovo-mexido' },
    ],
  },
  {
    id: 'forno',
    nome: 'Forno',
    emoji: '🔥',
    custo: ['farinha'],
    transformacoes: [
      { de: 'farinha', para: 'pao' },
      { de: 'batata', para: 'batata-assada' },
    ],
  },
  {
    id: 'panela',
    nome: 'Panela',
    emoji: '🍲',
    custo: ['tomate'],
    transformacoes: [
      { de: 'tomate', para: 'molho-de-tomate' },
      { de: 'leite', para: 'creme' },
    ],
  },
  {
    id: 'grelha',
    nome: 'Grelha',
    emoji: '🍢',
    custo: ['carne'],
    transformacoes: [
      { de: 'carne', para: 'carne-grelhada' },
      { de: 'peixe', para: 'peixe-grelhado' },
    ],
  },
]

export const PREPARO_POR_ID = Object.fromEntries(PREPAROS.map((p) => [p.id, p]))

// 40 receitas: 12 Bar, 12 Lanchonete, 10 Restaurante, 6 Michelin.
export const RECEITAS = [
  // Nível 1 - Bar (entrada: custo de 1 ingrediente básico)
  { id: 'cafe-com-leite', nome: 'Café com leite', emoji: '☕', nivel: 1, custo: ['leite'], tags: [] },
  { id: 'vitamina-de-banana', nome: 'Vitamina de banana', emoji: '🥤', nivel: 1, custo: ['banana'], tags: ['fruta'] },
  { id: 'pao-com-manteiga', nome: 'Pão com manteiga', emoji: '🍞', nivel: 1, custo: ['manteiga'], tags: [] },
  { id: 'ovo-frito', nome: 'Ovo frito', emoji: '🍳', nivel: 1, custo: ['ovo'], tags: [] },
  { id: 'batata-frita', nome: 'Batata frita', emoji: '🍟', nivel: 1, custo: ['batata'], tags: ['fast-food'] },
  { id: 'milk-shake', nome: 'Milk-shake', emoji: '🥤', nivel: 1, custo: ['morango'], tags: ['fast-food'] },
  { id: 'pao-de-queijo', nome: 'Pão de queijo', emoji: '🧀', nivel: 1, custo: ['queijo'], tags: ['brasil'] },
  { id: 'farofa', nome: 'Farofa', emoji: '🥘', nivel: 1, custo: ['farinha'], tags: ['brasil'] },
  { id: 'brigadeiro', nome: 'Brigadeiro', emoji: '🍫', nivel: 1, custo: ['acucar'], tags: ['brasil'] },
  { id: 'salada-de-frutas', nome: 'Salada de frutas', emoji: '🍓', nivel: 1, custo: ['banana'], tags: ['fruta'] },
  { id: 'bruschetta', nome: 'Bruschetta', emoji: '🍅', nivel: 1, custo: ['tomate'], tags: ['italiana'] },
  { id: 'compota-de-maca', nome: 'Compota de maçã', emoji: '🍎', nivel: 1, custo: ['maca'], tags: ['fruta'] },

  // Nível 2 - Lanchonete
  { id: 'panquecas', nome: 'Panquecas', emoji: '🥞', nivel: 2, custo: ['farinha', 'ovo'], tags: [] },
  { id: 'hamburguer', nome: 'Hambúrguer', emoji: '🍔', nivel: 2, custo: ['pao', 'queijo'], tags: ['fast-food'] },
  { id: 'pizza', nome: 'Pizza', emoji: '🍕', nivel: 2, custo: ['farinha', 'queijo'], tags: ['italiana'] },
  { id: 'macarrao-ao-molho', nome: 'Macarrão ao molho', emoji: '🍝', nivel: 2, custo: ['macarrao', 'tomate'], tags: ['italiana'] },
  { id: 'omelete', nome: 'Omelete', emoji: '🍳', nivel: 2, custo: ['ovo', 'queijo'], tags: [] },
  { id: 'misto-quente', nome: 'Misto-quente', emoji: '🥪', nivel: 2, custo: ['pao', 'manteiga'], tags: ['fast-food'] },
  { id: 'sopa-de-legumes', nome: 'Sopa de legumes', emoji: '🍲', nivel: 2, custo: ['batata', 'tomate'], tags: [] },
  { id: 'arroz-com-ovo', nome: 'Arroz com ovo', emoji: '🍚', nivel: 2, custo: ['arroz', 'ovo'], tags: [] },
  { id: 'tempura', nome: 'Tempurá', emoji: '🍤', nivel: 2, custo: ['peixe', 'farinha'], tags: ['japonesa'] },
  { id: 'pao-chines', nome: 'Pão chinês', emoji: '🥟', nivel: 2, custo: ['farinha', 'carne'], tags: ['chinesa'] },
  { id: 'arroz-coreano', nome: 'Arroz coreano', emoji: '🍚', nivel: 2, custo: ['arroz', 'tomate'], tags: ['coreana'] },
  { id: 'coxinha', nome: 'Coxinha', emoji: '🍗', nivel: 2, custo: ['frango', 'farinha'], tags: ['brasil'] },

  // Nível 3 - Restaurante
  { id: 'risoto', nome: 'Risoto', emoji: '🍚', nivel: 3, custo: ['arroz-cozido', 'queijo'], tags: ['italiana'] },
  { id: 'ramen', nome: 'Ramen', emoji: '🍜', nivel: 3, custo: ['macarrao', 'ovo-cozido'], tags: ['japonesa'] },
  { id: 'feijoada', nome: 'Feijoada', emoji: '🍲', nivel: 3, custo: ['carne-grelhada', 'arroz'], tags: ['brasil'] },
  { id: 'sushi', nome: 'Sushi', emoji: '🍣', nivel: 3, custo: ['arroz-cozido', 'peixe'], tags: ['japonesa'] },
  { id: 'lasanha', nome: 'Lasanha', emoji: '🍝', nivel: 3, custo: ['macarrao', 'molho-de-tomate'], tags: ['italiana'] },
  { id: 'frango-assado', nome: 'Frango assado', emoji: '🍗', nivel: 3, custo: ['frango', 'batata'], tags: [] },
  { id: 'peixe-assado', nome: 'Peixe assado', emoji: '🐟', nivel: 3, custo: ['peixe-grelhado', 'batata'], tags: [] },
  { id: 'torta-de-maca', nome: 'Torta de maçã', emoji: '🥧', nivel: 3, custo: ['maca', 'farinha'], tags: ['fruta'] },
  { id: 'hamburguer-artesanal', nome: 'Hambúrguer artesanal', emoji: '🍔', nivel: 3, custo: ['carne-grelhada', 'pao'], tags: ['fast-food'] },
  { id: 'bibimbap', nome: 'Bibimbap', emoji: '🍲', nivel: 3, custo: ['arroz-cozido', 'ovo'], tags: ['coreana'] },

  // Nível 4 - Michelin
  { id: 'sushi-do-chef', nome: 'Sushi do chef', emoji: '🍣', nivel: 4, custo: ['arroz-cozido', 'peixe-grelhado'], tags: ['japonesa'] },
  { id: 'feijoada-do-chef', nome: 'Feijoada do chef', emoji: '🍲', nivel: 4, custo: ['carne-grelhada', 'arroz-cozido'], tags: ['brasil'] },
  { id: 'pizza-margherita', nome: 'Pizza margherita', emoji: '🍕', nivel: 4, custo: ['pao', 'queijo', 'molho-de-tomate'], tags: ['italiana'] },
  { id: 'ramen-premium', nome: 'Ramen premium', emoji: '🍜', nivel: 4, custo: ['macarrao', 'creme', 'ovo-frito'], tags: ['japonesa'] },
  { id: 'frango-ao-forno', nome: 'Frango ao forno', emoji: '🍗', nivel: 4, custo: ['frango', 'batata-assada'], tags: [] },
  { id: 'torta-de-frutas', nome: 'Torta de frutas', emoji: '🥧', nivel: 4, custo: ['maca', 'morango', 'farinha'], tags: ['fruta'] },
]

export const RECEITA_POR_ID = Object.fromEntries(RECEITAS.map((r) => [r.id, r]))

export const CONJUNTOS = [
  {
    id: 'cafe-da-manha',
    nome: 'Café da manhã',
    bonus: 15,
    slots: [{ receita: 'panquecas' }, { receita: 'cafe-com-leite' }, { tag: 'fruta' }],
  },
  {
    id: 'brasil',
    nome: 'Sabores do Brasil',
    bonus: 20,
    slots: [{ tag: 'brasil' }, { tag: 'brasil' }, { tag: 'brasil' }],
  },
  {
    id: 'asiatica',
    nome: 'Rota Asiática',
    bonus: 25,
    slots: [{ tag: 'japonesa' }, { tag: 'chinesa' }, { tag: 'coreana' }],
  },
  {
    id: 'michelin',
    nome: 'Estrelas Michelin',
    bonus: 40,
    slots: [{ nivel: 4 }, { nivel: 4 }, { nivel: 4 }],
  },
  {
    id: 'fast-food',
    nome: 'Fast Food',
    bonus: 20,
    slots: [
      { nivel: 1, tag: 'fast-food' },
      { nivel: 2, tag: 'fast-food' },
      { nivel: 3, tag: 'fast-food' },
    ],
  },
  {
    id: 'italiana',
    nome: 'Tradição Italiana',
    bonus: 20,
    slots: [{ tag: 'italiana' }, { tag: 'italiana' }, { tag: 'italiana' }],
  },
]

export const CONJUNTO_POR_ID = Object.fromEntries(CONJUNTOS.map((c) => [c.id, c]))

export function pontosDaReceita(receita) {
  return NIVEIS[receita.nivel].pontos
}

export function atendeSlot(receita, slot) {
  if (slot.receita && receita.id !== slot.receita) return false
  if (slot.nivel && receita.nivel !== slot.nivel) return false
  if (slot.tag && !receita.tags.includes(slot.tag)) return false
  return true
}
