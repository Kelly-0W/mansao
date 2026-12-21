import { IconeCasa, IconeEngrenagem, IconeGrade } from '../icones.jsx'

const ITENS = [
  { id: 'inicio', rotulo: 'Início', Icone: IconeCasa },
  { id: 'biblioteca', rotulo: 'Biblioteca', Icone: IconeGrade },
  { id: 'config', rotulo: 'Configurações', Icone: IconeEngrenagem },
]

export default function NavInferior({ pagina, irPara }) {
  return (
    <nav className="nav-inferior" aria-label="Navegação rápida">
      {ITENS.map(({ id, rotulo, Icone }) => (
        <button
          key={id}
          className={'nav-item' + (pagina === id ? ' ativo' : '')}
          onClick={() => irPara(id)}
        >
          <Icone />
          {rotulo}
        </button>
      ))}
    </nav>
  )
}
