import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client.js';
import Logo from '../../components/Logo.jsx';
import PersonAvatar from '../../components/PersonAvatar.jsx';
import Toast, { useToast } from './Toast.jsx';
import Inicio from './Inicio.jsx';
import Buscar from './Buscar.jsx';
import Pedidos from './Pedidos.jsx';
import Enderecos from './Enderecos.jsx';
import Perfil from './Perfil.jsx';
import Seguranca from './Seguranca.jsx';
import Suporte from './Suporte.jsx';
import { IconHome, IconSearch, IconClipboard, IconPin, IconUser, IconLock, IconHeadset, IconPencil } from './icons.jsx';
import './ClientePainel.css';

const NAV_ITEMS = [
  { key: 'inicio', label: 'Início', Icon: IconHome },
  { key: 'buscar', label: 'Buscar Prestadores', Icon: IconSearch },
  { key: 'pedidos', label: 'Meus Pedidos', Icon: IconClipboard },
  { key: 'enderecos', label: 'Endereços', Icon: IconPin },
  { key: 'perfil', label: 'Perfil', Icon: IconUser },
  { key: 'seguranca', label: 'Segurança', Icon: IconLock },
  { key: 'suporte', label: 'Suporte', Icon: IconHeadset },
];

export default function ClientePainel() {
  const [data, setData] = useState(null);
  const [erro, setErro] = useState(false);
  const [activeScreen, setActiveScreen] = useState('inicio');
  const [fotoOverride, setFotoOverride] = useState(null);
  const { toast, showToast } = useToast();

  // estado mutável das listas, espelhando o padrão do app original
  const [pedidos, setPedidos] = useState([]);
  const [enderecos, setEnderecos] = useState([]);
  const [chamados, setChamados] = useState([]);
  const [reagendamentos, setReagendamentos] = useState([]);

  useEffect(() => {
    api.get('/api/cliente/painel-data')
      .then((d) => {
        setData(d);
        setPedidos(d.pedidos);
        setEnderecos(d.enderecos);
        setChamados(d.chamados);
        setReagendamentos(d.reagendamentos);
      })
      .catch(() => setErro(true));
  }, []);

  if (erro) return <div className="cliente-painel"><div style={{ padding: 40 }}>Erro ao carregar painel.</div></div>;
  if (!data) return <div className="cliente-painel"><div style={{ padding: 40 }}>Carregando...</div></div>;

  const { contratante, usuarioEmail, isAmbos, tiposEvento, areasAtuacao, abacatePayMock } = data;

  function onReagendamentoResolved(agendamentoId) {
    setReagendamentos((prev) => prev.filter((r) => r.agendamentoId !== agendamentoId));
  }

  const pedidosBadge = reagendamentos.length + pedidos.filter((p) => p.status === 'pending').length;
  const suporteBadge = chamados.filter((c) => c.status === 'ABERTO').length;
  const fotoSrc = fotoOverride || contratante.fotoUrl;

  return (
    <div className="cliente-painel">
      <div className="topbar">
        <a className="nav-logo" href="#">
          <Logo width={32} height={24} />
          <span>Rapidex</span>
        </a>
        <div className="topbar-right">
          {isAmbos && (
            <div className="mode-switcher">
              <span className="mode-btn active"><IconUser width={13} height={13} strokeWidth="2.5" /> Cliente</span>
              <Link className="mode-btn" to="/painel">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 00-4 0v2" /></svg>
                Prestador
              </Link>
            </div>
          )}
          <span className="greeting">Olá, <strong>{contratante.nome}</strong></span>
          <a href="/logout" className="btn-sair">Sair</a>
        </div>
      </div>

      <div className="app-body">
        <aside className="sidebar">
          <div className="user-card-side">
            <div className="user-avatar-wrap">
              <div className="user-avatar">
                {fotoSrc ? <img src={fotoSrc} alt="foto" /> : <PersonAvatar size={36} color="#b5d4f4" />}
              </div>
              <div className="avatar-edit-btn" onClick={() => setActiveScreen('perfil')} title="Editar foto"><IconPencil /></div>
            </div>
            <div className="user-name-side">{contratante.nome}</div>
            <div className="user-email-side">{usuarioEmail}</div>
            <span className="role-badge">Cliente</span>
          </div>

          <nav className="nav-menu">
            {NAV_ITEMS.map(({ key, label, Icon }) => {
              const badge = key === 'pedidos' ? pedidosBadge : key === 'suporte' ? suporteBadge : 0;
              return (
                <div key={key} className={`nav-item${activeScreen === key ? ' active' : ''}`} onClick={() => setActiveScreen(key)}>
                  <Icon />
                  {label}
                  {badge > 0 && <span className="nav-badge red">{badge}</span>}
                </div>
              );
            })}
          </nav>
        </aside>

        <main className="main-content">
          {activeScreen === 'inicio' && (
            <Inicio contratante={contratante} pedidos={pedidos} enderecos={enderecos} reagendamentos={reagendamentos}
              onReagendamentoResolved={onReagendamentoResolved} showToast={showToast} />
          )}
          {activeScreen === 'buscar' && (
            <Buscar areasAtuacao={areasAtuacao} onPedidoCriado={() => {}} showToast={showToast} />
          )}
          {activeScreen === 'pedidos' && (
            <Pedidos pedidos={pedidos} setPedidos={setPedidos} reagendamentos={reagendamentos}
              onReagendamentoResolved={onReagendamentoResolved} abacatePayMock={abacatePayMock} showToast={showToast} />
          )}
          {activeScreen === 'enderecos' && (
            <Enderecos enderecos={enderecos} setEnderecos={setEnderecos} showToast={showToast} />
          )}
          {activeScreen === 'perfil' && (
            <Perfil contratante={contratante} usuarioEmail={usuarioEmail} onFotoAtualizada={setFotoOverride} showToast={showToast} />
          )}
          {activeScreen === 'seguranca' && <Seguranca showToast={showToast} />}
          {activeScreen === 'suporte' && (
            <Suporte chamados={chamados} setChamados={setChamados} tiposEvento={tiposEvento} showToast={showToast} />
          )}
        </main>
      </div>

      <Toast toast={toast} />
    </div>
  );
}
