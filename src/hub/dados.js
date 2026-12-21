// Catálogo local do hub. Quando a API /api/jogos existir, isto vira o fetch dela.

export const jogosIniciais = [
  {
    id: 'meia-noite-na-mansao',
    nome: 'Meia-Noite na Mansão',
    descricao: 'Mistério de detetive com salas online.',
    descricaoLonga:
      'Interrogue suspeitos, cruze pistas e descubra o culpado antes do amanhecer. Um mistério de detetive para jogar com os amigos.',
    capa: '/img/mansao/telas/capa.webp',
    rota: '/jogo/meia-noite-na-mansao',
    status: 'disponivel',
    genero: 'Mistério',
    jogadores: '3–8 jogadores',
    ordem: 1,
  },
  {
    id: 'panela-em-jogo',
    nome: 'Panela em Jogo',
    descricao: 'Cartas de culinária: ingredientes, preparos e receitas.',
    descricaoLonga:
      'Colete ingredientes, processe alimentos e monte receitas para fechar conjuntos e somar pontos.',
    capa: '/img/panela-em-jogo/capa.webp',
    emoji: '🍲',
    rota: '/jogo/panela-em-jogo',
    status: 'disponivel',
    genero: 'Cartas',
    jogadores: '2–8 jogadores',
    ordem: 2,
  },
  {
    id: 'vale-sereno',
    nome: 'Vale Sereno',
    descricao: 'Cuide de um cantinho tranquilo no campo.',
    capa: '/img/mansao/locais/varanda.webp',
    rota: null,
    status: 'em-breve',
    genero: 'Simulação',
    jogadores: '1 jogador',
    ordem: 3,
  },
  {
    id: 'biblioteca-arcana',
    nome: 'Biblioteca Arcana',
    descricao: 'Puzzles e segredos escondidos entre livros e magia.',
    capa: '/img/mansao/locais/biblioteca.webp',
    rota: null,
    status: 'em-breve',
    genero: 'Puzzle',
    jogadores: '1 jogador',
    ordem: 4,
  },
]

export const jogoDestaque = jogosIniciais[0]
