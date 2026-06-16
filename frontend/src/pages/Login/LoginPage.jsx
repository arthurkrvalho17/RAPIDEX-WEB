import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Logo from '../../components/Logo.jsx';
import { login } from '../../api/client.js';
import './LoginPage.css';

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setEnviando(true);
    setErro(false);
    try {
      const { success, redirectTo } = await login(email, senha);
      if (success) {
        navigate(redirectTo, { replace: true });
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
    <div className="login-page">
      <div className="card">
        <div className="logo-wrap">
          <Logo width={96} height={64} />
          <span className="brand-name">Rapidex</span>
        </div>

        <h2>Entrar na sua conta</h2>

        {erro && <div className="alert-error">E-mail ou senha incorretos.</div>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="email">E-mail</label>
            <input
              type="email"
              id="email"
              placeholder="Digite seu email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="senha">Senha</label>
            <input
              type="password"
              id="senha"
              placeholder="Digite sua senha"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
            <a href="#" className="forgot">Esqueceu a senha?</a>
          </div>

          <button type="submit" className="btn-login" disabled={enviando}>
            {enviando ? 'Entrando...' : 'Login'}
          </button>
        </form>

        <p className="signup">
          Não tem conta? <Link to="/cadastro">Cadastrar</Link>
        </p>
      </div>
    </div>
  );
}
