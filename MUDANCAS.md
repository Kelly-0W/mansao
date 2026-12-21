# Mudanças

## Elenco por número de jogadores (locais intactos)
- `data/armas.json`: `estatueta` (min_jogadores 7) e `garrafa` (8). Sem o campo, vale para 3+.
- `data/npcs.json`: `lucia` e `caio` (min_jogadores 8; rivais entre si, traços já existentes, postos biblioteca e hall).
- n=7: 7 suspeitos, 8 armas, 9 locais (baralho 21). n=8: 9 suspeitos, 9 armas, 9 locais (baralho 24). n=3 a 6 não mudam.
- `dados.elenco_para(n)`; `jogo.iniciar` guarda `g["elenco"]`; `validar_trio`, `opcoes_extras`, `interrogar` e `noite.py` usam o elenco ativo; `visao` expõe `elenco` e `modo`.

## Dois modos
- `gradual` (atual): cartas iniciais por n + 1 carta por jogador por rodada; sobras reveladas.
- `classico`: todo o baralho é dado no início; o que não divide por igual fica à vista.
- API: ação `modo` (só o criador, no lobby) e `iniciar` aceita `modo`. A revanche mantém o modo.
- Front (`src/App.jsx`): seletor de modo no lobby (só o criador clica; os outros veem o escolhido) e todas as listas (cartas, mapa, fichas, interrogatório, bloco de notas) filtradas pelo `elenco`. Se dois NPCs dividem um posto (Otávio e Caio no Hall), o mapa mostra os dois.
- Arte a colocar em `public/img/mansao/`: `retratos/lucia`, `retratos/caio`, `armas/estatueta`, `armas/garrafa` (.webp, .png ou .jpg). Sem arte, o app mostra o espaço reservado.

## Não incluído
- Rodízio de quem abre a rodada: testado, não ajudou (`g["inicio"]` fica 0).
