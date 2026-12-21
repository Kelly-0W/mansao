import { useState } from 'react'

const EXT = ['webp', 'png', 'jpg']

// Mostra o emoji da carta e, por cima, /img/panela-em-jogo/<pasta>/<id>.<ext> quando a imagem existe.
export default function CartaImagem({ id, emoji, alt, pasta = 'receitas', className = '' }) {
  const [i, setI] = useState(0)
  const [carregou, setCarregou] = useState(false)
  const semMais = i >= EXT.length

  return (
    <span className={'carta-midia ' + className}>
      <span className="carta-emoji" aria-hidden="true">{emoji}</span>
      {!semMais && (
        <img
          className={'carta-img' + (carregou ? ' visivel' : '')}
          src={`/img/panela-em-jogo/${pasta}/${id}.${EXT[i]}`}
          alt={carregou ? alt : ''}
          loading="lazy"
          onLoad={() => setCarregou(true)}
          onError={() => {
            setCarregou(false)
            setI(i + 1)
          }}
        />
      )}
    </span>
  )
}
