import ReagendamentoBanner from './ReagendamentoBanner.jsx';
import { IconWarning, IconClipboardLg } from './icons.jsx';

const statusMap = {
  pending: ['Pendente', 's-pending'],
  accepted: ['Aceito', 's-accepted'],
  refused: ['Recusado', 's-refused'],
  completed: ['Concluído', 's-completed'],
  cancelled: ['Cancelado', 's-cancelled'],
};

export default function Inicio({ contratante, pedidos, enderecos, reagendamentos, onReagendamentoResolved, showToast }) {
  const ativos = pedidos.filter((p) => p.status === 'pending' || p.status === 'accepted').length;
  const recentes = pedidos.slice(0, 5);

  return (
    <div>
      <h1 className="page-title">Bem-vindo, <span>{contratante.nome}</span></h1>
      <p className="page-sub">Aqui está um resumo da sua conta.</p>
      <div className="metrics-grid">
        <div className="metric-card blue">
          <div className="metric-label">Total de Pedidos</div>
          <div className="metric-value">{pedidos.length}</div>
          <div className="metric-sub">Desde o início</div>
        </div>
        <div className="metric-card green">
          <div className="metric-label">Pedidos Ativos</div>
          <div className="metric-value">{ativos}</div>
          <div className="metric-sub">Pendentes ou aceitos</div>
        </div>
        <div className="metric-card dark">
          <div className="metric-label">Endereços</div>
          <div className="metric-value">{enderecos.length}</div>
          <div className="metric-sub">Cadastrados</div>
        </div>
      </div>

      {reagendamentos.length > 0 && (
        <>
          <div className="section-title" style={{ marginBottom: 12 }}><IconWarning /> Reagendamentos Pendentes</div>
          {reagendamentos.map((r) => (
            <ReagendamentoBanner key={r.agendamentoId} r={r} onResolved={onReagendamentoResolved} showToast={showToast} />
          ))}
        </>
      )}

      <div className="section-title">Últimos Pedidos</div>
      {recentes.length === 0 ? (
        <div className="empty-state">
          <div className="icon"><IconClipboardLg /></div>
          <p>Você ainda não fez nenhum pedido. Que tal buscar um prestador?</p>
        </div>
      ) : (
        recentes.map((p) => {
          const [label, cls] = statusMap[p.status] || ['Desconhecido', 's-pending'];
          return (
            <div className="pedido-row" key={p.id}>
              <div className="pedido-row-info">
                <div className="pedido-row-prestador">{p.prestadorNome}</div>
                <div className="pedido-row-servico">{p.servicoNome}</div>
                <div className="pedido-row-data">{p.dataSugerida || 'Data a definir'} · Criado em {p.criadoEm}</div>
              </div>
              <span className={`status-badge ${cls}`}>{label}</span>
            </div>
          );
        })
      )}
    </div>
  );
}
