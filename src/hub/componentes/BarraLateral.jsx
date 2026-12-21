import { IconeCasa, IconeEngrenagem, IconeGrade, IconeInfo, Livros } from '../icones.jsx'

const ITENS = [
  { id: 'inicio', rotulo: 'Início', Icone: IconeCasa },
  { id: 'biblioteca', rotulo: 'Biblioteca', Icone: IconeGrade },
  { id: 'config', rotulo: 'Configurações', Icone: IconeEngrenagem },
  { id: 'sobre', rotulo: 'Sobre', Icone: IconeInfo },
]

export default function BarraLateral({ pagina, irPara, aberta }) {
  return (
    <aside className={'barra-lateral' + (aberta ? ' aberta' : '')}>
      <a
        className="marca"
        href="#"
        onClick={(e) => {
          e.preventDefault()
          irPara('inicio')
        }}
      >
        <img className="marca-icone" src="/img/hub/logo.png" alt="" />
        <span>GameRoot</span>
      </a>

      <nav className="menu" aria-label="Menu principal">
        {ITENS.map(({ id, rotulo, Icone }) => (
          <button
            key={id}
            className={'menu-item' + (pagina === id ? ' ativo' : '')}
            onClick={() => irPara(id)}
          >
            <Icone />
            {rotulo}
          </button>
        ))}
      </nav>

      <Livros className="livros" />
      <p className="rodape-lateral">Feito com carinho.<br />Boa jogatina!</p>
    </aside>
  )
}
