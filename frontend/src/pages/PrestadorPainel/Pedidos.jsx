import { AvatarSVG, IconClipboard } from './icons.jsx';

export default function Pedidos({ pedidosPendentes, pedidosResolvidos, onAceitar, onRecusar }) {
  const empty = pedidosPendentes.length === 0 && pedidosResolvidos.length === 0;

  return (
    <div className="screen active" id="screen-pedidos">
      <h1 className="page-title">Pedidos Recebidos</h1>
      <div id="pedidosList">
        {empty && (
          <div className="empty-screen">
            <div className="icon"><IconClipboard /></div>
            <p>Nenhum pedido recebido ainda.</p>
          </div>
        )}

        {pedidosPendentes.map((p) => (
          <div className="pedido-card" key={p.id} id={'pcard-' + p.id}>
            <div className="pedido-card-top">
              <div className="pedido-avatar"><AvatarSVG size={26} /></div>
              <div className="pedido-info">
                <div className="pedido-client-name">{p.client}</div>
                <div className="pedido-service">{p.service}</div>
                <div className="pedido-date">Data Sugerida: {p.date || 'A definir'}</div>
              </div>
              <span className="pedido-status-badge status-pending">Pendente</span>
            </div>
            <div className="pedido-actions">
              <button className="btn-aceitar" onClick={() => onAceitar(p.id)}>Aceitar</button>
              <button className="btn-recusar" onClick={() => onRecusar(p.id)}>Recusar</button>
            </div>
          </div>
        ))}

        {pedidosResolvidos.map((p) => {
          const accepted = p.status === 'accepted';
          return (
            <div className="pedido-card" key={p.id}>
              <div className="pedido-card-top">
                <div className="pedido-avatar"><AvatarSVG size={26} /></div>
                <div className="pedido-info">
                  <div className="pedido-client-name">{p.client}</div>
                  <div className="pedido-service">{p.service}</div>
                  <div className="pedido-date">Data Sugerida: {p.date || 'A definir'}</div>
                </div>
                <span className={'pedido-status-badge ' + (accepted ? 'status-accepted' : 'status-refused')}>
                  {accepted ? 'Aceito' : 'Recusado'}
                </span>
              </div>
              <button className={'btn-status-result ' + (accepted ? 'btn-status-aceito' : 'btn-status-recusado')}>
                {accepted ? 'Pedido Aceito' : 'Pedido Recusado'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
