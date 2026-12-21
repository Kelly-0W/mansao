import { IconeMenu, IconePerfil } from '../icones.jsx'

export default function TopoMobile({ aoAbrirMenu }) {
  return (
    <header className="topo-mobile">
      <button className="icone-botao" onClick={aoAbrirMenu} aria-label="Abrir menu">
        <IconeMenu />
      </button>
      <div className="marca-mobile">
        <img className="marca-icone" src="/img/hub/logo.png" alt="" />
        <span>GameRoot</span>
      </div>
      <button className="avatar" aria-label="Perfil">
        <IconePerfil />
      </button>
    </header>
  )
}
