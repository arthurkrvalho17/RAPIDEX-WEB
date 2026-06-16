import { PRIORIDADE_LABELS, TIPO_EVENTO_LABELS } from './enums.js';

export default function TicketCard({ chamado, onOpen, onDragStart, onDragEnd, dragging, actionButton }) {
  const prio = PRIORIDADE_LABELS[chamado.prioridade] || { label: chamado.prioridade, css: '' };
  const tipo = TIPO_EVENTO_LABELS[chamado.tipoEvento] || { label: chamado.tipoEvento, css: '' };

  return (
    <div
      className={'ticket-card' + (dragging ? ' dragging' : '')}
      draggable="true"
      data-id={chamado.id}
      onDragStart={(e) => onDragStart(e, chamado)}
      onDragEnd={onDragEnd}
      onClick={() => onOpen(chamado.id)}
    >
      <div className="ticket-top">
        <span className="ticket-id">{chamado.idDisplay}</span>
        <span className={'ticket-priority ' + prio.css}>{prio.label}</span>
      </div>
      <div className="ticket-title">{chamado.titulo}</div>
      <div className="ticket-desc">{chamado.descricaoResumida}</div>
      <span className={'ticket-tag ' + tipo.css}>{tipo.label}</span>
      <div className="ticket-footer">
        <div className="ticket-user">
          <div className="user-avatar-sm">{chamado.iniciaisUsuario}</div>
          <span className="ticket-user-name">{chamado.nomeUsuario}</span>
        </div>
        <span className="ticket-time">{formatDataHora(chamado.criadoEm)}</span>
      </div>
      <div className="ticket-actions">
        <button className="tact-btn tact-view" onClick={(e) => e.stopPropagation()}>
          {actionButton ? 'Ver' : 'Ver detalhes'}
        </button>
        {actionButton && (
          <button
            className={'tact-btn ' + actionButton.className}
            onClick={(e) => { e.stopPropagation(); actionButton.onClick(chamado.id); }}
          >
            {actionButton.label}
          </button>
        )}
      </div>
    </div>
  );
}

function formatDataHora(iso) {
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm} ${hh}:${mi}`;
}
