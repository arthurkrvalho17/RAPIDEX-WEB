import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import TicketCard from './TicketCard.jsx';
import DetailPanel from './DetailPanel.jsx';
import { COLUMNS } from './enums.js';
import './SuporteKanban.css';

const ACTION_BY_STATUS = {
  ABERTO: { label: 'Assumir', className: 'tact-assign', target: 'EM_ATENDIMENTO' },
  EM_ATENDIMENTO: { label: 'Resolver', className: 'tact-resolve', target: 'RESOLVIDO' },
  AGUARDANDO_USUARIO: { label: 'Concluir', className: 'tact-resolve', target: 'RESOLVIDO' },
};

export default function SuporteKanban() {
  const [data, setData] = useState(null);
  const [erro, setErro] = useState(false);
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState(null);
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverStatus, setDragOverStatus] = useState(null);

  useEffect(() => {
    api.get('/suporte/painel-data').then(setData).catch(() => setErro(true));
  }, []);

  async function atualizarStatus(id, status) {
    try {
      await api.patch(`/suporte/chamados/${id}/status`, { status });
    } catch (err) {
      console.error('Erro ao atualizar status:', err);
    }
  }

  async function moverChamado(id, novoStatus) {
    await atualizarStatus(id, novoStatus);
    window.location.reload();
  }

  function handleDragStart(e, chamado) {
    setDraggedId(chamado.id);
    e.dataTransfer.effectAllowed = 'move';
  }

  function handleDragEnd() {
    setDraggedId(null);
  }

  function handleDrop(e, novoStatus) {
    e.preventDefault();
    setDragOverStatus(null);
    if (!draggedId) return;
    const id = draggedId;
    setDraggedId(null);

    setData((prev) => {
      if (!prev) return prev;
      let moved = null;
      const next = { ...prev };
      for (const col of COLUMNS) {
        const found = prev[col.dataKey].find((c) => c.id === id);
        if (found) moved = found;
        next[col.dataKey] = prev[col.dataKey].filter((c) => c.id !== id);
      }
      if (moved) {
        const targetCol = COLUMNS.find((c) => c.status === novoStatus);
        next[targetCol.dataKey] = [{ ...moved, status: novoStatus }, ...next[targetCol.dataKey]];
      }
      return next;
    });
    atualizarStatus(id, novoStatus);
  }

  function matchesSearch(c) {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const haystack = [c.idDisplay, c.titulo, c.descricaoResumida, c.nomeUsuario, c.tipoEvento, c.prioridade]
      .join(' ').toLowerCase();
    return haystack.includes(q);
  }

  if (erro) {
    return <div className="suporte-kanban-page"><div className="page-loading">Erro ao carregar painel.</div></div>;
  }
  if (!data) {
    return <div className="suporte-kanban-page"><div className="page-loading">Carregando...</div></div>;
  }

  return (
    <div className="suporte-kanban-page">
      <header>
        <div className="logo">
          <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="2" y="10" width="12" height="12" rx="6" fill="#3B82F6" />
            <rect x="18" y="10" width="12" height="12" rx="6" fill="#10B981" />
          </svg>
          Rapidex
        </div>
        <div className="header-right">
          Olá, <strong>{data.nomeAgente}</strong>
          <a href="/suporte/logout" className="btn-sair">Sair</a>
        </div>
      </header>

      <div className="layout">
        <aside>
          <div className="profile">
            <div className="avatar">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" /></svg>
              <span className="status-dot" />
            </div>
            <div className="profile-name">{data.nomeAgente}</div>
            <div className="profile-email">{data.emailAgente}</div>
          </div>
          <nav>
            <a className="nav-item active" href="/suporte/painel">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
              Suporte
              <span className="badge">{data.stats.aguardando}</span>
            </a>
          </nav>
        </aside>

        <main>
          <div className="page-header">
            <div>
              <div className="page-title">Atendimento de Suporte</div>
              <div className="page-subtitle">Gerencie e resolva os chamados dos usuários</div>
            </div>
            <div className="header-actions">
              <button className="btn btn-outline" onClick={() => window.location.reload()}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-.12-8.57" /></svg>
                Atualizar
              </button>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon blue">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
              </div>
              <div><div className="stat-value">{data.stats.total}</div><div className="stat-label">Total de Chamados</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon orange">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
              </div>
              <div><div className="stat-value">{data.stats.aguardando}</div><div className="stat-label">Aguardando</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12" /></svg>
              </div>
              <div><div className="stat-value">{data.stats.resolvidosHoje}</div><div className="stat-label">Resolvidos hoje</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon red">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
              </div>
              <div><div className="stat-value">{data.stats.altaPrioridade}</div><div className="stat-label">Prioridade Alta+</div></div>
            </div>
          </div>

          <div className="filters-bar">
            <span className="filter-label">Filtrar:</span>
            <div className="filter-input-wrap">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
              <input
                className="filter-input"
                type="text"
                placeholder="Buscar chamado, usuário..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="kanban-board">
            {COLUMNS.map((col) => (
              <div
                key={col.status}
                className={'kanban-col ' + col.colClass + (dragOverStatus === col.status ? ' drag-over' : '')}
                onDragOver={(e) => { e.preventDefault(); setDragOverStatus(col.status); }}
                onDragLeave={() => setDragOverStatus((s) => (s === col.status ? null : s))}
                onDrop={(e) => handleDrop(e, col.status)}
              >
                <div className="col-header">
                  <div className="col-title-row">
                    <span className="col-dot" />
                    <span className="col-title">{col.title}</span>
                    <span className="col-count">{data[col.dataKey].length}</span>
                  </div>
                </div>
                {data[col.dataKey].filter(matchesSearch).map((c) => (
                  <TicketCard
                    key={c.id}
                    chamado={c}
                    onOpen={setOpenId}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                    dragging={draggedId === c.id}
                    actionButton={ACTION_BY_STATUS[col.status] ? {
                      label: ACTION_BY_STATUS[col.status].label,
                      className: ACTION_BY_STATUS[col.status].className,
                      onClick: (id) => moverChamado(id, ACTION_BY_STATUS[col.status].target),
                    } : null}
                  />
                ))}
              </div>
            ))}
          </div>
        </main>
      </div>

      {openId && (
        <DetailPanel
          chamadoId={openId}
          onClose={() => setOpenId(null)}
          onResolvido={() => window.location.reload()}
        />
      )}
    </div>
  );
}
