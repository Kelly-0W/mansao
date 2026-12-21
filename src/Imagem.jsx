import { useState } from 'react'

const EXT = ['webp', 'png', 'jpg']

// Procura public/img/mansao/<caminho>.webp, .png e .jpg. Se não achar, mostra o espaço reservado.
export default function Imagem({ caminho, rotulo, forma = 'quadrada' }) {
  const [i, setI] = useState(0)
  if (i >= EXT.length)
    return <div className={`img vazia ${forma}`}><span>{rotulo}</span></div>
  return <img className={`img ${forma}`} alt={rotulo} src={`/img/mansao/${caminho}.${EXT[i]}`} onError={() => setI(i + 1)} />
}
