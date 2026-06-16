import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { suporteLogin } from '../../api/client.js';
import './SuporteLoginPage.css';

export default function SuporteLoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [erro, setErro] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setEnviando(true);
    setErro(false);
    try {
      const { success } = await suporteLogin(username, password);
      if (success) {
        navigate('/suporte/painel', { replace: true });
      } else {
        setErro(true);
      }
    } catch {
      setErro(true);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="suporte-login-page">
      <div className="login-container">
        <div className="logo">
          <div className="logo-icon">R</div>
          <h1>Rapidex</h1>
          <p>Portal interno da equipe de suporte técnico</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username">E-mail corporativo</label>
            <input
              id="username"
              type="email"
              placeholder="Digite seu e-mail"
              required
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Senha</label>
            <input
              id="password"
              type="password"
              placeholder="Digite sua senha"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {erro && <div className="error-msg">E-mail ou senha incorretos.</div>}

          <button type="submit" className="login-button" disabled={enviando}>
            {enviando ? 'Entrando...' : 'Entrar no painel'}
          </button>
        </form>

        <div className="support-info">
          <h3>Central de Atendimento Rapidex</h3>
          <p>Acesso exclusivo para analistas e administradores do suporte.</p>
        </div>
      </div>
    </div>
  );
}
