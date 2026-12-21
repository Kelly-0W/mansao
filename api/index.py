import os
import secrets
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from fastapi import FastAPI, Header
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from _lib import jogo as J
from _lib import panela as P
from _lib.store import criar_store

app = FastAPI()
store = criar_store()


class Corpo(BaseModel):
    nome: str | None = None
    suspeito: str | None = None
    arma: str | None = None
    local: str | None = None
    carta: str | None = None
    npc: str | None = None
    tipo: str | None = None
    alvo: int | None = None
    marcas: dict | None = None
    texto: str | None = None
    modo: str | None = None
    # Panela em Jogo
    indice: int | None = None
    itens: list[str] | None = None
    prep: str | None = None
    de: str | None = None
    para: str | None = None
    aceita: bool | None = None


def erro(msg, status=400):
    return JSONResponse({"erro": msg}, status_code=status)


@app.exception_handler(J.Erro)
def _regra(_req, e):
    return erro(str(e))


@app.exception_handler(P.Erro)
def _regra_panela(_req, e):
    return erro(str(e))


def gerar_codigo():
    return "".join(secrets.choice("ABCDEFGHJKLMNPQRSTUVWXYZ23456789") for _ in range(5))


def checar(code):
    if store is None:
        raise J.Erro("O Firebase não está configurado. Confira as variáveis de ambiente na Vercel.")
    code = code.upper()
    if len(code) != 5 or not code.isascii() or not code.isalnum() or store.ler(code) is None:
        raise J.Erro("Sala não encontrada.")
    return code


# ============================ MANSÃO ============================

@app.post("/api/salas")
def criar(c: Corpo):
    if store is None:
        return erro("O Firebase não está configurado. Confira as variáveis de ambiente na Vercel.", 500)
    g, token = J.nova_sala(c.nome)
    for _ in range(20):
        code = gerar_codigo()
        if store.criar(code, g):
            return {"codigo": code, "token": token}
    return erro("Não consegui criar a sala, tente de novo.", 500)


@app.post("/api/salas/{code}/entrar")
def entrar(code: str, c: Corpo):
    code = checar(code)
    out = {}

    def fn(g):
        out["token"] = J.entrar(g, c.nome)

    store.alterar(code, fn)
    store.avisar(code)
    return {"codigo": code, "token": out["token"]}


@app.get("/api/salas/{code}")
def ver(code: str, x_token: str = Header("")):
    code = checar(code)
    g = store.ler(code)
    return JSONResponse(J.visao(g, J.achar(g, x_token)), headers={"Cache-Control": "no-store"})


ACOES = {
    "modo": lambda g, i, c: J.escolher_modo(g, i, c.modo),
    "iniciar": lambda g, i, c: J.iniciar(g, i, c.modo),
    "perguntar": lambda g, i, c: J.perguntar(g, i, c.suspeito, c.arma, c.local),
    "responder": lambda g, i, c: J.responder(g, i, c.carta),
    "passar": lambda g, i, c: J.passar(g, i),
    "palpite": lambda g, i, c: J.palpite(g, i, c.suspeito, c.arma, c.local),
    "interrogar": lambda g, i, c: J.interrogar(g, i, c.npc, c.tipo, c.alvo),
    "revanche": lambda g, i, c: J.revanche(g, i, c.tipo == "sala"),
    "anotar": lambda g, i, c: J.anotar(g, i, c.marcas, c.texto),
    "sair": lambda g, i, c: J.sair(g, i),
    "encerrar": lambda g, i, c: J.encerrar(g, i),
}


@app.post("/api/salas/{code}/{acao}")
def agir(code: str, acao: str, c: Corpo, x_token: str = Header("")):
    if acao not in ACOES:
        return erro("Ação inválida.", 404)
    code = checar(code)
    res = {}

    def fn(g):
        i = J.achar(g, x_token)
        if g["jogadores"][i].get("saiu"):
            raise J.Erro("Você saiu desta partida.")
        ACOES[acao](g, i, c)
        res["visao"] = J.visao(g, i)

    store.alterar(code, fn)
    if acao != "anotar":
        store.avisar(code)
    return res["visao"]


# ========================= PANELA EM JOGO =========================

# As salas do Panela usam a mesma store, com prefixo próprio para não
# colidir com os códigos da Mansão.
def chave_panela(code):
    return "panela-" + code


def checar_panela(code):
    if store is None:
        raise P.Erro("O Firebase não está configurado. Confira as variáveis de ambiente na Vercel.")
    code = code.upper()
    if len(code) != 5 or not code.isascii() or not code.isalnum() or store.ler(chave_panela(code)) is None:
        raise P.Erro("Sala não encontrada.")
    return code


@app.post("/api/panela/salas")
def panela_criar(c: Corpo):
    if store is None:
        return erro("O Firebase não está configurado. Confira as variáveis de ambiente na Vercel.", 500)
    g, token = P.nova_sala(c.nome)
    for _ in range(20):
        code = gerar_codigo()
        if store.criar(chave_panela(code), g):
            return {"codigo": code, "token": token}
    return erro("Não consegui criar a sala, tente de novo.", 500)


@app.post("/api/panela/salas/{code}/entrar")
def panela_entrar(code: str, c: Corpo):
    code = checar_panela(code)
    out = {}

    def fn(g):
        out["token"] = P.entrar(g, c.nome)

    store.alterar(chave_panela(code), fn)
    store.avisar(chave_panela(code))
    return {"codigo": code, "token": out["token"]}


@app.get("/api/panela/salas/{code}")
def panela_ver(code: str, x_token: str = Header("")):
    code = checar_panela(code)
    g = store.ler(chave_panela(code))
    return JSONResponse(P.visao(g, P.achar(g, x_token), code), headers={"Cache-Control": "no-store"})


PANELA_ACOES = {
    "iniciar": lambda g, i, c: P.iniciar(g, i),
    "comprar-receita": lambda g, i, c: P.comprar_receita(g, i, c.indice),
    "comprar-preparo": lambda g, i, c: P.comprar_preparo(g, i, c.indice, c.itens),
    "redistribuir": lambda g, i, c: P.redistribuir(g, i, c.itens),
    "processar": lambda g, i, c: P.processar(g, i, c.prep, c.de, c.para),
    "propor-troca": lambda g, i, c: P.propor_troca(g, i, c.alvo, c.itens),
    "responder-troca": lambda g, i, c: P.responder_troca(g, i, bool(c.aceita), c.itens),
    "concluir-troca": lambda g, i, c: P.concluir_troca(g, i),
    "cancelar-troca": lambda g, i, c: P.cancelar_troca(g, i),
    "encerrar": lambda g, i, c: P.encerrar_turno(g, i),
    "sair": lambda g, i, c: P.sair(g, i),
    "encerrar-partida": lambda g, i, c: P.encerrar_partida(g, i),
    "descartar": lambda g, i, c: P.descartar(g, i, c.itens),
}


@app.post("/api/panela/salas/{code}/{acao}")
def panela_agir(code: str, acao: str, c: Corpo, x_token: str = Header("")):
    if acao not in PANELA_ACOES:
        return erro("Ação inválida.", 404)
    code = checar_panela(code)
    res = {}

    def fn(g):
        i = P.achar(g, x_token)
        PANELA_ACOES[acao](g, i, c)
        res["visao"] = P.visao(g, i, code)

    store.alterar(chave_panela(code), fn)
    store.avisar(chave_panela(code))
    return res["visao"]
