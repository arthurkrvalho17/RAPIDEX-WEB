import { useState } from 'react';
import { api } from '../../api/client.js';
import PersonAvatar from '../../components/PersonAvatar.jsx';
import { IconSearchLg, IconWarningLg, IconX, Stars } from './icons.jsx';

export default function Buscar({ areasAtuacao, onPedidoCriado, showToast }) {
  const [area, setArea] = useState('');
  const [cidade, setCidade] = useState('');
  const [prestadores, setPrestadores] = useState(null); // null = "click buscar"; [] = "no results"
  const [buscando, setBuscando] = useState(false);
  const [erro, setErro] = useState(false);

  const [modalPrestador, setModalPrestador] = useState(null);
  const [servicoId, setServicoId] = useState('');
  const [data, setData] = useState('');
  const [hora, setHora] = useState('');
  const [descricao, setDescricao] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function buscar() {
    setBuscando(true);
    setErro(false);
    try {
      const params = new URLSearchParams();
      if (area) params.set('area', area);
      if (cidade) params.set('cidade', cidade);
      const lista = await api.get('/api/cliente/prestadores?' + params);
      setPrestadores(lista);
    } catch {
      setErro(true);
      setPrestadores(null);
    } finally {
      setBuscando(false);
    }
  }

  function abrirModalPedido(p) {
    setModalPrestador(p);
    setServicoId('');
    setData('');
    setHora('');
    setDescricao('');
  }

  async function confirmarPedido() {
    setEnviando(true);
    try {
      await api.post('/api/cliente/pedidos', {
        prestadorId: modalPrestador.id,
        servicoId: servicoId || null,
        dataSugerida: data || null,
        horaSugerida: hora || null,
        descricao: descricao || null,
      });
      setModalPrestador(null);
      showToast('Pedido enviado com sucesso!', 'green');
      onPedidoCriado();
    } catch {
      showToast('Erro ao enviar pedido.', 'red');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div>
      <h1 className="page-title">Buscar Prestadores</h1>
      <p className="page-sub">Encontre profissionais e solicite um serviço.</p>
      <div className="search-bar">
        <select value={area} onChange={(e) => setArea(e.target.value)}>
          <option value="">Todas as áreas</option>
          {areasAtuacao.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        <input type="text" placeholder="Filtrar por cidade..." value={cidade} onChange={(e) => setCidade(e.target.value)} />
        <button className="btn-buscar" onClick={buscar}>Buscar</button>
      </div>

      <div className="prestadores-grid">
        {buscando && (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 40, color: '#8a92a6', fontSize: 14 }}>Buscando...</div>
        )}
        {!buscando && erro && (
          <div className="empty-state" style={{ gridColumn: '1/-1' }}>
            <div className="icon"><IconWarningLg /></div>
            <p>Erro ao buscar prestadores. Tente novamente.</p>
          </div>
        )}
        {!buscando && !erro && prestadores === null && (
          <div className="empty-state" style={{ gridColumn: '1/-1' }}>
            <div className="icon"><IconSearchLg /></div>
            <p>Clique em Buscar para encontrar prestadores disponíveis.</p>
          </div>
        )}
        {!buscando && !erro && prestadores && prestadores.length === 0 && (
          <div className="empty-state" style={{ gridColumn: '1/-1' }}>
            <div className="icon"><IconSearchLg /></div>
            <p>Nenhum prestador encontrado. Tente outros filtros.</p>
          </div>
        )}
        {!buscando && !erro && prestadores && prestadores.map((p) => (
          <div className="prestador-card" key={p.id}>
            <div className="pcard-header">
              <div className="pcard-avatar">{p.fotoUrl ? <img src={p.fotoUrl} alt="foto" /> : <PersonAvatar size={26} color="#b5d4f4" />}</div>
              <div>
                <div className="pcard-nome">{p.nome}</div>
                <div className="pcard-local">{p.cidade} / {p.uf}</div>
                <div className="pcard-rating"><Stars media={p.avaliacaoMedia} /> <span style={{ color: '#8a92a6', fontWeight: 400, fontSize: 12 }}>({p.totalAvaliacoes})</span></div>
              </div>
            </div>
            <div className="pcard-areas">{p.areas.map((a) => <span className="area-tag" key={a}>{a}</span>)}</div>
            <div className="pcard-servicos">
              {p.servicos.length > 0 ? p.servicos.slice(0, 3).map((s) => {
                const preco = s.precoBase ? 'R$ ' + parseFloat(s.precoBase).toFixed(2).replace('.', ',') + (s.unidadePreco ? ' / ' + s.unidadePreco : '') : 'A combinar';
                return (
                  <div className="servico-item" key={s.id}>
                    <span>{s.nome}</span><span className="servico-preco">{preco}</span>
                  </div>
                );
              }) : <div style={{ fontSize: 13, color: '#8a92a6', padding: '4px 0' }}>Nenhum serviço cadastrado</div>}
            </div>
            <button className="btn-pedido" onClick={() => abrirModalPedido(p)}>Fazer Pedido</button>
          </div>
        ))}
      </div>

      {modalPrestador && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setModalPrestador(null)}>
          <div className="modal-box">
            <div className="modal-header">
              <span className="modal-title">Fazer Pedido</span>
              <button className="modal-close" onClick={() => setModalPrestador(null)}><IconX /></button>
            </div>
            <div className="modal-field">
              <label>Prestador</label>
              <input type="text" value={modalPrestador.nome} disabled />
            </div>
            <div className="modal-field">
              <label>Serviço (opcional)</label>
              <select value={servicoId} onChange={(e) => setServicoId(e.target.value)}>
                <option value="">Selecionar serviço...</option>
                {(modalPrestador.servicos || []).map((s) => (
                  <option key={s.id} value={s.id}>{s.nome}{s.precoBase ? ' — R$ ' + parseFloat(s.precoBase).toFixed(2).replace('.', ',') : ''}</option>
                ))}
              </select>
            </div>
            <div className="modal-grid">
              <div className="modal-field">
                <label>Data Sugerida</label>
                <input type="date" value={data} onChange={(e) => setData(e.target.value)} />
              </div>
              <div className="modal-field">
                <label>Hora Sugerida</label>
                <input type="time" value={hora} onChange={(e) => setHora(e.target.value)} />
              </div>
            </div>
            <div className="modal-field">
              <label>Descrição</label>
              <textarea placeholder="Descreva o que você precisa..." value={descricao} onChange={(e) => setDescricao(e.target.value)} />
            </div>
            <div className="modal-actions">
              <button className="btn-modal-cancel" onClick={() => setModalPrestador(null)}>Cancelar</button>
              <button className="btn-modal-confirm" onClick={confirmarPedido} disabled={enviando}>Enviar Pedido</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
