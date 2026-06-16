import { useState } from 'react';
import { api } from '../../api/client.js';

export default function Seguranca({ showToast }) {
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');

  async function alterarSenha() {
    if (!senhaAtual || !novaSenha) {
      showToast('Preencha todos os campos.', 'red');
      return;
    }
    if (novaSenha.length < 6) {
      showToast('A nova senha deve ter ao menos 6 caracteres.', 'red');
      return;
    }
    if (novaSenha !== confirmarSenha) {
      showToast('As senhas não coincidem.', 'red');
      return;
    }
    try {
      await api.post('/api/prestador/senha', { senhaAtual, novaSenha });
      setSenhaAtual('');
      setNovaSenha('');
      setConfirmarSenha('');
      showToast('Senha alterada com sucesso!', 'green');
    } catch (err) {
      showToast(err.message || 'Erro ao alterar senha.', 'red');
    }
  }

  return (
    <div className="screen active" id="screen-seguranca">
      <h1 className="page-title">Segurança</h1>
      <div className="security-card">
        <div className="section-title">Alterar Senha</div>
        <div className="modal-field">
          <label>Senha Atual</label>
          <input type="password" placeholder="Digite sua senha atual" value={senhaAtual} onChange={(e) => setSenhaAtual(e.target.value)} />
        </div>
        <div className="modal-field">
          <label>Nova Senha</label>
          <input type="password" placeholder="Mínimo 6 caracteres" value={novaSenha} onChange={(e) => setNovaSenha(e.target.value)} />
        </div>
        <div className="modal-field">
          <label>Confirmar Nova Senha</label>
          <input type="password" placeholder="Repita a nova senha" value={confirmarSenha} onChange={(e) => setConfirmarSenha(e.target.value)} />
        </div>
        <button className="btn-salvar-senha" onClick={alterarSenha}>Atualizar Senha</button>
      </div>
    </div>
  );
}
