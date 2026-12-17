"""Regras da partida. Funções puras sobre o dict de estado; o servidor valida tudo aqui."""
import random
import secrets
from .dados import ARMA, LOCAL, NPC, REGRAS
from . import noite as N


class Erro(Exception):
    pass


def nova_sala(nome):
    g = {"fase": "lobby", "jogadores": [], "log": []}
    token = entrar(g, nome)
    return g, token


def entrar(g, nome):
    nome = " ".join((nome or "").split())[:20]
    if not nome:
        raise Erro("Digite seu nome.")
    if g["fase"] != "lobby":
        raise Erro("Essa partida já começou.")
    if len(g["jogadores"]) >= REGRAS["max_jogadores"]:
        raise Erro("A sala está cheia.")
    if any(j["nome"].lower() == nome.lower() for j in g["jogadores"]):
        raise Erro("Já tem alguém com esse nome na sala.")
    token = secrets.token_urlsafe(24)
    g["jogadores"].append({"token": token, "nome": nome, "mao": [], "ativo": True,
                           "notas": {"marcas": {}, "texto": ""}, "vistos": [], "respostas": []})
    return token


def achar(g, token):
    for i, j in enumerate(g["jogadores"]):
        if secrets.compare_digest(j["token"].encode(), (token or "").encode()):
            return i
    raise Erro("Você não está nesta sala.")


def log(g, msg):
    g["log"] = (g["log"] + [msg])[-80:]


def iniciar(g, i):
    if g["fase"] != "lobby":
        raise Erro("A partida já começou.")
    if i != 0:
        raise Erro("Só quem criou a sala pode iniciar.")
    n = len(g["jogadores"])
    if n < REGRAS["min_jogadores"]:
        raise Erro(f"São necessários pelo menos {REGRAS['min_jogadores']} jogadores.")
    r = random.SystemRandom()
    vitima = r.choice(list(NPC))
    sol = {"suspeito": r.choice([x for x in NPC if x != vitima]),
           "arma": r.choice(list(ARMA)), "local": r.choice(list(LOCAL))}
    baralho = ([f"suspeito:{x}" for x in NPC if x != vitima] +
               [f"arma:{x}" for x in ARMA] + [f"local:{x}" for x in LOCAL])
    for c, v in sol.items():
        baralho.remove(f"{c}:{v}")
    r.shuffle(baralho)
    for _ in range(REGRAS["cartas_iniciais"][str(n)]):
        for j in g["jogadores"]:
            j["mao"].append(baralho.pop())
    seed = secrets.token_hex(16)
    g.update(fase="turno", vitima=vitima, solucao=sol, baralho=baralho, seed=seed,
             noite=N.gerar_linha_do_tempo(seed, vitima, sol), rodada=1, vez=0,
             pergunta=None, perguntou=False, interrogados=[], finais={}, vencedores=[])
    log(g, f"{NPC[vitima]['nome']} foi assassinado(a) às 22h. A investigação começou.")


def revanche(g, i, para_sala):
    if g["fase"] != "fim":
        raise Erro("A partida ainda não terminou.")
    if i != 0:
        raise Erro("Só quem criou a sala pode começar outra partida.")
    jogadores = [{"token": j["token"], "nome": j["nome"], "mao": [], "ativo": True,
                  "notas": {"marcas": {}, "texto": ""}, "vistos": [], "respostas": []}
                 for j in g["jogadores"] if not j.get("saiu")]
    partida = g.get("partida", 1) + 1
    g.clear()
    g.update(fase="lobby", jogadores=jogadores, log=[], partida=partida)
    if not para_sala:
        iniciar(g, i)


def ativos(g):
    return [k for k, j in enumerate(g["jogadores"]) if j["ativo"]]


def minha_vez(g, i):
    if g["fase"] != "turno" or g["vez"] != i:
        raise Erro("Não é a sua vez.")
    if g["pergunta"]:
        raise Erro("Espere a resposta da sua pergunta.")


def validar_trio(g, s, a, l):
    if s not in NPC or s == g["vitima"] or a not in ARMA or l not in LOCAL:
        raise Erro("Escolha um suspeito, uma arma e um local.")


def perguntar(g, i, s, a, l):
    minha_vez(g, i)
    if g["perguntou"]:
        raise Erro("Você já fez sua pergunta neste turno.")
    validar_trio(g, s, a, l)
    g["perguntou"] = True
    log(g, f"{g['jogadores'][i]['nome']} perguntou: {NPC[s]['nome']}, {ARMA[a]['nome']}, {LOCAL[l]['nome']}.")
    resp = _prox_resp(g, i)
    if resp == i:
        log(g, "Ninguém pôde ajudar: não há mais ninguém na mesa para responder.")
        return
    g["fase"] = "resposta"
    g["pergunta"] = {"suspeito": s, "arma": a, "local": l, "responde": resp}


def cartas_uteis(g, i):
    p = g["pergunta"]
    alvo = {f"suspeito:{p['suspeito']}", f"arma:{p['arma']}", f"local:{p['local']}"}
    return [c for c in g["jogadores"][i]["mao"] if c in alvo]


def responder(g, i, carta):
    if g["fase"] != "resposta" or g["pergunta"]["responde"] != i:
        raise Erro("Não é você quem responde agora.")
    uteis = cartas_uteis(g, i)
    eu = g["jogadores"][i]
    quem = g["jogadores"][g["vez"]]
    if carta:
        if carta not in uteis:
            raise Erro("Essa carta não serve para esta pergunta.")
        quem["vistos"].append({"de": eu["nome"], "carta": carta})
        log(g, f"{eu['nome']} mostrou uma carta para {quem['nome']}.")
        g["pergunta"] = None
        g["fase"] = "turno"
        return
    if uteis:
        raise Erro("Você tem uma dessas cartas, então precisa mostrar. (Só você está vendo este aviso.)")
    log(g, f"{eu['nome']} não pôde ajudar.")
    _proximo_respondente(g, i)


def _prox_resp(g, k):
    """Próximo jogador depois de k que ainda está na mesa (quem saiu não responde)."""
    n = len(g["jogadores"])
    p = (k + 1) % n
    while g["jogadores"][p].get("saiu"):
        p = (p + 1) % n
    return p


def _proximo_respondente(g, i):
    prox = _prox_resp(g, i)
    if prox == g["vez"]:
        log(g, "Ninguém pôde ajudar: cada carta está na solução, na mão de quem perguntou ou no baralho.")
        g["pergunta"] = None
        g["fase"] = "turno"
    else:
        g["pergunta"]["responde"] = prox


def passar(g, i):
    minha_vez(g, i)
    _avancar(g)


def _avancar(g):
    g["perguntou"] = False
    g["pergunta"] = None
    depois = [k for k in ativos(g) if k > g["vez"]]
    if depois:
        g["fase"], g["vez"] = "turno", depois[0]
        return
    # fim da rodada
    rod = g["rodada"]
    if rod % REGRAS["distribuir_a_cada_rodadas"] == 0:
        antes = len(g["baralho"])
        for _ in range(REGRAS["cartas_por_rodada"]):
            for k in ativos(g):
                if g["baralho"]:
                    g["jogadores"][k]["mao"].append(g["baralho"].pop())
        if antes:
            log(g, f"Fim da rodada {rod}: {antes - len(g['baralho'])} carta(s) distribuída(s).")
    if rod in REGRAS["rodadas_interrogatorio"]:
        g["fase"], g["interrogados"] = "interrogatorio", []
        log(g, "Hora do interrogatório: cada detetive faz uma pergunta a uma pessoa da casa.")
    else:
        g["rodada"] += 1
        g["fase"], g["vez"] = "turno", ativos(g)[0]


def palpite(g, i, s, a, l):
    j = g["jogadores"][i]
    if g["fase"] == "ultima":
        if not j["ativo"] or str(i) in g["finais"]:
            raise Erro("Você não pode mais palpitar.")
        if s is None:
            g["finais"][str(i)] = None
        else:
            validar_trio(g, s, a, l)
            g["finais"][str(i)] = {"suspeito": s, "arma": a, "local": l}
        _fechar_ultima(g)
        return
    minha_vez(g, i)
    validar_trio(g, s, a, l)
    if {"suspeito": s, "arma": a, "local": l} == g["solucao"]:
        g["vencedores"] = [j["nome"]]
        g["fase"] = "fim"
        log(g, f"{j['nome']} resolveu o caso!")
        return
    j["ativo"] = False
    log(g, f"{j['nome']} fez uma acusação errada. Continua na mesa só para mostrar cartas.")
    if not ativos(g):
        g["fase"] = "fim"
        log(g, "Ninguém restou para investigar. O assassino fugiu.")
        return
    _avancar(g)


def _fechar_ultima(g):
    if all(str(k) in g["finais"] for k in ativos(g)):
        g["vencedores"] = [g["jogadores"][int(k)]["nome"] for k, v in g["finais"].items() if v == g["solucao"]]
        g["fase"] = "fim"
        log(g, "Caso encerrado." if g["vencedores"] else "O assassino fugiu.")


def opcoes_extras(g, j):
    marcas = j["notas"]["marcas"]
    cats = {"suspeito": [x for x in NPC if x != g["vitima"]], "arma": list(ARMA), "local": list(LOCAL)}
    out = []
    for c, ids in cats.items():
        livres = [f"{c}:{x}" for x in ids if marcas.get(f"{c}:{x}") != "descartado"]
        if len(livres) == 1:
            out.append(livres[0])
    return out


def interrogar(g, i, npc, tipo, alvo):
    j = g["jogadores"][i]
    if g["fase"] != "interrogatorio":
        raise Erro("Não é hora de interrogar.")
    if not j["ativo"] or i in g["interrogados"]:
        raise Erro("Você não tem mais perguntas neste interrogatório.")
    if npc not in NPC or npc == g["vitima"]:
        raise Erro("Escolha alguém da casa para interrogar.")
    if tipo in ("passou", "suspeita"):
        alvo = None
    elif tipo == "local":
        if alvo not in LOCAL:
            raise Erro("Escolha um local.")
    elif tipo == "arma":
        if alvo not in ARMA:
            raise Erro("Escolha uma arma.")
    elif tipo == "extra":
        if alvo not in opcoes_extras(g, j):
            raise Erro("Essa pergunta não está liberada.")
    else:
        raise Erro("Pergunta inválida.")
    p = REGRAS["rodadas_interrogatorio"].index(g["rodada"])
    texto = N.responder(g["seed"], g["noite"], g["vitima"], g["solucao"], npc, p, tipo, alvo)
    j["respostas"].append({"rodada": g["rodada"], "npc": npc, "tipo": tipo, "alvo": alvo, "texto": texto})
    g["interrogados"].append(i)
    _fechar_interrogatorio(g)


def _fechar_interrogatorio(g):
    if all(k in g["interrogados"] for k in ativos(g)):
        if g["rodada"] == REGRAS["rodadas_interrogatorio"][-1]:
            g["fase"], g["finais"] = "ultima", {}
            log(g, "23h30. Última chance de palpite antes que o assassino fuja.")
        else:
            g["rodada"] += 1
            g["fase"], g["vez"] = "turno", ativos(g)[0]


def _nome_carta(c):
    cat, id_ = c.split(":")
    return {"suspeito": NPC, "arma": ARMA, "local": LOCAL}[cat][id_]["nome"]


def sair(g, i):
    j = g["jogadores"][i]
    if g["fase"] in ("lobby", "fim"):
        raise Erro("Não há partida em andamento para sair.")
    if j.get("saiu"):
        raise Erro("Você já saiu desta partida.")
    if i == 0:
        raise Erro("Quem criou a sala não pode sair: encerre a partida.")
    j["saiu"], j["ativo"] = True, False
    g["finais"].pop(str(i), None)
    cartas = ", ".join(_nome_carta(c) for c in j["mao"]) or "nenhuma"
    log(g, f"{j['nome']} saiu da partida. Cartas reveladas: {cartas}.")
    if not ativos(g):
        g.update(fase="fim", pergunta=None, vencedores=[])
        log(g, "Ninguém restou para investigar. O assassino fugiu.")
        return
    fase = g["fase"]
    if fase == "turno" and g["vez"] == i:
        _avancar(g)
    elif fase == "resposta" and g["vez"] == i:
        _avancar(g)
    elif fase == "resposta" and g["pergunta"]["responde"] == i:
        _proximo_respondente(g, i)
    elif fase == "interrogatorio":
        _fechar_interrogatorio(g)
    elif fase == "ultima":
        _fechar_ultima(g)


def encerrar(g, i):
    if i != 0:
        raise Erro("Só quem criou a sala pode encerrar a partida.")
    if g["fase"] in ("lobby", "fim"):
        raise Erro("Não há partida em andamento para encerrar.")
    g.update(fase="fim", pergunta=None, vencedores=[], encerrada=True)
    log(g, f"{g['jogadores'][i]['nome']} encerrou a partida.")


def anotar(g, i, marcas, texto):
    validas = {"descartado", "suspeito", "duvida"}
    g["jogadores"][i]["notas"] = {
        "marcas": {str(k)[:40]: v for k, v in list((marcas or {}).items())[:40] if v in validas},
        "texto": str(texto or "")[:4000],
    }


def visao(g, i):
    """O que o jogador i pode ver. Nada fora daqui sai do servidor."""
    j = g["jogadores"][i]
    v = {"fase": g["fase"], "partida": g.get("partida", 1), "eu": i, "log": g["log"],
         "jogadores": [{"nome": x["nome"], "ativo": x["ativo"], "cartas": len(x["mao"]),
                        "saiu": bool(x.get("saiu")), "reveladas": x["mao"] if x.get("saiu") else None}
                       for x in g["jogadores"]],
         "notas": j["notas"]}
    if g["fase"] == "lobby":
        return v
    v.update(vitima=g["vitima"], rodada=g["rodada"], vez=g["vez"], perguntou=g["perguntou"],
             baralho=len(g["baralho"]), mao=j["mao"], vistos=j["vistos"], respostas=j["respostas"],
             pergunta=g["pergunta"])
    if g["fase"] == "resposta" and g["pergunta"]["responde"] == i:
        v["uteis"] = cartas_uteis(g, i)
    if g["fase"] == "interrogatorio":
        v["ja_interroguei"] = i in g["interrogados"]
        v["faltam"] = [g["jogadores"][k]["nome"] for k in ativos(g) if k not in g["interrogados"]]
        v["extras"] = opcoes_extras(g, j)
    if g["fase"] == "ultima":
        v["ja_palpitei"] = str(i) in g["finais"]
        v["faltam"] = [g["jogadores"][k]["nome"] for k in ativos(g) if str(k) not in g["finais"]]
    if g["fase"] == "fim":
        v.update(solucao=g["solucao"], vencedores=g["vencedores"], encerrada=bool(g.get("encerrada")))
    return v
