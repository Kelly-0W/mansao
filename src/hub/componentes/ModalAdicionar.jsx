import { useEffect, useRef } from 'react'

export default function ModalAdicionar({ aberto, aoFechar, aoAdicionar }) {
  const ref = useRef(null)

  useEffect(() => {
    const dlg = ref.current
    if (!dlg) return
    if (aberto && !dlg.open) dlg.showModal()
    if (!aberto && dlg.open) dlg.close()
  }, [aberto])

  function enviar(e) {
    e.preventDefault()
    const dados = new FormData(e.currentTarget)
    const nome = String(dados.get('nome') || '').trim()
    if (!nome) return
    aoAdicionar({
      nome,
      link: String(dados.get('link') || '').trim(),
      capa: String(dados.get('capa') || '').trim(),
    })
    e.currentTarget.reset()
  }

  return (
    <dialog ref={ref} aria-labelledby="hub-titulo-adicionar" onClose={aoFechar}>
      <form onSubmit={enviar}>
        <h2 id="hub-titulo-adicionar">Adicionar Jogo</h2>
        <p className="modal-sub">No futuro isso vai cadastrar o jogo no catálogo da API.</p>

        <label>
          Nome do jogo
          <input name="nome" type="text" placeholder="Ex.: Jardim das Estações" required />
        </label>
        <label>
          Link do jogo
          <input name="link" type="url" placeholder="https://..." />
        </label>
        <label>
          Capa (URL)
          <input name="capa" type="text" placeholder="Deixe vazio para usar uma arte padrão" />
        </label>

        <div className="modal-acoes">
          <button type="button" className="botao-contorno" onClick={aoFechar}>
            Cancelar
          </button>
          <button type="submit" className="botao-principal">
            Adicionar
          </button>
        </div>
      </form>
    </dialog>
  )
}
