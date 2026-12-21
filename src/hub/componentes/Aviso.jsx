export default function Aviso({ texto }) {
  return (
    <div className={'aviso' + (texto ? ' mostrar' : '')} role="status">
      {texto}
    </div>
  )
}
