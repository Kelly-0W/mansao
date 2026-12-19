import json
from pathlib import Path

DIR = Path(__file__).resolve().parents[2] / "data"

def _load(nome):
    return json.loads((DIR / nome).read_text(encoding="utf-8"))

NPCS = _load("npcs.json")
ARMAS = _load("armas.json")
MAPA = _load("mapa.json")
REGRAS = _load("regras.json")
FRASES = _load("frases.json")

NPC = {n["id"]: n for n in NPCS}
ARMA = {a["id"]: a for a in ARMAS}
LOCAL = {l["id"]: l for l in MAPA["locais"]}

def _vizinhos():
    g = MAPA["grade"]
    out = {}
    for y, linha in enumerate(g):
        for x, lid in enumerate(linha):
            v = []
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if 0 <= y + dy < len(g) and 0 <= x + dx < len(g[y + dy]):
                    v.append(g[y + dy][x + dx])
            out[lid] = v
    return out

VIZINHOS = _vizinhos()


def elenco_para(n):
    """Elenco ativo para n jogadores: o que tem min_jogadores <= n. Locais nunca mudam (mapa fixo)."""
    return {"npcs": [x["id"] for x in NPCS if x.get("min_jogadores", 3) <= n],
            "armas": [x["id"] for x in ARMAS if x.get("min_jogadores", 3) <= n],
            "locais": [l["id"] for l in MAPA["locais"]]}
