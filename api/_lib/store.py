"""Guarda as partidas. Com as variáveis do Firebase usa o Realtime Database; sem elas, memória (só dev local)."""
import json
import os
import threading
import time


class Memoria:
    def __init__(self):
        self.d, self.lock = {}, threading.Lock()

    def ler(self, code):
        s = self.d.get(code)
        return json.loads(s) if s else None

    def criar(self, code, g):
        with self.lock:
            if code in self.d:
                return False
            self.d[code] = json.dumps(g)
            return True

    def alterar(self, code, fn):
        with self.lock:
            g = self.ler(code)
            fn(g)
            self.d[code] = json.dumps(g)
            return g

    def avisar(self, code):
        pass


class Firebase:
    def __init__(self, conta, url):
        import firebase_admin
        from firebase_admin import credentials, db
        if not firebase_admin._apps:
            firebase_admin.initialize_app(credentials.Certificate(json.loads(conta)), {"databaseURL": url})
        self.db = db

    def _ref(self, code):
        return self.db.reference(f"partidas/{code}")

    def ler(self, code):
        s = self._ref(code).get()
        return json.loads(s) if s else None

    def criar(self, code, g):
        novo = json.dumps(g)
        ocupado = []

        def t(atual):
            ocupado.clear()
            if atual:
                ocupado.append(1)
                return atual
            return novo

        self._ref(code).transaction(t)
        return not ocupado

    def alterar(self, code, fn):
        # o estado é uma string JSON: o RTDB apagaria listas vazias e nulls
        def t(atual):
            g = json.loads(atual) if atual else None
            fn(g)
            return json.dumps(g)

        return json.loads(self._ref(code).transaction(t))

    def avisar(self, code):
        # só um número público: os celulares escutam e buscam o estado na API
        self.db.reference(f"avisos/{code}").set(time.time_ns() // 1000)


def criar_store():
    conta, url = os.getenv("FIREBASE_SERVICE_ACCOUNT"), os.getenv("FIREBASE_DATABASE_URL")
    if conta and url:
        return Firebase(conta, url)
    if os.getenv("VERCEL"):
        return None
    return Memoria()
