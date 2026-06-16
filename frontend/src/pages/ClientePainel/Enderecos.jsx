import { useRef, useState } from 'react';
import { api } from '../../api/client.js';
import { IconPin, IconX, IconPlus, IconPinLg } from './icons.jsx';

const UFS = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];

function maskCep(v) {
  const d = v.replace(/\D/g, '').slice(0, 8);
  return d.length > 5 ? d.slice(0, 5) + '-' + d.slice(5) : d;
}

export default function Enderecos({ enderecos, setEnderecos, showToast }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [logradouro, setLogradouro] = useState('');
  const [numero, setNumero] = useState('');
  const [complemento, setComplemento] = useState('');
  const [bairro, setBairro] = useState('');
  const [cidade, setCidade] = useState('');
  const [uf, setUf] = useState('');
  const [cep, setCep] = useState('');
  const [principal, setPrincipal] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const cepTimer = useRef(null);

  function abrirModal() {
    setLogradouro(''); setNumero(''); setComplemento(''); setBairro(''); setCidade(''); setUf(''); setCep(''); setPrincipal(false);
    setModalOpen(true);
  }

  function onCepChange(value) {
    const masked = maskCep(value);
    setCep(masked);
    clearTimeout(cepTimer.current);
    const digits = masked.replace(/\D/g, '');
    if (digits.length < 8) return;
    cepTimer.current = setTimeout(async () => {
      try {
        const d = await api.get('/api/cep/' + digits);
        if (d.logradouro) setLogradouro(d.logradouro);
        if (d.bairro) setBairro(d.bairro);
        if (d.cidade) setCidade(d.cidade);
        if (d.uf) setUf(d.uf);
      } catch {
        showToast('CEP não encontrado.', 'red');
      }
    }, 400);
  }

  async function confirmarEndereco() {
    if (!logradouro || !numero || !cidade || !uf || !cep) {
      showToast('Preencha os campos obrigatórios (*).', 'red');
      return;
    }
    setSalvando(true);
    try {
      const novo = await api.post('/api/cliente/enderecos', {
        logradouro: logradouro.trim(), numero: numero.trim(), complemento: complemento.trim() || null,
        bairro: bairro.trim() || null, cidade: cidade.trim(), uf, cep: cep.trim(), principal,
      });
      setModalOpen(false);
      setEnderecos((prev) => {
        const base = novo.principal ? prev.map((e) => ({ ...e, principal: false })) : prev;
        return [novo, ...base];
      });
      showToast('Endereço adicionado!', 'green');
    } catch {
      showToast('Erro ao salvar endereço.', 'red');
    } finally {
      setSalvando(false);
    }
  }

  async function removerEndereco(id) {
    if (!confirm('Remover este endereço?')) return;
    try {
      await api.del('/api/cliente/enderecos/' + id);
      setEnderecos((prev) => prev.filter((e) => e.id !== id));
      showToast('Endereço removido.', '');
    } catch {
      showToast('Erro ao remover.', 'red');
    }
  }

  async function setPrincipalEndereco(id) {
    try {
      await api.patch('/api/cliente/enderecos/' + id + '/principal');
      setEnderecos((prev) => prev.map((e) => ({ ...e, principal: e.id === id })));
      showToast('Endereço principal atualizado!', 'green');
    } catch {
      showToast('Erro.', 'red');
    }
  }

  return (
    <div>
      <h1 className="page-title">Endereços</h1>
      <p className="page-sub">Gerencie seus endereços cadastrados.</p>

      {enderecos.length === 0 ? (
        <div className="empty-state" style={{ marginBottom: 16 }}>
          <div className="icon"><IconPinLg /></div>
          <p>Nenhum endereço cadastrado ainda.</p>
        </div>
      ) : (
        enderecos.map((e) => (
          <div className="endereco-card" key={e.id}>
            <div className="endereco-icon"><IconPin stroke="#3b87dd" /></div>
            <div className="endereco-info">
              <div className="endereco-linha1">
                {e.logradouro}, {e.numero}{e.complemento ? ', ' + e.complemento : ''}
                {e.principal && <span className="badge-principal">Principal</span>}
              </div>
              <div className="endereco-linha2">{e.bairro ? e.bairro + ' · ' : ''}{e.cidade} / {e.uf} · CEP {e.cep}</div>
            </div>
            <div className="endereco-actions">
              {!e.principal && <button className="btn-set-principal" onClick={() => setPrincipalEndereco(e.id)}>Definir como principal</button>}
              <button className="btn-del" onClick={() => removerEndereco(e.id)} title="Remover"><IconX /></button>
            </div>
          </div>
        ))
      )}

      <button className="btn-add" onClick={abrirModal}><IconPlus /> Adicionar Endereço</button>

      {modalOpen && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setModalOpen(false)}>
          <div className="modal-box">
            <div className="modal-header">
              <span className="modal-title">Adicionar Endereço</span>
              <button className="modal-close" onClick={() => setModalOpen(false)}><IconX /></button>
            </div>
            <div className="modal-field">
              <label>Logradouro *</label>
              <input type="text" placeholder="Rua, Av., Travessa..." value={logradouro} onChange={(e) => setLogradouro(e.target.value)} />
            </div>
            <div className="modal-grid">
              <div className="modal-field">
                <label>Número *</label>
                <input type="text" placeholder="123" value={numero} onChange={(e) => setNumero(e.target.value)} />
              </div>
              <div className="modal-field">
                <label>Complemento</label>
                <input type="text" placeholder="Apto, Bloco..." value={complemento} onChange={(e) => setComplemento(e.target.value)} />
              </div>
            </div>
            <div className="modal-field">
              <label>Bairro</label>
              <input type="text" value={bairro} onChange={(e) => setBairro(e.target.value)} />
            </div>
            <div className="modal-grid-3">
              <div className="modal-field">
                <label>Cidade *</label>
                <input type="text" value={cidade} onChange={(e) => setCidade(e.target.value)} />
              </div>
              <div className="modal-field">
                <label>UF *</label>
                <select value={uf} onChange={(e) => setUf(e.target.value)}>
                  <option value="">UF</option>
                  {UFS.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
              <div className="modal-field">
                <label>CEP *</label>
                <input type="text" placeholder="00000-000" maxLength={9} value={cep} onChange={(e) => onCepChange(e.target.value)} />
              </div>
            </div>
            <div className="modal-field">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600, textTransform: 'none', letterSpacing: 0, color: '#1a1f4b' }}>
                <input type="checkbox" style={{ width: 16, height: 16, cursor: 'pointer' }} checked={principal} onChange={(e) => setPrincipal(e.target.checked)} />
                Definir como endereço principal
              </label>
            </div>
            <div className="modal-actions">
              <button className="btn-modal-cancel" onClick={() => setModalOpen(false)}>Cancelar</button>
              <button className="btn-modal-confirm" onClick={confirmarEndereco} disabled={salvando}>Salvar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
