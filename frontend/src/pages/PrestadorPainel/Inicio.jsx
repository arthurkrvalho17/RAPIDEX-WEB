import { AvatarSVG, IconCheck, IconCalendar, IconStarFilled } from './icons.jsx';

export default function Inicio({
  pedidosPendentes,
  agendamentos,
  prestador,
  compromissosPorData,
  confirmedComps,
  onConfirmarComp,
  onAbrirReagendar,
  onAceitar,
  onRecusar,
}) {
  const entries = Object.entries(compromissosPorData || {});

  return (
    <div className="screen active" id="screen-inicio">
      <h1 className="page-title">Visão Geral</h1>

      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-label">Pedidos Pendentes</div>
          <div className="metric-value">{pedidosPendentes.length}</div>
          <div className="metric-sub">Aguardando resposta</div>
        </div>
        <div className="metric-card green">
          <div className="metric-label">Agendamentos</div>
          <div className="metric-value">{agendamentos.length}</div>
          <div className="metric-sub">Total na agenda</div>
        </div>
        <div className="metric-card dark">
          <div className="metric-label">Avaliação Média</div>
          <div className="metric-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span>{prestador.avaliacaoMedia != null ? Number(prestador.avaliacaoMedia).toFixed(1) : 'N/A'}</span>
            {prestador.avaliacaoMedia != null && <IconStarFilled size={16} />}
          </div>
          <div className="metric-sub">{(prestador.totalAvaliacoes ?? 0) + ' avaliações'}</div>
        </div>
      </div>

      <div className="section-title">Próximos Compromissos</div>

      {entries.length === 0 && (
        <div style={{ color: '#8a92a6', fontSize: 13, padding: '12px 0', marginBottom: 24 }}>
          Nenhum compromisso próximo.
        </div>
      )}

      {entries.map(([data, comps]) => (
        <div className="compromisso-group" key={data}>
          <div className="compromisso-date">{data}</div>
          {comps.map((comp) => (
            <div className="compromisso-row" key={comp.id}>
              <span className="comp-time">{comp.horaInicio}</span>
              <div className="comp-avatar">
                <AvatarSVG size={20} />
              </div>
              <div className="comp-info">
                <div className="comp-name">{comp.client}</div>
                <div className="comp-service">{comp.service}</div>
              </div>
              <div className="comp-actions">
                <button
                  className={'btn-confirmar' + (confirmedComps.has(comp.id) ? ' confirmed' : '')}
                  onClick={() => onConfirmarComp(comp.id)}
                  disabled={confirmedComps.has(comp.id)}
                >
                  <IconCheck /> {confirmedComps.has(comp.id) ? 'Confirmado' : 'Confirmar'}
                </button>
                <button className="btn-reagendar" onClick={() => onAbrirReagendar(comp.id)}>
                  <IconCalendar /> Reagendar
                </button>
              </div>
            </div>
          ))}
        </div>
      ))}

      <div className="section-title">Pedidos Recebidos</div>
      <div id="pedidosMiniList">
        {pedidosPendentes.length === 0 ? (
          <div style={{ color: '#8a92a6', fontSize: 13, padding: '12px 0' }}>Nenhum pedido pendente.</div>
        ) : (
          pedidosPendentes.map((p) => (
            <div className="pedido-mini-row" key={p.id}>
              <div className="comp-avatar">
                <AvatarSVG size={26} />
              </div>
              <div className="pedido-mini-info">
                <div className="pedido-mini-name">{p.client}</div>
                <div className="pedido-mini-service">{p.service}</div>
                <div className="pedido-mini-date">Data Sugerida: {p.date || 'A definir'}</div>
              </div>
              <div className="pedido-mini-actions">
                <button className="btn-aceitar-sm" onClick={() => onAceitar(p.id)}>Aceitar</button>
                <button className="btn-recusar-sm" onClick={() => onRecusar(p.id)}>Recusar</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
