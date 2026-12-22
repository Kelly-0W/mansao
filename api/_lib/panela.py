"""Regras do Panela em Jogo no servidor.

O estado completo fica no store (Firebase/memória). Cada jogador recebe apenas
a própria mão; mercados, coleções, conjuntos e placar são públicos.
"""
import random
import secrets

LIMITE_MAO = 7
ACOES_POR_TURNO = 2
MAX_JOGADORES = 8
MIN_JOGADORES = 2

class Erro(Exception):
    pass

NIVEIS = {
    1: {"nome": "Bar", "pontos": 10},
    2: {"nome": "Lanchonete", "pontos": 12},
    3: {"nome": "Restaurante", "pontos": 15},
    4: {"nome": "Michelin", "pontos": 20},
}

INGREDIENTES = [
    {"id": "ovo", "nome": "Ovo", "emoji": "🥚"},
    {"id": "farinha", "nome": "Farinha", "emoji": "🌾"},
    {"id": "leite", "nome": "Leite", "emoji": "🥛"},
    {"id": "manteiga", "nome": "Manteiga", "emoji": "🧈"},
    {"id": "acucar", "nome": "Açúcar", "emoji": "🍬"},
    {"id": "morango", "nome": "Morango", "emoji": "🍓"},
    {"id": "banana", "nome": "Banana", "emoji": "🍌"},
    {"id": "maca", "nome": "Maçã", "emoji": "🍎"},
    {"id": "arroz", "nome": "Arroz", "emoji": "🍚"},
    {"id": "macarrao", "nome": "Macarrão", "emoji": "🍝"},
    {"id": "carne", "nome": "Carne", "emoji": "🥩"},
    {"id": "frango", "nome": "Frango", "emoji": "🍗"},
    {"id": "peixe", "nome": "Peixe", "emoji": "🐟"},
    {"id": "tomate", "nome": "Tomate", "emoji": "🍅"},
    {"id": "batata", "nome": "Batata", "emoji": "🥔"},
    {"id": "queijo", "nome": "Queijo", "emoji": "🧀"},
    {"id": "cebola", "nome": "Cebola", "emoji": "🧅"},
    {"id": "alho", "nome": "Alho", "emoji": "🧄"},
    {"id": "limao", "nome": "Limão", "emoji": "🍋"},
    {"id": "chocolate", "nome": "Chocolate", "emoji": "🍫"},
]

PROCESSADOS = [
    {"id": "ovo-frito", "nome": "Ovo frito", "emoji": "🍳"},
    {"id": "ovo-mexido", "nome": "Ovo mexido", "emoji": "🍳"},
    {"id": "ovo-cozido", "nome": "Ovo cozido", "emoji": "🥚"},
    {"id": "arroz-cozido", "nome": "Arroz cozido", "emoji": "🍚"},
    {"id": "pao", "nome": "Pão assado", "emoji": "🥖"},
    {"id": "batata-assada", "nome": "Batata assada", "emoji": "🥔"},
    {"id": "carne-grelhada", "nome": "Carne grelhada", "emoji": "🥩"},
    {"id": "peixe-grelhado", "nome": "Peixe grelhado", "emoji": "🐟"},
    {"id": "molho-de-tomate", "nome": "Molho de tomate", "emoji": "🥫"},
    {"id": "creme", "nome": "Creme", "emoji": "🥛"},
]

CARTA = {c["id"]: c for c in INGREDIENTES + PROCESSADOS}
PROCESSADO = {c["id"] for c in PROCESSADOS}

PREPAROS = [
    {"id": "fogao", "nome": "Fogão", "emoji": "♨️", "custo": ["*", "*"],
     "transformacoes": [{"de": "arroz", "para": "arroz-cozido"}, {"de": "ovo", "para": "ovo-cozido"}]},
    {"id": "frigideira", "nome": "Frigideira", "emoji": "🍳", "custo": ["*", "*"],
     "transformacoes": [{"de": "ovo", "para": "ovo-frito"}, {"de": "ovo", "para": "ovo-mexido"}]},
    {"id": "forno", "nome": "Forno", "emoji": "🔥", "custo": ["*", "*"],
     "transformacoes": [{"de": "farinha", "para": "pao"}, {"de": "batata", "para": "batata-assada"}]},
    {"id": "panela", "nome": "Panela", "emoji": "🍲", "custo": ["*", "*"],
     "transformacoes": [{"de": "tomate", "para": "molho-de-tomate"}, {"de": "leite", "para": "creme"}]},
    {"id": "grelha", "nome": "Grelha", "emoji": "🍢", "custo": ["*", "*"],
     "transformacoes": [{"de": "carne", "para": "carne-grelhada"}, {"de": "peixe", "para": "peixe-grelhado"}]},
]

PREPARO = {p["id"]: p for p in PREPAROS}

RECEITAS = [
    # Nível 1 - Bar
    {"id": "cafe-com-leite", "nome": "Café com leite", "emoji": "☕", "nivel": 1, "custo": ["leite"], "tags": []},
    {"id": "vitamina-de-banana", "nome": "Vitamina de banana", "emoji": "🥤", "nivel": 1, "custo": ["banana"], "tags": ["fruta"]},
    {"id": "pao-com-manteiga", "nome": "Pão com manteiga", "emoji": "🍞", "nivel": 1, "custo": ["manteiga"], "tags": []},
    {"id": "ovo-frito", "nome": "Ovo frito", "emoji": "🍳", "nivel": 1, "custo": ["ovo"], "tags": []},
    {"id": "batata-frita", "nome": "Batata frita", "emoji": "🍟", "nivel": 1, "custo": ["batata"], "tags": ["fast-food"]},
    {"id": "milk-shake", "nome": "Milk-shake", "emoji": "🥤", "nivel": 1, "custo": ["morango"], "tags": ["fast-food"]},
    {"id": "pao-de-queijo", "nome": "Pão de queijo", "emoji": "🧀", "nivel": 1, "custo": ["queijo"], "tags": ["brasil"]},
    {"id": "farofa", "nome": "Farofa", "emoji": "🥘", "nivel": 1, "custo": ["farinha"], "tags": ["brasil"]},
    {"id": "brigadeiro", "nome": "Brigadeiro", "emoji": "🍫", "nivel": 1, "custo": ["acucar"], "tags": ["brasil"]},
    {"id": "salada-de-frutas", "nome": "Salada de frutas", "emoji": "🍓", "nivel": 1, "custo": ["banana"], "tags": ["fruta"]},
    {"id": "bruschetta", "nome": "Bruschetta", "emoji": "🍅", "nivel": 1, "custo": ["tomate"], "tags": ["italiana"]},
    {"id": "compota-de-maca", "nome": "Compota de maçã", "emoji": "🍎", "nivel": 1, "custo": ["maca"], "tags": ["fruta"]},
    {"id": "limonada", "nome": "Limonada", "emoji": "🍋", "nivel": 1, "custo": ["limao", "acucar"], "tags": ["fruta"]},
    {"id": "aneis-de-cebola", "nome": "Anéis de cebola", "emoji": "🧅", "nivel": 1, "custo": ["cebola", "farinha"], "tags": ["fast-food"]},
    {"id": "pao-de-alho", "nome": "Pão de alho", "emoji": "🧄", "nivel": 1, "custo": ["pao", "alho"], "tags": ["brasil"]},

    # Nível 2 - Lanchonete
    {"id": "panquecas", "nome": "Panquecas", "emoji": "🥞", "nivel": 2, "custo": ["farinha", "ovo"], "tags": []},
    {"id": "hamburguer", "nome": "Hambúrguer", "emoji": "🍔", "nivel": 2, "custo": ["pao", "queijo"], "tags": ["fast-food"]},
    {"id": "pizza", "nome": "Pizza", "emoji": "🍕", "nivel": 2, "custo": ["farinha", "queijo"], "tags": ["italiana"]},
    {"id": "macarrao-ao-molho", "nome": "Macarrão ao molho", "emoji": "🍝", "nivel": 2, "custo": ["macarrao", "tomate"], "tags": ["italiana"]},
    {"id": "omelete", "nome": "Omelete", "emoji": "🍳", "nivel": 2, "custo": ["ovo", "queijo"], "tags": []},
    {"id": "misto-quente", "nome": "Misto-quente", "emoji": "🥪", "nivel": 2, "custo": ["pao", "manteiga"], "tags": ["fast-food"]},
    {"id": "sopa-de-legumes", "nome": "Sopa de legumes", "emoji": "🍲", "nivel": 2, "custo": ["batata", "tomate"], "tags": []},
    {"id": "arroz-com-ovo", "nome": "Arroz com ovo", "emoji": "🍚", "nivel": 2, "custo": ["arroz", "ovo"], "tags": []},
    {"id": "tempura", "nome": "Tempurá", "emoji": "🍤", "nivel": 2, "custo": ["peixe", "farinha"], "tags": ["japonesa"]},
    {"id": "pao-chines", "nome": "Pão chinês", "emoji": "🥟", "nivel": 2, "custo": ["farinha", "carne"], "tags": ["chinesa"]},
    {"id": "arroz-coreano", "nome": "Arroz coreano", "emoji": "🍚", "nivel": 2, "custo": ["arroz", "tomate"], "tags": ["coreana"]},
    {"id": "coxinha", "nome": "Coxinha", "emoji": "🍗", "nivel": 2, "custo": ["frango", "farinha"], "tags": ["brasil"]},
    {"id": "bolo-de-chocolate", "nome": "Bolo de chocolate", "emoji": "🍰", "nivel": 2, "custo": ["farinha", "ovo", "chocolate"], "tags": ["brasil"]},

    # Nível 3 - Restaurante
    {"id": "risoto", "nome": "Risoto", "emoji": "🍚", "nivel": 3, "custo": ["arroz-cozido", "queijo"], "tags": ["italiana"]},
    {"id": "ramen", "nome": "Ramen", "emoji": "🍜", "nivel": 3, "custo": ["macarrao", "ovo-cozido"], "tags": ["japonesa"]},
    {"id": "feijoada", "nome": "Feijoada", "emoji": "🍲", "nivel": 3, "custo": ["carne-grelhada", "arroz"], "tags": ["brasil"]},
    {"id": "sushi", "nome": "Sushi", "emoji": "🍣", "nivel": 3, "custo": ["arroz-cozido", "peixe"], "tags": ["japonesa"]},
    {"id": "lasanha", "nome": "Lasanha", "emoji": "🍝", "nivel": 3, "custo": ["macarrao", "molho-de-tomate"], "tags": ["italiana"]},
    {"id": "frango-assado", "nome": "Frango assado", "emoji": "🍗", "nivel": 3, "custo": ["frango", "batata"], "tags": []},
    {"id": "peixe-assado", "nome": "Peixe assado", "emoji": "🐟", "nivel": 3, "custo": ["peixe-grelhado", "batata"], "tags": []},
    {"id": "torta-de-maca", "nome": "Torta de maçã", "emoji": "🥧", "nivel": 3, "custo": ["maca", "farinha"], "tags": ["fruta"]},
    {"id": "hamburguer-artesanal", "nome": "Hambúrguer artesanal", "emoji": "🍔", "nivel": 3, "custo": ["carne-grelhada", "pao"], "tags": ["fast-food"]},
    {"id": "bibimbap", "nome": "Bibimbap", "emoji": "🍲", "nivel": 3, "custo": ["arroz-cozido", "ovo"], "tags": ["coreana"]},

    # Nível 4 - Michelin
    {"id": "sushi-do-chef", "nome": "Sushi do chef", "emoji": "🍣", "nivel": 4, "custo": ["arroz-cozido", "peixe-grelhado"], "tags": ["japonesa"]},
    {"id": "feijoada-do-chef", "nome": "Feijoada do chef", "emoji": "🍲", "nivel": 4, "custo": ["carne-grelhada", "arroz-cozido"], "tags": ["brasil"]},
    {"id": "pizza-margherita", "nome": "Pizza margherita", "emoji": "🍕", "nivel": 4, "custo": ["pao", "queijo", "molho-de-tomate"], "tags": ["italiana"]},
    {"id": "ramen-premium", "nome": "Ramen premium", "emoji": "🍜", "nivel": 4, "custo": ["macarrao", "creme", "ovo-frito"], "tags": ["japonesa"]},
    {"id": "frango-ao-forno", "nome": "Frango ao forno", "emoji": "🍗", "nivel": 4, "custo": ["frango", "batata-assada"], "tags": []},
    {"id": "torta-de-frutas", "nome": "Torta de frutas", "emoji": "🥧", "nivel": 4, "custo": ["maca", "morango", "farinha"], "tags": ["fruta"]},
]

RECEITA = {r["id"]: r for r in RECEITAS}

CONJUNTOS = [
    {"id": "cafe-da-manha", "nome": "Café da manhã", "bonus": 15,
     "slots": [{"receita": "panquecas"}, {"receita": "cafe-com-leite"}, {"tag": "fruta"}]},
    {"id": "brasil", "nome": "Sabores do Brasil", "bonus": 20,
     "slots": [{"tag": "brasil"}, {"tag": "brasil"}, {"tag": "brasil"}]},
    {"id": "asiatica", "nome": "Rota Asiática", "bonus": 25,
     "slots": [{"tag": "japonesa"}, {"tag": "chinesa"}, {"tag": "coreana"}]},
    {"id": "michelin", "nome": "Estrelas Michelin", "bonus": 40,
     "slots": [{"nivel": 4}, {"nivel": 4}, {"nivel": 4}]},
    {"id": "fast-food", "nome": "Fast Food", "bonus": 20,
     "slots": [{"nivel": 1, "tag": "fast-food"}, {"nivel": 2, "tag": "fast-food"}, {"nivel": 3, "tag": "fast-food"}]},
    {"id": "italiana", "nome": "Tradição Italiana", "bonus": 20,
     "slots": [{"tag": "italiana"}, {"tag": "italiana"}, {"tag": "italiana"}]},
]

CONJUNTO = {c["id"]: c for c in CONJUNTOS}

ROTULO_TAG = {
    "brasil": "brasileira", "italiana": "italiana", "japonesa": "japonesa",
    "chinesa": "chinesa", "coreana": "coreana", "fast-food": "fast-food", "fruta": "de fruta",
}


def pontos_da_receita(receita):
    return NIVEIS[receita["nivel"]]["pontos"]


def atende_slot(receita, slot):
    if "receita" in slot and receita["id"] != slot["receita"]:
        return False
    if "nivel" in slot and receita["nivel"] != slot["nivel"]:
        return False
    if "tag" in slot and slot["tag"] not in receita["tags"]:
        return False
    return True


# ---------------------------------------------------------------- utilidades

def _inst(g, tipo):
    g["contador"] += 1
    return {"iid": f"c{g['contador']}", "tipo": tipo}


def _carta(tipo):
    if tipo == "*":
        return {"id": "*", "nome": "Qualquer ingrediente", "emoji": "🎲", "processado": False}
    c = CARTA[tipo]
    return {"id": tipo, "nome": c["nome"], "emoji": c["emoji"], "processado": tipo in PROCESSADO}


def _receita(tipo):
    r = RECEITA[tipo]
    return {
        "id": tipo, "nome": r["nome"], "emoji": r["emoji"],
        "nivel": NIVEIS[r["nivel"]]["nome"], "nivel_num": r["nivel"],
        "pontos": pontos_da_receita(r), "custo": [_carta(t) for t in r["custo"]], "tags": r["tags"],
    }


def _preparo(tipo):
    p = PREPARO[tipo]
    return {
        "id": tipo, "nome": p["nome"], "emoji": p["emoji"], "custo": [_carta(t) for t in p["custo"]],
        "transformacoes": [{"de": _carta(t["de"]), "para": _carta(t["para"])} for t in p["transformacoes"]],
    }


# Livro público: toda combinação ingrediente + preparo -> resultado.
LIVRO = [
    {
        "preparo": {"id": p["id"], "nome": p["nome"], "emoji": p["emoji"]},
        "de": _carta(t["de"]),
        "para": _carta(t["para"]),
    }
    for p in PREPAROS
    for t in p["transformacoes"]
]


def pode_pagar(mao, custo):
    restante = list(mao)
    for t in custo:
        if t == "*":
            if not restante:
                return False
            restante.pop(0)
        else:
            for i, c in enumerate(restante):
                if c["tipo"] == t:
                    restante.pop(i)
                    break
            else:
                return False
    return True


def _pagar(g, jogador, custo):
    for t in custo:
        for i, c in enumerate(jogador["mao"]):
            if c["tipo"] == t:
                jogador["mao"].pop(i)
                g["descarte"]["ingredientes"].append(t)
                break


def _pagar_escolhido(g, jogador, custo, itens):
    """Paga com cartas escolhidas pelo jogador (usado quando o custo é 'qualquer')."""
    if len(itens) != len(custo):
        raise Erro(f"Escolha {len(custo)} ingrediente(s) para pagar.")

    cartas = []
    for iid in itens:
        for k, c in enumerate(jogador["mao"]):
            if c["iid"] == iid:
                cartas.append(jogador["mao"].pop(k))
                break
        else:
            raise Erro("Algum ingrediente não está mais na sua mão.")

    tipos = [c["tipo"] for c in cartas]
    for t in custo:
        if t == "*":
            if not tipos:
                raise Erro("Faltam ingredientes para pagar.")
            tipos.pop(0)
        elif t in tipos:
            tipos.remove(t)
        else:
            raise Erro("Os ingredientes escolhidos não pagam esse custo.")

    g["descarte"]["ingredientes"].extend(c["tipo"] for c in cartas)


def tamanho_mercado(jogadores):
    """Vagas no mercado de receitas conforme o número de jogadores."""
    if jogadores <= 4:
        return 3
    if jogadores <= 6:
        return 4
    return 5


def _repor(g, tipo, idx):
    if tipo == "preparos" and not g["baralhos"]["preparos"] and g["descarte"]["preparos"]:
        g["baralhos"]["preparos"] = g["descarte"]["preparos"][:]
        random.shuffle(g["baralhos"]["preparos"])
        g["descarte"]["preparos"] = []
    baralho = g["baralhos"][tipo]
    g["mercados"][tipo][idx] = _inst(g, baralho.pop()) if baralho else None


def _repor_tudo(g, tipo):
    for idx in range(len(g["mercados"][tipo])):
        if not g["mercados"][tipo][idx]:
            _repor(g, tipo, idx)


def _log(g, texto):
    g["log"] = (g["log"] + [{"rodada": g["rodada"], "texto": texto}])[-80:]


def _comprar_ingrediente(g, jogador):
    if not g["baralhos"]["ingredientes"]:
        # Só os básicos voltam ao baralho; processados saem de circulação.
        basicos = [t for t in g["descarte"]["ingredientes"] if t not in PROCESSADO]
        if not basicos:
            return None
        g["descarte"]["ingredientes"] = [t for t in g["descarte"]["ingredientes"] if t in PROCESSADO]
        g["baralhos"]["ingredientes"] = basicos
        random.shuffle(g["baralhos"]["ingredientes"])
    tipo = g["baralhos"]["ingredientes"].pop()
    carta = _inst(g, tipo)
    jogador["mao"].append(carta)
    return carta


def sem_receita_compravel(g):
    for inst in g["mercados"]["receitas"]:
        if not inst:
            continue
        receita = RECEITA[inst["tipo"]]
        if any(pode_pagar(j["mao"], receita["custo"]) for j in g["jogadores"]):
            return False
    return True


# ---------------------------------------------------------------- partida

def nova_sala(nome):
    g = {"fase": "lobby", "jogadores": [], "log": []}
    token = entrar(g, nome)
    return g, token


def entrar(g, nome):
    nome = " ".join((nome or "").split())[:16]
    if not nome:
        raise Erro("Digite seu nome.")
    if g["fase"] != "lobby":
        raise Erro("Essa partida já começou.")
    if len(g["jogadores"]) >= MAX_JOGADORES:
        raise Erro("A sala está cheia.")
    if any(j["nome"].lower() == nome.lower() for j in g["jogadores"]):
        raise Erro("Já tem alguém com esse nome na sala.")
    token = secrets.token_urlsafe(24)
    g["jogadores"].append({
        "token": token, "nome": nome, "mao": [], "receitas": [], "preparos": [],
        "pontos": 0, "conjuntos": [], "usados": {},
    })
    return token


def achar(g, token):
    for i, j in enumerate(g["jogadores"]):
        if secrets.compare_digest(j["token"].encode(), (token or "").encode()):
            return i
    raise Erro("Você não está nesta sala.")


def iniciar(g, i):
    if g["fase"] != "lobby":
        raise Erro("A partida já começou.")
    if i != 0:
        raise Erro("Só quem criou a sala pode iniciar.")
    n = len(g["jogadores"])
    if n < MIN_JOGADORES:
        raise Erro(f"São necessários pelo menos {MIN_JOGADORES} jogadores.")

    g.update({
        "fase": "turno", "rodada": 1, "turno": 1, "acoes": ACOES_POR_TURNO,
        "mercados": {"receitas": [None] * tamanho_mercado(n), "preparos": [None, None, None]},
        "baralhos": {
            "ingredientes": [c["id"] for c in INGREDIENTES for _ in range(3)],
            "receitas": [r["id"] for r in RECEITAS],
            "preparos": [p["id"] for p in PREPAROS for _ in range(2)],
        },
        "descarte": {"ingredientes": [], "receitas": [], "preparos": []},
        "contador": 0, "comprasRodada": 0, "rodadasSemCompra": 0, "jogaramRodada": [],
        "troca": None, "pendente": None, "vencedores": [], "iniciado": True,
        "redistribuiu": False,
    })
    random.shuffle(g["baralhos"]["ingredientes"])
    random.shuffle(g["baralhos"]["receitas"])
    random.shuffle(g["baralhos"]["preparos"])

    for _ in range(5):
        for j in g["jogadores"]:
            j["mao"].append(_inst(g, g["baralhos"]["ingredientes"].pop()))

    for tipo in ("receitas", "preparos"):
        for idx in range(len(g["mercados"][tipo])):
            _repor(g, tipo, idx)

    tentativas = 0
    while sem_receita_compravel(g) and tentativas < 30:
        tentativas += 1
        abertas = [x["tipo"] for x in g["mercados"]["receitas"] if x]
        g["baralhos"]["receitas"] = abertas + g["baralhos"]["receitas"]
        random.shuffle(g["baralhos"]["receitas"])
        for idx in range(len(g["mercados"]["receitas"])):
            g["mercados"]["receitas"][idx] = None
            _repor(g, "receitas", idx)

    g["atual"] = random.randrange(n)
    g["inicio"] = g["atual"]
    _log(g, f"A mesa está posta. {g['jogadores'][g['atual']]['nome']} começa a partida.")


def _checar_jogador(g, i):
    if g["fase"] != "turno":
        raise Erro("Não é hora de agir.")
    if i != g["atual"]:
        raise Erro(f"É a vez de {g['jogadores'][g['atual']]['nome']}.")


def _checar_vez(g, i):
    _checar_jogador(g, i)
    if g["acoes"] <= 0:
        raise Erro("Você já usou as duas ações. Encerre o turno.")


def _proximo(g, conta=True):
    # Repõe vagas vazias antes de checar o fim do mercado.
    _repor_tudo(g, "receitas")
    _repor_tudo(g, "preparos")

    # A rodada fecha quando todos os jogadores ativos jogaram uma vez.
    if conta and g["atual"] not in g["jogaramRodada"]:
        g["jogaramRodada"].append(g["atual"])
    ativos = [k for k, j in enumerate(g["jogadores"]) if not j.get("saiu")]

    if all(k in g["jogaramRodada"] for k in ativos):
        g["jogaramRodada"] = []
        if g["comprasRodada"] == 0:
            g["rodadasSemCompra"] += 1
        else:
            g["rodadasSemCompra"] = 0
        g["comprasRodada"] = 0
        g["rodada"] += 1
        lotado = all(not r for r in g["mercados"]["receitas"])
        if g["rodadasSemCompra"] >= 2 or lotado:
            _finalizar(g)
            return

    n = len(g["jogadores"])
    proximo = (g["atual"] + 1) % n
    while g["jogadores"][proximo].get("saiu") and proximo != g["atual"]:
        proximo = (proximo + 1) % n

    g["atual"] = proximo
    g["turno"] += 1
    g["acoes"] = ACOES_POR_TURNO
    g["troca"] = None
    g["redistribuiu"] = False


def _finalizar(g):
    g["fase"] = "fim"
    g["troca"] = None
    g["pendente"] = None
    maior = max(j["pontos"] for j in g["jogadores"])
    g["vencedores"] = [j["id"] if "id" in j else idx for idx, j in enumerate(g["jogadores"]) if j["pontos"] == maior]
    nomes = [j["nome"] for j in g["jogadores"] if j["pontos"] == maior]
    _log(g, f"Fim da partida. {' e '.join(nomes)} {'vencem' if len(nomes) > 1 else 'vence'} com {maior} pontos.")


# ---------------------------------------------------------------- ações

def comprar_receita(g, i, idx):
    _checar_vez(g, i)
    if idx is None or not (0 <= idx < len(g["mercados"]["receitas"])) or not g["mercados"]["receitas"][idx]:
        raise Erro("Essa receita não está mais no mercado.")
    jogador = g["jogadores"][i]
    inst = g["mercados"]["receitas"][idx]
    receita = RECEITA[inst["tipo"]]
    if not pode_pagar(jogador["mao"], receita["custo"]):
        raise Erro("Você não tem os ingredientes dessa receita.")

    _pagar(g, jogador, receita["custo"])
    g["mercados"]["receitas"][idx] = None
    jogador["receitas"].append(inst)
    jogador["pontos"] += pontos_da_receita(receita)
    _checar_conjuntos(g, jogador, inst["iid"])
    _repor(g, "receitas", idx)
    g["acoes"] -= 1
    g["comprasRodada"] += 1
    g["rodadasSemCompra"] = 0
    _log(g, f"{jogador['nome']} comprou {receita['nome']} (+{pontos_da_receita(receita)} pontos).")


def comprar_preparo(g, i, idx, itens=None):
    _checar_vez(g, i)
    if idx is None or not (0 <= idx < 3) or not g["mercados"]["preparos"][idx]:
        raise Erro("Esse preparo não está mais no mercado.")
    jogador = g["jogadores"][i]
    inst = g["mercados"]["preparos"][idx]
    preparo = PREPARO[inst["tipo"]]

    if itens is not None:
        _pagar_escolhido(g, jogador, preparo["custo"], itens)
    else:
        if "*" in preparo["custo"]:
            raise Erro("Escolha os ingredientes para pagar.")
        if not pode_pagar(jogador["mao"], preparo["custo"]):
            raise Erro("Você não tem os ingredientes desse preparo.")
        _pagar(g, jogador, preparo["custo"])

    g["mercados"]["preparos"][idx] = None
    jogador["preparos"].append({**inst, "usos": 3})
    _repor(g, "preparos", idx)
    g["acoes"] -= 1
    _log(g, f"{jogador['nome']} comprou o preparo {preparo['nome']}.")


def processar(g, i, prep_iid, de, para):
    _checar_vez(g, i)
    jogador = g["jogadores"][i]
    prep = next((p for p in jogador["preparos"] if p["iid"] == prep_iid and p["usos"] > 0), None)
    if not prep:
        raise Erro("Esse preparo não está disponível.")
    definicao = PREPARO[prep["tipo"]]
    if not any(t["de"] == de and t["para"] == para for t in definicao["transformacoes"]):
        raise Erro("Esse processamento não existe.")
    idx = next((k for k, c in enumerate(jogador["mao"]) if c["tipo"] == de), None)
    if idx is None:
        raise Erro("Você não tem esse ingrediente.")

    base = jogador["mao"].pop(idx)
    g["descarte"]["ingredientes"].append(base["tipo"])
    jogador["mao"].append(_inst(g, para))
    prep["usos"] -= 1
    if prep["usos"] <= 0:
        jogador["preparos"] = [p for p in jogador["preparos"] if p["iid"] != prep_iid]
        g["descarte"]["preparos"].append(prep["tipo"])
    g["acoes"] -= 1
    _log(g, f"{jogador['nome']} processou {CARTA[de]['nome']} em {CARTA[para]['nome']}.")


def propor_troca(g, i, alvo, itens):
    _checar_vez(g, i)
    if alvo is None or not (0 <= alvo < len(g["jogadores"])) or alvo == i:
        raise Erro("Escolha outro jogador.")
    if not itens or len(itens) > LIMITE_MAO:
        raise Erro("Escolha de 1 a 7 ingredientes.")
    jogador = g["jogadores"][i]
    if not all(any(c["iid"] == iid for c in jogador["mao"]) for iid in itens):
        raise Erro("Algum ingrediente não está mais na sua mão.")
    g["troca"] = {"de": i, "para": alvo, "oferecidos": itens, "resultado": None}
    _log(g, f"{jogador['nome']} propôs uma troca para {g['jogadores'][alvo]['nome']}.")


def responder_troca(g, i, aceita, itens):
    t = g.get("troca")
    if not t or t.get("resultado"):
        raise Erro("Não há troca esperando resposta.")
    if i != t["para"]:
        raise Erro("Essa troca não é para você.")
    proponente, alvo = g["jogadores"][t["de"]], g["jogadores"][t["para"]]

    if aceita:
        itens = itens or []
        if len(itens) != len(t["oferecidos"]):
            raise Erro(f"Você precisa entregar {len(t['oferecidos'])} ingrediente(s).")
        if not all(any(c["iid"] == iid for c in alvo["mao"]) for iid in itens):
            raise Erro("Algum ingrediente não está mais na sua mão.")
        recebidos = [c for c in proponente["mao"] if c["iid"] in t["oferecidos"]]
        proponente["mao"] = [c for c in proponente["mao"] if c["iid"] not in t["oferecidos"]]
        entregues = [c for c in alvo["mao"] if c["iid"] in itens]
        alvo["mao"] = [c for c in alvo["mao"] if c["iid"] not in itens]
        proponente["mao"].extend(entregues)
        alvo["mao"].extend(recebidos)
        if g["atual"] == t["de"] and g["acoes"] > 0:
            g["acoes"] -= 1
        t["resultado"] = f"Troca feita entre {proponente['nome']} e {alvo['nome']} ({len(itens)} de cada lado)."
    else:
        t["resultado"] = f"{alvo['nome']} recusou a troca."

    _log(g, t["resultado"])


def concluir_troca(g, i):
    t = g.get("troca")
    if not t or not t.get("resultado"):
        raise Erro("A troca ainda não terminou.")
    if i != t["de"]:
        raise Erro("Só quem propôs pode encerrar.")
    g["troca"] = None


def sair(g, i):
    """Abandona a partida. Só o anfitrião fica: ele encerra a partida."""
    if g["fase"] in ("lobby", "fim"):
        raise Erro("Não há partida em andamento para sair.")
    if i == 0:
        raise Erro("Quem criou a sala não pode sair: encerre a partida.")
    jogador = g["jogadores"][i]
    if jogador.get("saiu"):
        raise Erro("Você já saiu desta partida.")

    jogador["saiu"] = True
    g["jogaramRodada"] = [k for k in g.get("jogaramRodada", []) if k != i]
    for c in jogador["mao"]:
        g["descarte"]["ingredientes"].append(c["tipo"])
    jogador["mao"] = []
    for p in jogador["preparos"]:
        g["descarte"]["preparos"].append(p["tipo"])
    jogador["preparos"] = []
    _log(g, f"{jogador['nome']} saiu da partida.")

    if g.get("troca") and i in (g["troca"]["de"], g["troca"]["para"]):
        g["troca"] = None

    ativos = [j for j in g["jogadores"] if not j.get("saiu")]
    if len(ativos) < 2:
        _finalizar(g)
        return

    if g["fase"] == "descarte" and g["pendente"] and g["pendente"]["jogador"] == i:
        g["pendente"] = None
        g["fase"] = "turno"
        _proximo(g, conta=False)
    elif g["atual"] == i:
        _proximo(g, conta=False)


def encerrar_partida(g, i):
    if i != 0:
        raise Erro("Só quem criou a sala pode encerrar a partida.")
    if g["fase"] in ("lobby", "fim"):
        raise Erro("Não há partida em andamento para encerrar.")
    _log(g, f"{g['jogadores'][i]['nome']} encerrou a partida.")
    _finalizar(g)


def cancelar_troca(g, i):
    t = g.get("troca")
    if not t or t["de"] != i or t.get("resultado"):
        raise Erro("Não há troca sua para cancelar.")
    g["troca"] = None
    _log(g, f"{g['jogadores'][i]['nome']} cancelou a troca.")


def redistribuir(g, i, itens):
    """Devolve até 3 cartas ao descarte e compra a mesma quantidade. 1x por turno."""
    _checar_vez(g, i)
    if g.get("redistribuiu"):
        raise Erro("Você já redistribuiu neste turno.")
    itens = itens or []
    if not itens or len(itens) > 3:
        raise Erro("Escolha de 1 a 3 ingredientes.")
    jogador = g["jogadores"][i]
    if not all(any(c["iid"] == iid for c in jogador["mao"]) for iid in itens):
        raise Erro("Algum ingrediente não está mais na sua mão.")

    for iid in itens:
        for k, c in enumerate(jogador["mao"]):
            if c["iid"] == iid:
                jogador["mao"].pop(k)
                g["descarte"]["ingredientes"].append(c["tipo"])
                break
    for _ in itens:
        _comprar_ingrediente(g, jogador)

    g["redistribuiu"] = True
    g["acoes"] -= 1
    _log(g, f"{jogador['nome']} redistribuiu {len(itens)} ingrediente(s) com o baralho.")


def encerrar_turno(g, i):
    _checar_jogador(g, i)
    jogador = g["jogadores"][i]
    quantas = 2 if g["acoes"] == ACOES_POR_TURNO else 1
    compradas = 0
    for _ in range(quantas):
        if _comprar_ingrediente(g, jogador):
            compradas += 1
    if compradas:
        _log(g, f"{jogador['nome']} comprou {compradas} ingrediente(s) no fim do turno.")
    if jogador["mao"] and len(jogador["mao"]) > LIMITE_MAO:
        g["fase"] = "descarte"
        g["pendente"] = {"jogador": i, "excesso": len(jogador["mao"]) - LIMITE_MAO}
        return
    _proximo(g)


def descartar(g, i, itens):
    if g["fase"] != "descarte" or not g["pendente"] or g["pendente"]["jogador"] != i:
        raise Erro("Não há descarte pendente.")
    itens = itens or []
    if len(itens) != g["pendente"]["excesso"]:
        raise Erro(f"Descarte {g['pendente']['excesso']} ingrediente(s).")
    jogador = g["jogadores"][i]
    if not all(any(c["iid"] == iid for c in jogador["mao"]) for iid in itens):
        raise Erro("Algum ingrediente não está mais na sua mão.")
    for iid in itens:
        for k, c in enumerate(jogador["mao"]):
            if c["iid"] == iid:
                jogador["mao"].pop(k)
                g["descarte"]["ingredientes"].append(c["tipo"])
                break
    _log(g, f"{jogador['nome']} descartou {len(itens)} ingrediente(s).")
    g["pendente"] = None
    g["fase"] = "turno"
    _proximo(g)


# ---------------------------------------------------------------- conjuntos

def _achar_combinacao(instancias, slots, alvo_iid):
    usados = set()

    def busca(k):
        if k == len(slots):
            return list(usados) if alvo_iid in usados else None
        for inst in instancias:
            if inst["iid"] in usados:
                continue
            if not atende_slot(RECEITA[inst["tipo"]], slots[k]):
                continue
            usados.add(inst["iid"])
            achou = busca(k + 1)
            if achou:
                return achou
            usados.discard(inst["iid"])
        return None

    return busca(0)


def _checar_conjuntos(g, jogador, nova_iid):
    for conjunto in CONJUNTOS:
        ja = set(jogador["usados"].get(conjunto["id"], []))
        disponiveis = [r for r in jogador["receitas"] if r["iid"] not in ja]
        combinacao = _achar_combinacao(disponiveis, conjunto["slots"], nova_iid)
        if not combinacao:
            continue
        jogador["usados"][conjunto["id"]] = list(ja) + combinacao
        jogador["pontos"] += conjunto["bonus"]
        jogador["conjuntos"].append({"id": conjunto["id"], "nome": conjunto["nome"], "bonus": conjunto["bonus"]})
        _log(g, f"{jogador['nome']} completou o conjunto {conjunto['nome']} (+{conjunto['bonus']} pontos).")


# ---------------------------------------------------------------- visão

def _troca_visivel(g, i):
    t = g.get("troca")
    if not t:
        return None
    if i not in (t["de"], t["para"]):
        return None
    proponente = g["jogadores"][t["de"]]
    alvo = g["jogadores"][t["para"]]
    oferecidos = [c for c in proponente["mao"] if c["iid"] in t["oferecidos"]]
    return {
        "de": t["de"], "de_nome": proponente["nome"],
        "para": t["para"], "para_nome": alvo["nome"],
        "sou_proponente": i == t["de"],
        "oferecidos": [_carta(c["tipo"]) | {"iid": c["iid"]} for c in oferecidos],
        "resultado": t.get("resultado"),
    }


def visao(g, i, codigo=None):
    eu = g["jogadores"][i]
    if g["fase"] == "lobby":
        return {
            "codigo": codigo, "fase": "lobby",
            "jogadores": [{"id": k, "nome": j["nome"]} for k, j in enumerate(g["jogadores"])],
            "sou_dono": i == 0,
            "log": g["log"][-10:],
        }

    atual = g["jogadores"][g["atual"]]
    receitas_mercado = []
    for inst in g["mercados"]["receitas"]:
        if not inst:
            receitas_mercado.append(None)
            continue
        definicao = _receita(inst["tipo"])
        receitas_mercado.append({**definicao, "iid": inst["iid"], "pode": pode_pagar(eu["mao"], RECEITA[inst["tipo"]]["custo"])})

    preparos_mercado = []
    for inst in g["mercados"]["preparos"]:
        if not inst:
            preparos_mercado.append(None)
            continue
        definicao = _preparo(inst["tipo"])
        preparos_mercado.append({**definicao, "iid": inst["iid"], "pode": pode_pagar(eu["mao"], PREPARO[inst["tipo"]]["custo"])})

    conjuntos = []
    for c in CONJUNTOS:
        requisitos = []
        for slot in c["slots"]:
            if "receita" in slot:
                requisitos.append(RECEITA[slot["receita"]]["nome"])
            else:
                partes = []
                if "nivel" in slot:
                    partes.append(NIVEIS[slot["nivel"]]["nome"])
                if "tag" in slot:
                    partes.append(ROTULO_TAG.get(slot["tag"], slot["tag"]))
                requisitos.append(" ".join(partes))
        conjuntos.append({
            "id": c["id"], "nome": c["nome"], "bonus": c["bonus"],
            "requisito": " + ".join(requisitos),
            "donos": [j["nome"] for j in g["jogadores"] if any(x["id"] == c["id"] for x in j["conjuntos"])],
        })

    return {
        "codigo": codigo,
        "fase": g["fase"],
        "rodada": g["rodada"],
        "turno": g["turno"],
        "acoes": g["acoes"],
        "atual": g["atual"],
        "atual_nome": atual["nome"],
        "sou_atual": g["atual"] == i,
        "sou_dono": i == 0,
        "redistribuiu": g.get("redistribuiu", False),
        "pendente": g["pendente"] if g["pendente"] and g["pendente"]["jogador"] == i else None,
        "eu": {
            "id": i, "nome": eu["nome"],
            "mao": [_carta(c["tipo"]) | {"iid": c["iid"]} for c in eu["mao"]],
            "receitas": [{"iid": r["iid"], **_receita(r["tipo"])} for r in eu["receitas"]],
            "preparos": [{"iid": p["iid"], "usos": p["usos"], **_preparo(p["tipo"])} for p in eu["preparos"]],
            "pontos": eu["pontos"],
            "conjuntos": eu["conjuntos"],
        },
        "jogadores": [
            {"id": k, "nome": j["nome"], "pontos": j["pontos"], "receitas": len(j["receitas"]),
             "preparos": len(j["preparos"]), "na_vez": k == g["atual"], "saiu": bool(j.get("saiu"))}
            for k, j in enumerate(g["jogadores"])
        ],
        "mercados": {"receitas": receitas_mercado, "preparos": preparos_mercado},
        "conjuntos": conjuntos,
        "troca": _troca_visivel(g, i),
        "livro": LIVRO,
        "log": g["log"][-10:][::-1],
        "limite_mao": LIMITE_MAO,
        "ranking": [
            {"nome": j["nome"], "pontos": j["pontos"], "receitas": len(j["receitas"]), "conjuntos": len(j["conjuntos"])}
            for j in sorted(g["jogadores"], key=lambda x: (-x["pontos"], -len(x["receitas"])))
        ] if g["fase"] == "fim" else None,
    }
