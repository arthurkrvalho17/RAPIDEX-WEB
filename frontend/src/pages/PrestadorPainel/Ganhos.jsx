import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import { IconWithdraw, IconEdit, IconKey, IconMoney, IconClose, TIPO_CHAVE_LABELS, formatBRL } from './icons.jsx';

export default function Ganhos({
  ganhosEsteMes,
  ganhosTotais,
  servicosConcluidos,
  historicosPagamento,
  saldoDisponivel,
  onAfterResgate,
  showToast,
}) {
  const [contaResgate, setContaResgate] = useState(null);
  const [contaLoaded, setContaLoaded] = useState(false);
  const [historicoResgates, setHistoricoResgates] = useState(null);

  const [contaModalOpen, setContaModalOpen] = useState(false);
  const [tipoChave, setTipoChave] = useState('CPF');
  const [chavePix, setChavePix] = useState('');
  const [nomeTitular, setNomeTitular] = useState('');

  const [resgateModalOpen, setResgateModalOpen] = useState(false);
  const [resgateValor, setResgateValor] = useState('');

  useEffect(() => {
    carregarContaResgate();
    carregarHistoricoResgates();
  }, []);

  async function carregarContaResgate() {
    try {
      const conta = await api.get('/api/prestador/conta-resgate');
      setContaResgate(conta);
    } catch {
      setContaResgate(null);
    } finally {
      setContaLoaded(true);
    }
  }

  async function carregarHistoricoResgates() {
    try {
      const resgates = await api.get('/api/prestador/resgates');
      setHistoricoResgates(resgates);
    } catch {
      setHistoricoResgates([]);
    }
  }

  function abrirContaModal() {
    setTipoChave(contaResgate ? contaResgate.tipoChave : 'CPF');
    setChavePix(contaResgate ? contaResgate.chavePix : '');
    setNomeTitular(contaResgate ? contaResgate.nomeTitular : '');
    setContaModalOpen(true);
  }

  async function salvarConta() {
    if (!chavePix.trim() || !nomeTitular.trim()) {
      showToast('Preencha todos os campos.', 'red');
      return;
    }
    try {
      const conta = await api.put('/api/prestador/conta-resgate', {
        tipoChave,
        chavePix: chavePix.trim(),
        nomeTitular: nomeTitular.trim(),
      });
      setContaResgate(conta);
      setContaModalOpen(false);
      showToast('Conta para resgate salva!', 'green');
    } catch (err) {
      showToast(err.message || 'Erro ao salvar conta.', 'red');
    }
  }

  async function removerConta() {
    try {
      await api.del('/api/prestador/conta-resgate');
      setContaResgate(null);
      setContaModalOpen(false);
      showToast('Conta removida.', 'green');
    } catch {
      showToast('Erro ao remover conta.', 'red');
    }
  }

  function abrirResgateModal() {
    if (!contaResgate) {
      showToast('Cadastre uma conta para resgate antes de solicitar.', 'red');
      return;
    }
    setResgateValor('');
    setResgateModalOpen(true);
  }

  async function confirmarResgate() {
    const valor = parseFloat(resgateValor);
    if (!valor || valor <= 0) {
      showToast('Informe um valor válido.', 'red');
      return;
    }
    try {
      await api.post('/api/prestador/resgates', { valor });
      setResgateModalOpen(false);
      showToast('Resgate realizado com sucesso!', 'green');
      carregarHistoricoResgates();
      onAfterResgate();
    } catch (err) {
      showToast(err.message || 'Erro ao solicitar resgate.', 'red');
    }
  }

  return (
    <div className="screen active" id="screen-ganhos">
      <h1 className="page-title">Ganhos</h1>
      <div className="ganhos-metrics">
        <div className="ganho-card">
          <div className="ganho-label">Este mês</div>
          <div className="ganho-value">{ganhosEsteMes}</div>
          <div className="ganho-sub">Pagamentos recebidos</div>
        </div>
        <div className="ganho-card">
          <div className="ganho-label">Total acumulado</div>
          <div className="ganho-value">{ganhosTotais}</div>
          <div className="ganho-sub">Desde o início</div>
        </div>
        <div className="ganho-card">
          <div className="ganho-label">Serviços concluídos</div>
          <div className="ganho-value">{servicosConcluidos}</div>
          <div className="ganho-sub">Pagamentos confirmados</div>
        </div>
      </div>

      <div className="saldo-resgate-box">
        <div>
          <div className="saldo-resgate-value">{saldoDisponivel}</div>
          <div className="saldo-resgate-sub">Saldo disponível para resgate via PIX</div>
        </div>
        <button className="btn-resgatar" onClick={abrirResgateModal}>
          <IconWithdraw /> Resgatar Saldo
        </button>
      </div>

      <div className="section-header-row">
        <div className="section-title" style={{ marginBottom: 0 }}>Conta para Resgate</div>
        <button className="btn-reagendar" onClick={abrirContaModal}>
          <IconEdit /> Editar
        </button>
      </div>
      <div className="conta-resgate-box">
        {!contaLoaded ? (
          'Carregando...'
        ) : !contaResgate ? (
          <div style={{ padding: '14px 0', color: '#8a92a6', fontSize: 13 }}>
            Nenhuma conta cadastrada. Clique em "Editar" para adicionar uma chave PIX.
          </div>
        ) : (
          <div className="historico-item" style={{ borderBottom: 'none' }}>
            <div className="hist-icon"><IconKey /></div>
            <div className="hist-info">
              <div className="hist-name">
                {(TIPO_CHAVE_LABELS[contaResgate.tipoChave] || contaResgate.tipoChave) + ' · ' + contaResgate.chavePix}
              </div>
              <div className="hist-date">Titular: {contaResgate.nomeTitular}</div>
            </div>
          </div>
        )}
      </div>

      <div className="section-title">Histórico de Resgates</div>
      <div className="historico-list">
        {historicoResgates === null ? (
          <div style={{ textAlign: 'center', padding: 32, color: '#8a92a6', fontSize: 14 }}>Carregando...</div>
        ) : historicoResgates.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 32, color: '#8a92a6', fontSize: 14 }}>Nenhum resgate realizado ainda.</div>
        ) : (
          historicoResgates.map((r) => (
            <div className="historico-item" key={r.id}>
              <div className="hist-icon"><IconWithdraw /></div>
              <div className="hist-info">
                <div className="hist-name">{(TIPO_CHAVE_LABELS[r.tipoChave] || r.tipoChave) + ' · ' + r.chavePix}</div>
                <div className="hist-date">{new Date(r.criadoEm).toLocaleString('pt-BR')}</div>
              </div>
              <div className="hist-value" style={{ color: '#e24b4a' }}>- {formatBRL(r.valor)}</div>
            </div>
          ))
        )}
      </div>

      <div className="section-title">Histórico de Pagamentos</div>
      <div className="historico-list">
        {historicosPagamento.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 32, color: '#8a92a6', fontSize: 14 }}>Nenhum pagamento registrado ainda.</div>
        ) : (
          historicosPagamento.map((h, i) => (
            <div className="historico-item" key={i}>
              <div className="hist-icon"><IconMoney /></div>
              <div className="hist-info">
                <div className="hist-name">{h.client + ' · ' + h.service}</div>
                <div className="hist-date">{h.data}</div>
              </div>
              <div className="hist-value">{h.valor}</div>
            </div>
          ))
        )}
      </div>

      {/* MODAL: CONTA PARA RESGATE */}
      <div className={'modal-overlay' + (contaModalOpen ? ' open' : '')} onClick={(e) => { if (e.target === e.currentTarget) setContaModalOpen(false); }}>
        <div className="modal-box">
          <div className="modal-header">
            <span className="modal-title">Conta para Resgate</span>
            <button className="modal-close" onClick={() => setContaModalOpen(false)}><IconClose /></button>
          </div>
          <div className="modal-field">
            <label>Tipo de chave PIX</label>
            <select value={tipoChave} onChange={(e) => setTipoChave(e.target.value)}>
              <option value="CPF">CPF</option>
              <option value="CNPJ">CNPJ</option>
              <option value="EMAIL">E-mail</option>
              <option value="TELEFONE">Telefone</option>
              <option value="ALEATORIA">Chave aleatória</option>
            </select>
          </div>
          <div className="modal-field">
            <label>Chave PIX</label>
            <input type="text" placeholder="Digite a chave PIX" value={chavePix} onChange={(e) => setChavePix(e.target.value)} />
          </div>
          <div className="modal-field">
            <label>Nome do titular</label>
            <input type="text" placeholder="Nome completo do titular" value={nomeTitular} onChange={(e) => setNomeTitular(e.target.value)} />
          </div>
          <div className="modal-actions">
            <button className="btn-modal-cancel" onClick={() => setContaModalOpen(false)}>Cancelar</button>
            <button className="btn-modal-confirm green" onClick={salvarConta}>Salvar</button>
          </div>
          {contaResgate && (
            <button className="btn-remover-conta" onClick={removerConta}>Remover conta cadastrada</button>
          )}
        </div>
      </div>

      {/* MODAL: RESGATAR SALDO */}
      <div className={'modal-overlay' + (resgateModalOpen ? ' open' : '')} onClick={(e) => { if (e.target === e.currentTarget) setResgateModalOpen(false); }}>
        <div className="modal-box">
          <div className="modal-header">
            <span className="modal-title">Resgatar Saldo</span>
            <button className="modal-close" onClick={() => setResgateModalOpen(false)}><IconClose /></button>
          </div>
          <p style={{ fontSize: 13, color: '#5a6072', marginBottom: 16 }}>
            Saldo disponível: <strong>{saldoDisponivel}</strong>
          </p>
          <div className="modal-field">
            <label>Valor a resgatar (R$)</label>
            <input type="number" step="0.01" min="0.01" placeholder="0,00" value={resgateValor} onChange={(e) => setResgateValor(e.target.value)} />
          </div>
          <div className="modal-actions">
            <button className="btn-modal-cancel" onClick={() => setResgateModalOpen(false)}>Cancelar</button>
            <button className="btn-modal-confirm green" onClick={confirmarResgate}>Resgatar</button>
          </div>
        </div>
      </div>
    </div>
  );
}
