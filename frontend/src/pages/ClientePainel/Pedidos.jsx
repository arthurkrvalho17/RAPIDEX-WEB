import { useState } from 'react';
import { api } from '../../api/client.js';
import ReagendamentoBanner from './ReagendamentoBanner.jsx';
import { IconX, IconCheckCircle, IconWarning, IconZap, IconStarFilled, IconStarOutline, Stars } from './icons.jsx';

const statusMap = {
  pending: ['Pendente', 's-pending'],
  accepted: ['Aceito', 's-accepted'],
  refused: ['Recusado', 's-refused'],
  completed: ['Concluído', 's-completed'],
  cancelled: ['Cancelado', 's-cancelled'],
};

export default function Pedidos({ pedidos, setPedidos, reagendamentos, onReagendamentoResolved, abacatePayMock, showToast }) {
  const [pixPedidoId, setPixPedidoId] = useState(null);
  const [pixState, setPixState] = useState(null); // 'loading' | 'ask-valor' | 'showing' | 'error'
  const [pix, setPix] = useState(null);
  const [valorInput, setValorInput] = useState('');
  const [erroMsg, setErroMsg] = useState('');

  const [avaliarPedidoId, setAvaliarPedidoId] = useState(null);
  const [avaliarNota, setAvaliarNota] = useState(0);
  const [avaliarHoverNota, setAvaliarHoverNota] = useState(0);
  const [avaliarComentario, setAvaliarComentario] = useState('');
  const [avaliarEnviando, setAvaliarEnviando] = useState(false);

  function abrirAvaliarModal(pedidoId) {
    setAvaliarPedidoId(pedidoId);
    setAvaliarNota(0);
    setAvaliarHoverNota(0);
    setAvaliarComentario('');
  }

  function fecharAvaliarModal() {
    setAvaliarPedidoId(null);
  }

  async function confirmarAvaliacao() {
    if (!avaliarNota) { showToast('Selecione uma nota de 1 a 5 estrelas.', 'red'); return; }
    setAvaliarEnviando(true);
    try {
      await api.post(`/api/cliente/pedidos/${avaliarPedidoId}/avaliacao`, {
        nota: avaliarNota,
        comentario: avaliarComentario.trim() || null,
      });
      setPedidos((prev) => prev.map((p) => (p.id === avaliarPedidoId ? { ...p, notaAvaliacao: avaliarNota } : p)));
      fecharAvaliarModal();
      showToast('Avaliação enviada com sucesso!', 'green');
    } catch (err) {
      showToast(err.message || 'Erro ao enviar avaliação.', 'red');
    } finally {
      setAvaliarEnviando(false);
    }
  }

  function atualizaPagamentoStatus(pedidoId, status) {
    setPedidos((prev) => prev.map((p) => (p.id === pedidoId ? { ...p, pagamentoStatus: status } : p)));
  }

  async function abrirModalPix(pedidoId, valorSugerido) {
    setPixPedidoId(pedidoId);
    setPixState('loading');
    setPix(null);
    try {
      const existente = await api.get(`/api/cliente/pedidos/${pedidoId}/pix`);
      setPix(existente);
      setPixState('showing');
      return;
    } catch {
      // ainda não existe — segue para gerar
    }
    if (valorSugerido) {
      await gerarEExibirPix(pedidoId, valorSugerido);
    } else {
      setPixState('ask-valor');
    }
  }

  async function confirmarValorPix() {
    const valor = parseFloat(valorInput);
    if (!valor || valor <= 0) { showToast('Informe um valor válido.', 'red'); return; }
    await gerarEExibirPix(pixPedidoId, valor);
  }

  async function gerarEExibirPix(pedidoId, valor) {
    setPixState('loading');
    try {
      const novoPix = await api.post(`/api/cliente/pedidos/${pedidoId}/pix?valor=${valor}`);
      setPix(novoPix);
      setPixState('showing');
      atualizaPagamentoStatus(pedidoId, 'pendente');
    } catch (err) {
      setErroMsg(err.message || 'Não foi possível gerar o PIX.');
      setPixState('error');
    }
  }

  async function simularPagamentoPix() {
    if (!pixPedidoId) return;
    try {
      await api.post(`/pagamentos/dev/pedido/${pixPedidoId}/simular-pagamento`);
      atualizaPagamentoStatus(pixPedidoId, 'pago');
      setPix({ status: 'pago' });
      showToast('Pagamento simulado com sucesso!', 'green');
    } catch {
      showToast('Erro ao simular pagamento.', 'red');
    }
  }

  function copiarPix() {
    if (!pix?.pixCode) return;
    navigator.clipboard.writeText(pix.pixCode)
      .then(() => showToast('Código PIX copiado!', 'green'))
      .catch(() => showToast('Não foi possível copiar. Copie manualmente.', ''));
  }

  function fecharPix() {
    setPixPedidoId(null);
    setPixState(null);
    setPix(null);
    setValorInput('');
  }

  return (
    <div>
      <h1 className="page-title">Meus Pedidos</h1>
      <p className="page-sub">Acompanhe o status dos seus pedidos de serviço.</p>

      {reagendamentos.length > 0 && (
        <>
          <div className="section-title" style={{ marginBottom: 12 }}>Reagendamentos Aguardando Aprovação</div>
          {reagendamentos.map((r) => (
            <ReagendamentoBanner key={r.agendamentoId} r={r} onResolved={onReagendamentoResolved} showToast={showToast} />
          ))}
          <div style={{ marginBottom: 24 }} />
        </>
      )}

      {pedidos.length === 0 ? (
        <div className="empty-state">
          <p>Você ainda não fez nenhum pedido. Busque um prestador e solicite um serviço!</p>
        </div>
      ) : (
        pedidos.map((p) => {
          const [label, cls] = statusMap[p.status] || ['Desconhecido', 's-pending'];
          const pago = p.pagamentoStatus === 'pago';
          const podePagar = (p.status === 'accepted' || p.status === 'completed') && !pago;
          const podeAvaliar = p.status === 'completed' && !p.notaAvaliacao;
          return (
            <div className="pedido-row" key={p.id}>
              <div className="pedido-row-info">
                <div className="pedido-row-prestador">{p.prestadorNome}</div>
                <div className="pedido-row-servico">{p.servicoNome}</div>
                <div className="pedido-row-data">
                  {p.dataSugerida ? `Data sugerida: ${p.dataSugerida}${p.horaSugerida ? ' às ' + p.horaSugerida : ''} · ` : ''}Criado em {p.criadoEm}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0, gap: 8 }}>
                {pago && <span className="status-badge s-pago">PIX Pago</span>}
                {!pago && p.pagamentoStatus === 'pendente' && <span className="status-badge s-pending">PIX Pendente</span>}
                <span className={`status-badge ${cls}`}>{label}</span>
                {podePagar && <button className="btn-pix" onClick={() => abrirModalPix(p.id, p.valor || null)}>Pagar PIX</button>}
                {podeAvaliar && <button className="btn-pix" onClick={() => abrirAvaliarModal(p.id)}>Avaliar</button>}
                {p.status === 'completed' && p.notaAvaliacao ? <Stars media={p.notaAvaliacao} /> : null}
              </div>
            </div>
          );
        })
      )}

      {pixPedidoId && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && fecharPix()}>
          <div className="modal-box" style={{ maxWidth: 440 }}>
            <div className="modal-header">
              <span className="modal-title">Pagar via PIX</span>
              <button className="modal-close" onClick={fecharPix}><IconX /></button>
            </div>

            {pixState === 'loading' && (
              <div style={{ textAlign: 'center', padding: 30, color: '#8a92a6', fontSize: 14 }}>
                {pix ? 'Gerando cobrança PIX...' : 'Verificando cobrança PIX...'}
              </div>
            )}

            {pixState === 'ask-valor' && (
              <>
                <p style={{ fontSize: 13, color: '#5a6072', marginBottom: 14 }}>Informe o valor a ser pago:</p>
                <div className="modal-field">
                  <label>Valor (R$)</label>
                  <input type="number" className="pix-valor-input" min="0.01" step="0.01" placeholder="0,00" value={valorInput} onChange={(e) => setValorInput(e.target.value)} />
                </div>
                <div className="modal-actions">
                  <button className="btn-modal-cancel" onClick={fecharPix}>Cancelar</button>
                  <button className="btn-modal-confirm" style={{ background: '#32bcad' }} onClick={confirmarValorPix}>Gerar PIX</button>
                </div>
              </>
            )}

            {pixState === 'error' && (
              <>
                <div style={{ textAlign: 'center', padding: 20, color: '#e24b4a', fontSize: 14 }}>Erro: {erroMsg}</div>
                <div className="modal-actions"><button className="btn-modal-cancel" onClick={fecharPix}>Fechar</button></div>
              </>
            )}

            {pixState === 'showing' && pix && (
              <>
                {pix.status === 'pago' ? (
                  <div className="pix-status-pago"><IconCheckCircle /> Este pedido já foi pago via PIX!</div>
                ) : (
                  <>
                    {abacatePayMock && (
                      <span className="dev-label"><IconWarning /> Ambiente DEV — use o botão abaixo para simular o pagamento</span>
                    )}
                    {pix.valor && <div className="pix-valor">R$ {parseFloat(pix.valor).toFixed(2).replace('.', ',')}</div>}
                    {pix.pixQrBase64 && <img className="pix-qr" src={`data:image/png;base64,${pix.pixQrBase64}`} alt="QR Code PIX" />}
                    {pix.expiresAt && <div className="pix-expires">Válido até {new Date(pix.expiresAt).toLocaleString('pt-BR')}</div>}
                    <p style={{ fontSize: 12, color: '#8a92a6', marginBottom: 6, textAlign: 'center' }}>Ou copie o código Pix Copia e Cola:</p>
                    <div className="pix-code-box">{pix.pixCode}</div>
                    <button className="btn-copy" onClick={copiarPix}>Copiar código PIX</button>
                  </>
                )}
                <div className="modal-actions">
                  {abacatePayMock && pix.status !== 'pago' && (
                    <button className="btn-simular-pix" onClick={simularPagamentoPix}><IconZap /> Testar Transferência PIX</button>
                  )}
                  <button className="btn-modal-cancel" onClick={fecharPix}>Fechar</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {avaliarPedidoId && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && fecharAvaliarModal()}>
          <div className="modal-box" style={{ maxWidth: 440 }}>
            <div className="modal-header">
              <span className="modal-title">Avaliar Serviço</span>
              <button className="modal-close" onClick={fecharAvaliarModal}><IconX /></button>
            </div>

            <div className="modal-field">
              <label>Sua nota</label>
              <div style={{ display: 'flex', gap: 6, fontSize: 28, color: '#f59e0b', cursor: 'pointer' }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <span
                    key={n}
                    onMouseEnter={() => setAvaliarHoverNota(n)}
                    onMouseLeave={() => setAvaliarHoverNota(0)}
                    onClick={() => setAvaliarNota(n)}
                  >
                    {n <= (avaliarHoverNota || avaliarNota) ? <IconStarFilled width={28} height={28} /> : <IconStarOutline width={28} height={28} />}
                  </span>
                ))}
              </div>
            </div>

            <div className="modal-field">
              <label>Comentário (opcional)</label>
              <textarea
                placeholder="Conte como foi sua experiência com o serviço..."
                value={avaliarComentario}
                onChange={(e) => setAvaliarComentario(e.target.value)}
              />
            </div>

            <div className="modal-actions">
              <button className="btn-modal-cancel" onClick={fecharAvaliarModal}>Cancelar</button>
              <button className="btn-modal-confirm" disabled={avaliarEnviando} onClick={confirmarAvaliacao}>
                {avaliarEnviando ? 'Enviando...' : 'Enviar Avaliação'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
