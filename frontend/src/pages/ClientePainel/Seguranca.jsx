import { useState } from 'react';
import { api } from '../../api/client.js';

export default function Seguranca({ showToast }) {
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function alterarSenha() {
    if (!senhaAtual || !novaSenha) { showToast('Preencha todos os campos.', 'red'); return; }
    if (novaSenha.length < 6) { showToast('A nova senha deve ter ao menos 6 caracteres.', 'red'); return; }
    if (novaSenha !== confirmar) { showToast('As senhas não coincidem.', 'red'); return; }
    setSalvando(true);
    try {
      await api.post('/api/cliente/senha', { senhaAtual, novaSenha });
      setSenhaAtual(''); setNovaSenha(''); setConfirmar('');
      showToast('Senha alterada com sucesso!', 'green');
    } catch (err) {
      showToast(err.message || 'Erro ao alterar senha.', 'red');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div>
      <h1 className="page-title">Segurança</h1>
      <p className="page-sub">Altere sua senha de acesso à conta.</p>
      <div className="card security-card">
        <div className="card-title">Alterar Senha</div>
        <div className="sec-field">
          <label>Senha Atual</label>
          <input type="password" placeholder="Digite sua senha atual" value={senhaAtual} onChange={(e) => setSenhaAtual(e.target.value)} />
        </div>
        <div className="sec-field">
          <label>Nova Senha</label>
          <input type="password" placeholder="Mínimo 6 caracteres" value={novaSenha} onChange={(e) => setNovaSenha(e.target.value)} />
        </div>
        <div className="sec-field">
          <label>Confirmar Nova Senha</label>
          <input type="password" placeholder="Repita a nova senha" value={confirmar} onChange={(e) => setConfirmar(e.target.value)} />
        </div>
        <div className="form-actions">
          <button className="btn-salvar" onClick={alterarSenha} disabled={salvando}>Atualizar Senha</button>
        </div>
      </div>
    </div>
  );
}
