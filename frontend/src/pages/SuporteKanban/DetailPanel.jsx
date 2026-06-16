import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import { STATUS_LABELS } from './enums.js';

export default function DetailPanel({ chamadoId, onClose, onResolvido }) {
  const [chamado, setChamado] = useState(null);
  const [erro, setErro] = useState(false);
  const [comentarios, setComentarios] = useState(null);
  const [comentariosErro, setComentariosErro] = useState(false);
  const [mensagem, setMensagem] = useState('');

  useEffect(() => {
    if (!chamadoId) return;
    let active = true;
    api.get(`/suporte/chamados/${chamadoId}`)
      .then((d) => { if (active) { setChamado(d); setErro(false); } })
      .catch(() => { if (active) setErro(true); });
    carregarComentarios(chamadoId);
    return () => { active = false; };
  }, [chamadoId]);

  function carregarComentarios(id) {
    api.get(`/suporte/chamados/${id}/comentarios`)
      .then((d) => { setComentarios(d); setComentariosErro(false); })
      .catch(() => setComentariosErro(true));
  }

  async function enviarComentario() {
    const texto = mensagem.trim();
    if (!texto) return;
    try {
      await api.post(`/suporte/chamados/${chamadoId}/comentarios`, { mensagem: texto });
      setMensagem('');
      carregarComentarios(chamadoId);
    } catch {
      alert('Erro ao enviar comentário.');
    }
  }

  async function resolverDoPainel() {
    if (!chamadoId) return;
    try {
      await api.patch(`/suporte/chamados/${chamadoId}/status`, { status: 'RESOLVIDO' });
    } catch (err) {
      console.error('Erro ao atualizar status:', err);
    }
    onClose();
    onResolvido();
  }

  const s = chamado ? (STATUS_LABELS[chamado.status] || { label: chamado.status, css: '' }) : null;

  return (
    <div className="panel-overlay open" onClick={onClose}>
      <div className="detail-panel" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <span className="ticket-id" style={{ fontSize: '.78rem' }}>
                {chamado ? '#' + chamado.id.replace(/-/g, '').substring(0, 4).toUpperCase() : '#----'}
              </span>
              {s && <span className={'status-pill ' + s.css}>{s.label}</span>}
            </div>
            <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--gray-900)' }}>
              {erro ? 'Erro ao carregar chamado.' : (chamado ? chamado.titulo : 'Carregando...')}
            </div>
          </div>
          <button className="panel-close" onClick={onClose}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </button>
        </div>
        <div className="panel-body">
          <div className="panel-section">
            <div className="panel-section-title">Detalhes</div>
            <div className="info-row"><span className="info-key">Usuário</span><span className="info-val">{chamado ? chamado.usuarioId : '—'}</span></div>
            <div className="info-row"><span className="info-key">Categoria</span><span className="info-val">{chamado ? chamado.tipoEvento : '—'}</span></div>
            <div className="info-row"><span className="info-key">Prioridade</span><span className="info-val">{chamado ? chamado.prioridade : '—'}</span></div>
            <div className="info-row"><span className="info-key">Agente</span><span className="info-val">{chamado?.atribuidoA || '—'}</span></div>
            <div className="info-row"><span className="info-key">Aberto em</span><span className="info-val">{chamado ? new Date(chamado.criadoEm).toLocaleString('pt-BR') : '—'}</span></div>
          </div>
          <div className="panel-section">
            <div className="panel-section-title">Descrição</div>
            <p className="panel-desc-text">{chamado ? chamado.descricao : '—'}</p>
          </div>
          <div className="panel-section">
            <div className="panel-section-title">Ações Rápidas</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                className="btn btn-primary"
                style={{ fontSize: '.78rem', padding: '6px 12px', background: 'var(--green)', display: 'inline-flex', alignItems: 'center', gap: 5 }}
                onClick={resolverDoPainel}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                Marcar Resolvido
              </button>
              <button className="btn btn-outline" style={{ fontSize: '.78rem', padding: '6px 12px' }} onClick={onClose}>Fechar</button>
            </div>
          </div>
          <div className="panel-section">
            <div className="panel-section-title">Comentários</div>
            <div>
              {comentariosErro && <div className="comment-empty">Erro ao carregar comentários.</div>}
              {!comentariosErro && comentarios === null && <div className="panel-loading">Carregando...</div>}
              {!comentariosErro && comentarios && comentarios.length === 0 && (
                <div className="comment-empty">Nenhum comentário ainda.</div>
              )}
              {!comentariosErro && comentarios && comentarios.length > 0 && comentarios.map((c) => (
                <div className="comment-item" key={c.id}>
                  <div className="comment-header">
                    <span className={'comment-author ' + c.autorTipo}>{c.autorTipo === 'SUPORTE' ? 'Suporte' : c.autorNome}</span>
                    <span className="comment-time">{new Date(c.criadoEm).toLocaleString('pt-BR')}</span>
                  </div>
                  <div className="comment-msg">{c.mensagem}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="reply-box">
          <textarea
            className="reply-textarea"
            placeholder="Escreva uma atualização para o usuário..."
            value={mensagem}
            onChange={(e) => setMensagem(e.target.value)}
          />
          <div className="reply-actions">
            <button className="btn btn-primary" onClick={enviarComentario}>Enviar</button>
          </div>
        </div>
      </div>
    </div>
  );
}
