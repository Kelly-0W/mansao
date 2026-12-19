import os
import secrets
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from fastapi import FastAPI, Header
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from _lib import jogo as J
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
    alvo: str | None = None
    marcas: dict | None = None
    texto: str | None = None
    modo: str | None = None


def erro(msg, status=400):
    return JSONResponse({"erro": msg}, status_code=status)


@app.exception_handler(J.Erro)
def _regra(_req, e):
    return erro(str(e))


def checar(code):
    if store is None:
        raise J.Erro("O Firebase não está configurado. Confira as variáveis de ambiente na Vercel.")
    code = code.upper()
    if len(code) != 5 or not code.isascii() or not code.isalnum() or store.ler(code) is None:
        raise J.Erro("Sala não encontrada.")
    return code


@app.post("/api/salas")
def criar(c: Corpo):
    if store is None:
        return erro("O Firebase não está configurado. Confira as variáveis de ambiente na Vercel.", 500)
    g, token = J.nova_sala(c.nome)
    for _ in range(20):
        code = "".join(secrets.choice("ABCDEFGHJKLMNPQRSTUVWXYZ23456789") for _ in range(5))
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
