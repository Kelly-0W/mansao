# Meia-Noite na Mansão

React (Vite) + FastAPI + Firebase Realtime Database, pronto para a Vercel. Leva uns 15 minutos para colocar no ar, tudo nos planos gratuitos.

## 1. Firebase
1. Entre em https://console.firebase.google.com e crie um projeto (pode desativar o Analytics).
2. Menu **Build / Criação → Realtime Database → Criar banco de dados**. Escolha "modo bloqueado".
3. Copie a **URL do banco** que aparece no topo (algo como `https://meu-jogo-default-rtdb.firebaseio.com`).
4. Na aba **Regras**, apague tudo, cole o conteúdo de `firebase-regras.json` e clique em **Publicar**.
5. Engrenagem → **Configurações do projeto → Contas de serviço → Gerar nova chave privada**. Vai baixar um `.json`.

> Esse `.json` é uma senha. **Não coloque ele no GitHub.** Ele vai só nas variáveis da Vercel.

## 2. GitHub
Crie um repositório e suba o conteúdo desta pasta.

## 3. Vercel
1. https://vercel.com → **Add New → Project** → importe o repositório.
2. Antes do Deploy, abra **Environment Variables** e crie estas três:

| Nome | Valor |
|---|---|
| `FIREBASE_SERVICE_ACCOUNT` | o conteúdo inteiro do `.json` baixado (abra no bloco de notas, copie tudo, cole) |
| `FIREBASE_DATABASE_URL` | a URL do banco |
| `VITE_FIREBASE_DATABASE_URL` | a mesma URL do banco |

3. Clique em **Deploy**. Se mudar alguma variável depois, faça **Redeploy**.

## 4. Testar
Abra o link, crie uma sala e mande o link de convite para mais 2 pessoas (ou abra em 2 janelas anônimas diferentes, em navegadores diferentes).

## Rodar no seu computador (opcional)
Sem configurar o Firebase ele usa a memória, serve pra testar.
```bash
# terminal 1
pip install -r requirements.txt uvicorn
uvicorn index:app --app-dir api --reload --port 8000

# terminal 2
npm install
npm run dev
```
Abra http://localhost:5173.

## Imagens
Prompts, pastas e nomes dos arquivos: veja `PROMPTS_IMAGENS.md`.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| Personagens, postos, rivais, intrigas | `data/npcs.json` |
| Armas | `data/armas.json` |
| Cômodos e o mapa | `data/mapa.json` |
| Falas dos interrogatórios | `data/frases.json` |
| Cartas iniciais, ritmo do baralho, rodadas de interrogatório, chance de mentira | `data/regras.json` |
| Cores e visual | `src/styles.css` |
| Lógica da partida | `api/_lib/jogo.py` |
| Linha do tempo e respostas dos NPCs | `api/_lib/noite.py` |

## Decisões onde o documento deixava em aberto
- **WebSocket → Firebase.** O Firebase guarda o estado e avisa os celulares quando algo muda; o FastAPI valida tudo. O navegador só consegue ler um contador de "mudou algo" e busca a própria visão na API, então solução, baralho e mãos alheias não chegam nele.
- **Uma pergunta à mesa por turno.**
- **A última chance é simultânea:** todos palpitam (ou passam) e todos que acertarem vencem, sem vantagem pra quem joga primeiro.
- **Traço único nunca é revelado.** Se a vítima for o Bento e o culpado a Maria, "roupa colorida" entregaria ela na hora; nesses casos o jogo sorteia outro traço.
- **Inocentes também circulam e carregam armas** (vistos pelo nome), senão "Viu alguém com X?" só daria positivo para a arma do crime.
- **Ruídos falsos em outros cômodos**, com as mesmas frases do ruído verdadeiro, senão a frase entregaria o local.
- **"O que sabe sobre X?"** é uma impressão: aponta na direção certa em 75% dos casos (ajustável em `regras.json`).
