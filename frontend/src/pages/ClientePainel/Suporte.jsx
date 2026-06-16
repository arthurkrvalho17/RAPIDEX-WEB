import { useState } from 'react';
import { api } from '../../api/client.js';
import { IconPlus, IconX, IconMessageLg } from './icons.jsx';

const chamadoStatusMap = {
  ABERTO: ['Aberto', 'status-aberto'],
  EM_ATENDIMENTO: ['Em atendimento', 'status-em_atendimento'],
  RESOLVIDO: ['Resolvido', 'status-resolvido'],
  FECHADO: ['Fechado', 'status-fechado'],
};

export default function Suporte({ chamados, setChamados, tiposEvento, showToast }) {
  const [modalNovoOpen, setModalNovoOpen] = useState(false);
  const [tipoEvento, setTipoEvento] = useState(tiposEvento[0]?.value || '');
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [enviandoChamado, setEnviandoChamado] = useState(false);

  const [detalheChamado, setDetalheChamado] = useState(null);
  const [comentarios, setComentarios] = useState(null); // null = loading
  const [comentariosErro, setComentariosErro] = useState(false);
  const [resposta, setResposta] = useState('');
  const [enviandoResposta, setEnviandoResposta] = useState(false);

  function abrirModalNovo() {
    setTipoEvento(tiposEvento[0]?.value || '');
    setTitulo('');
    setDescricao('');
    setModalNovoOpen(true);
  }

  async function confirmarChamado() {
    if (!titulo.trim() || !descricao.trim()) { showToast('Preencha o título e a descrição.', 'red'); return; }
    setEnviandoChamado(true);
    try {
      const novo = await api.post('/api/cliente/chamados', { tipoEvento, titulo: titulo.trim(), descricao: descricao.trim() });
      setModalNovoOpen(false);
      setChamados((prev) => [novo, ...prev]);
      showToast('Chamado aberto com sucesso!', 'green');
    } catch {
      showToast('Erro ao abrir chamado.', 'red');
    } finally {
      setEnviandoChamado(false);
    }
  }

  async function abrirDetalhe(chamado) {
    setDetalheChamado(chamado);
    setResposta('');
    setComentarios(null);
    setComentariosErro(false);
    try {
      const lista = await api.get(`/api/cliente/chamados/${chamado.id}/comentarios`);
      setComentarios(lista);
    } catch {
      setComentariosErro(true);
      setComentarios([]);
    }
  }

  async function enviarResposta() {
    const mensagem = resposta.trim();
    if (!mensagem) { showToast('Escreva uma mensagem.', 'red'); return; }
    setEnviandoResposta(true);
    try {
      await api.post(`/api/cliente/chamados/${detalheChamado.id}/comentarios`, { mensagem });
      setResposta('');
      const lista = await api.get(`/api/cliente/chamados/${detalheChamado.id}/comentarios`);
      setComentarios(lista);
      showToast('Comentário enviado!', 'green');
    } catch (err) {
      showToast(err.message || 'Erro ao enviar comentário.', 'red');
    } finally {
      setEnviandoResposta(false);
    }
  }

  const podeComentar = comentarios ? comentarios.some((c) => c.autorTipo === 'SUPORTE') : false;

  return (
    <div>
      <h1 className="page-title">Suporte</h1>
      <p className="page-sub">Crie e acompanhe seus chamados de suporte.</p>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 20 }}>
        <button className="btn-novo-chamado" onClick={abrirModalNovo}><IconPlus width={15} height={15} /> Novo Chamado</button>
      </div>

      {chamados.length === 0 ? (
        <div className="empty-state">
          <div className="icon"><IconMessageLg /></div>
          <p>Nenhum chamado aberto. Se precisar de ajuda, clique em Novo Chamado.</p>
        </div>
      ) : (
        chamados.map((c) => {
          const [label, cls] = chamadoStatusMap[c.status] || ['Desconhecido', ''];
          const idDisplay = '#' + c.id.replace(/-/g, '').substring(0, 4).toUpperCase();
          const data = new Date(c.criadoEm).toLocaleDateString('pt-BR');
          return (
            <div className="chamado-row" key={c.id} onClick={() => abrirDetalhe(c)}>
              <div className="chamado-id">{idDisplay}</div>
              <div className="chamado-info">
                <div className="chamado-titulo">{c.titulo}</div>
                <div className="chamado-tipo">{c.tipoEvento}</div>
                <div className="chamado-data">Aberto em {data}</div>
              </div>
              <span className={`status-badge ${cls}`}>{label}</span>
            </div>
          );
        })
      )}

      {modalNovoOpen && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setModalNovoOpen(false)}>
          <div className="modal-box">
            <div className="modal-header">
              <span className="modal-title">Novo Chamado</span>
              <button className="modal-close" onClick={() => setModalNovoOpen(false)}><IconX /></button>
            </div>
            <div className="modal-field">
              <label>Categoria</label>
              <select value={tipoEvento} onChange={(e) => setTipoEvento(e.target.value)}>
                {tiposEvento.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div className="modal-field">
              <label>Título</label>
              <input type="text" placeholder="Resumo do problema..." value={titulo} onChange={(e) => setTitulo(e.target.value)} />
            </div>
            <div className="modal-field">
              <label>Descrição</label>
              <textarea placeholder="Descreva com detalhes o que aconteceu..." value={descricao} onChange={(e) => setDescricao(e.target.value)} />
            </div>
            <div className="modal-actions">
              <button className="btn-modal-cancel" onClick={() => setModalNovoOpen(false)}>Cancelar</button>
              <button className="btn-modal-confirm" onClick={confirmarChamado} disabled={enviandoChamado}>Abrir Chamado</button>
            </div>
          </div>
        </div>
      )}

      {detalheChamado && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setDetalheChamado(null)}>
          <div className="modal-box">
            <div className="modal-header">
              <span className="modal-title">{detalheChamado.titulo}</span>
              <button className="modal-close" onClick={() => setDetalheChamado(null)}><IconX /></button>
            </div>
            <p style={{ fontSize: 13, color: '#5a6072', marginBottom: 16 }}>{detalheChamado.descricao}</p>
            <div className="modal-field">
              <label>Comentários</label>
              <div>
                {comentarios === null && <div className="comment-empty">Carregando...</div>}
                {comentarios !== null && comentariosErro && <div className="comment-empty">Erro ao carregar comentários.</div>}
                {comentarios !== null && !comentariosErro && comentarios.length === 0 && <div className="comment-empty">Nenhum comentário ainda.</div>}
                {comentarios !== null && !comentariosErro && comentarios.map((c) => (
                  <div className="comment-item" key={c.id}>
                    <div className="comment-header">
                      <span className={`comment-author ${c.autorTipo}`}>{c.autorTipo === 'SUPORTE' ? 'Suporte' : c.autorNome}</span>
                      <span className="comment-time">{new Date(c.criadoEm).toLocaleString('pt-BR')}</span>
                    </div>
                    <div className="comment-msg">{c.mensagem}</div>
                  </div>
                ))}
              </div>
            </div>
            {podeComentar && (
              <div className="modal-field">
                <label>Responder</label>
                <textarea placeholder="Escreva sua resposta..." value={resposta} onChange={(e) => setResposta(e.target.value)} />
              </div>
            )}
            {!podeComentar && comentarios !== null && (
              <div className="reply-locked-hint">Aguarde o suporte responder para poder comentar.</div>
            )}
            <div className="modal-actions">
              <button className="btn-modal-cancel" onClick={() => setDetalheChamado(null)}>Fechar</button>
              {podeComentar && <button className="btn-modal-confirm" onClick={enviarResposta} disabled={enviandoResposta}>Enviar</button>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
