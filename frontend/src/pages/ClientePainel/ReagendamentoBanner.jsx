import { IconCalendarSm, IconArrowRight } from './icons.jsx';
import { api } from '../../api/client.js';

export default function ReagendamentoBanner({ r, onResolved, showToast }) {
  async function aprovar() {
    try {
      await api.patch(`/agendamentos/${r.agendamentoId}/aprovar-reagendamento`);
      onResolved(r.agendamentoId);
      showToast('Reagendamento aprovado!', 'green');
    } catch {
      showToast('Erro ao aprovar reagendamento.', 'red');
    }
  }

  async function rejeitar() {
    try {
      await api.patch(`/agendamentos/${r.agendamentoId}/rejeitar-reagendamento`);
      onResolved(r.agendamentoId);
      showToast('Reagendamento recusado. A data original foi mantida.', '');
    } catch {
      showToast('Erro ao recusar reagendamento.', 'red');
    }
  }

  return (
    <div className="reagendamento-banner">
      <div className="reag-icon"><IconCalendarSm /></div>
      <div className="reag-body">
        <div className="reag-title">Solicitação de Reagendamento — {r.prestadorNome}</div>
        <div className="reag-detail">
          <strong>{r.servicoNome}</strong><br />
          De: <strong>{r.dataAtual} às {r.horaAtual}</strong> <IconArrowRight />{' '}
          Para: <strong>{r.dataReagendada} às {r.horaReagendada}</strong>
        </div>
        <div className="reag-actions">
          <button className="btn-aprovar" onClick={aprovar}>Aprovar</button>
          <button className="btn-rejeitar" onClick={rejeitar}>Recusar</button>
        </div>
      </div>
    </div>
  );
}
