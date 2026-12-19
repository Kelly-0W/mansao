"""Linha do tempo da noite e respostas dos interrogatórios."""
import hashlib
import random
from .dados import ARMA, FRASES, LOCAL, NPC, REGRAS, VIZINHOS


def _sub(e):
    if not e:
        return NPC, ARMA, LOCAL
    return ({k: NPC[k] for k in e["npcs"]}, {k: ARMA[k] for k in e["armas"]}, {k: LOCAL[k] for k in e["locais"]})


def rng(*partes):
    h = hashlib.sha256("|".join(map(str, partes)).encode()).digest()
    return random.Random(int.from_bytes(h[:8], "big"))


def gerar_linha_do_tempo(seed, vitima, solucao, elenco=None):
    NPC, ARMA, LOCAL = _sub(elenco)
    r = rng(seed, "noite")
    suspeitos = [n for n in NPC if n != vitima]
    culpado = solucao["suspeito"]
    inocentes = [n for n in suspeitos if n != culpado]
    armas_inocentes = [a for a in ARMA if a != solucao["arma"]]
    onde = solucao["local"]
    periodos = []
    for p in range(len(REGRAS["rodadas_interrogatorio"])):
        destino = r.choice(VIZINHOS[onde])
        movs = [{"quem": culpado, "de": onde, "para": destino,
                 "arma": solucao["arma"] if p == 0 else None}]
        onde = destino
        for quem in r.sample(inocentes, min(len(inocentes), REGRAS["inocentes_circulando_por_periodo"])):
            de = r.choice(list(LOCAL))
            movs.append({"quem": quem, "de": de, "para": r.choice(VIZINHOS[de]),
                         "arma": r.choice(armas_inocentes) if r.random() < 0.5 else None})
        r.shuffle(movs)
        ruidos = {}
        for lid in r.sample([l for l in LOCAL if l != solucao["local"]], 2):
            ruidos[lid] = ARMA[r.choice(list(ARMA))]["som"]
        periodos.append({"movimentos": movs, "ruidos": ruidos})
    mentirosos = [n for n in inocentes if r.random() < REGRAS["chance_mentir_sobre_rival"]]
    return {"periodos": periodos, "mentirosos": mentirosos}


def figura(seed, npc, periodo, vitima, culpado, elenco=None):
    NPC, ARMA, LOCAL = _sub(elenco)
    """Um único traço do culpado, nunca um que só ele tenha entre os suspeitos."""
    suspeitos = [NPC[n] for n in NPC if n != vitima]
    c = NPC[culpado]
    ok = [k for k in ("roupa", "acessorio", "mao") if sum(s[k] == c[k] for s in suspeitos) > 1]
    k = rng(seed, "traco", npc, periodo).choice(ok)
    return FRASES["tracos"][k][c[k]]


def responder(seed, noite, vitima, solucao, npc_id, periodo, tipo, alvo, elenco=None):
    NPC, ARMA, LOCAL = _sub(elenco)
    r = rng(seed, npc_id, periodo, tipo, alvo or "")
    npc = NPC[npc_id]
    culpado = solucao["suspeito"]
    sou_culpado = npc_id == culpado
    alcance = {npc["posto"], *VIZINHOS[npc["posto"]]}
    per = noite["periodos"][periodo]
    movs = [m for m in per["movimentos"] if m["quem"] != npc_id]
    fig = figura(seed, npc_id, periodo, vitima, culpado, elenco)

    def frase(chave, **kw):
        modelo = r.choice(FRASES[chave])
        if "para" in kw:  # contrações: "d{para}" -> "do Hall" / "da Adega"
            o = kw["para"]
            modelo = modelo.replace("d{para}", "d" + o)
        s = modelo.format(**kw)
        return s[0].upper() + s[1:]

    if tipo == "passou":
        visiveis = [m for m in movs if m["de"] in alcance or m["para"] in alcance]
        rival = npc["rival"]
        if npc_id in noite["mentirosos"] and rival != vitima:
            return frase("passou_mentira_rival", nome=NPC[rival]["nome"], para=LOCAL[r.choice(sorted(alcance))]["o"])
        if sou_culpado:
            visiveis = []
        if not visiveis:
            return r.choice(FRASES["passou_ninguem"])
        visiveis.sort(key=lambda m: m["quem"] != culpado)
        linhas = []
        for m in visiveis[:2]:
            if m["quem"] == culpado:
                linhas.append(frase("passou_culpado", figura=fig, para=LOCAL[m["para"]]["o"]))
            else:
                linhas.append(frase("passou_inocente", nome=NPC[m["quem"]]["nome"], para=LOCAL[m["para"]]["o"]))
        r.shuffle(linhas)
        return " ".join(linhas)

    if tipo == "local":
        if alvo not in alcance:
            return FRASES["fora_de_alcance"]
        no = LOCAL[alvo]["no"]
        kw = {"no": no, "no_cap": no[0].upper() + no[1:]}
        if sou_culpado:
            return frase("local_nada", **kw)
        if alvo == solucao["local"] and periodo == 0:
            return frase("local_crime_inicio", som=ARMA[solucao["arma"]]["som"], **kw)
        aqui = [m for m in movs if alvo in (m["de"], m["para"])]
        for m in aqui:
            if m["quem"] == culpado:
                return frase("local_passagem_culpado", figura=fig, **kw)
        if alvo in per["ruidos"]:
            return frase("local_ruido", som=per["ruidos"][alvo], **kw)
        if aqui:
            return frase("local_passagem_inocente", nome=NPC[aqui[0]["quem"]]["nome"], **kw)
        return frase("local_nada", **kw)

    if tipo == "arma":
        a = ARMA[alvo]["frase"]
        if not sou_culpado:
            for m in movs:
                if m["arma"] == alvo and (m["de"] in alcance or m["para"] in alcance):
                    if m["quem"] == culpado:
                        return frase("arma_culpado", figura=fig, arma=a)
                    return frase("arma_inocente", nome=NPC[m["quem"]]["nome"], arma=a)
        return frase("arma_nada", arma=a)

    if tipo == "suspeita":
        v = NPC[vitima]["nome"]
        acusado = next(n for n in NPC.values() if n["rival"] == vitima)
        if acusado["id"] == npc_id:
            return frase("suspeita_defesa", vitima=v)
        return FRASES["suspeita"].format(a=acusado["nome"], vitima=v)

    if tipo == "extra":
        cat, item = alvo.split(":")
        certo = solucao[cat] == item
        if r.random() > REGRAS["chance_impressao_correta"] or sou_culpado:
            certo = not certo
        nome = {"suspeito": NPC, "arma": ARMA, "local": LOCAL}[cat][item]["nome"]
        return frase("extra_reforca" if certo else "extra_duvida", alvo=nome)

    raise ValueError(tipo)
