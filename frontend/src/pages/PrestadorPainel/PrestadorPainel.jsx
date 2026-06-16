import { useEffect, useRef, useState } from 'react';
import { api } from '../../api/client.js';
import Logo from '../../components/Logo.jsx';
import { AvatarSVG, IconHome, IconList, IconCalendarNav, IconGanhos, IconLock, IconClose, IconClient, IconPrestador, IconUser, IconPencil, IconStarFilled } from './icons.jsx';
import Inicio from './Inicio.jsx';
import Pedidos from './Pedidos.jsx';
import Agenda from './Agenda.jsx';
import Ganhos from './Ganhos.jsx';
import Avaliacoes from './Avaliacoes.jsx';
import Perfil from './Perfil.jsx';
import Seguranca from './Seguranca.jsx';
import './PrestadorPainel.css';

export default function PrestadorPainel() {
  const [data, setData] = useState(null);
  const [erro, setErro] = useState(false);
  const [screen, setScreen] = useState('inicio');
  const [fotoOverride, setFotoOverride] = useState(null);
  const [confirmedComps, setConfirmedComps] = useState(new Set());
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const [aceitarOpen, setAceitarOpen] = useState(false);
  const [aceitarId, setAceitarId] = useState(null);
  const [aceitarData, setAceitarData] = useState('');
  const [aceitarHora, setAceitarHora] = useState('');

  const [reagendarOpen, setReagendarOpen] = useState(false);
  const [reagendarId, setReagendarId] = useState(null);
  const [reagendarData, setReagendarData] = useState('');
  const [reagendarHora, setReagendarHora] = useState('');

  useEffect(() => {
    carregarPainel();
  }, []);

  useEffect(() => {
    const interval = setInterval(refreshStats, 15000);
    return () => clearInterval(interval);
  }, []);

  function carregarPainel() {
    api.get('/api/prestador/painel-data').then(setData).catch(() => setErro(true));
  }

  function refreshStats() {
    api.get('/api/prestador/painel/stats').then((stats) => {
      setData((prev) => (prev ? { ...prev, ...stats } : prev));
    }).catch(() => {});
  }

  function showToast(msg, type) {
    setToast({ msg, type });
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2800);
  }

  function confirmarComp(id) {
    setConfirmedComps((prev) => new Set(prev).add(id));
    showToast('Compromisso confirmado!', 'green');
  }

  function abrirAceitar(id) {
    setAceitarId(id);
    setAceitarData('');
    setAceitarHora('');
    setAceitarOpen(true);
  }

  async function confirmarAceitar() {
    if (!aceitarData || !aceitarHora) { showToast('Informe data e hora.', 'red'); return; }
    try {
      await api.patch(`/pedidos/${aceitarId}/aceitar`, { data: aceitarData, horaInicio: aceitarHora });
      setAceitarOpen(false);
      showToast('Pedido aceito!', 'green');
      setTimeout(() => window.location.reload(), 1500);
    } catch (err) {
      showToast(err.message || 'Erro ao aceitar pedido.', 'red');
    }
  }

  async function recusar(id) {
    try {
      await api.patch(`/pedidos/${id}/recusar`);
      showToast('Pedido recusado.', 'red');
      setTimeout(() => window.location.reload(), 1500);
    } catch (err) {
      showToast(err.message || 'Erro ao recusar pedido.', 'red');
    }
  }

  function abrirReagendar(agendamentoId) {
    setReagendarId(agendamentoId);
    setReagendarData('');
    setReagendarHora('');
    setReagendarOpen(true);
  }

  async function confirmarReagendar() {
    if (!reagendarData || !reagendarHora) { showToast('Informe data e hora.', 'red'); return; }
    try {
      await api.patch(`/agendamentos/${reagendarId}/reagendar`, { novaData: reagendarData, novaHoraInicio: reagendarHora });
      setReagendarOpen(false);
      showToast('Agendamento reagendado!', 'green');
      setTimeout(() => window.location.reload(), 1500);
    } catch (err) {
      showToast(err.message || 'Erro ao reagendar.', 'red');
    }
  }

  if (erro) return <div style={{ padding: 40 }}>Erro ao carregar painel.</div>;
  if (!data) return <div style={{ padding: 40 }}>Carregando...</div>;

  const { prestador, usuarioEmail, isAmbos, pedidosPendentes, pedidosResolvidos, agendamentos, compromissosPorData } = data;
  const fotoSrc = fotoOverride || prestador.fotoUrl;

  return (
    <div className="prestador-painel">
      <div className="topbar">
        <a className="nav-logo" href="#">
          <Logo width={32} height={24} />
          <span>Rapidex</span>
        </a>
        <div className="topbar-right">
          {isAmbos && (
            <div className="mode-switcher">
              <a className="mode-btn" href="/cliente/painel">
                <IconClient /> Cliente
              </a>
              <span className="mode-btn active">
                <IconPrestador /> Prestador
              </span>
            </div>
          )}
          <span className="greeting">Olá, <strong>{prestador.nome}</strong></span>
          <a href="/logout" className="btn-sair">Sair</a>
        </div>
      </div>

      <div className="app-body">
        <aside className="sidebar">
          <div className="prof-card-side">
            <div className="prof-avatar-wrap">
              <div className="prof-avatar">
                {fotoSrc ? <img src={fotoSrc} alt="foto" /> : <AvatarSVG size={36} />}
              </div>
              <div className="avatar-edit-btn" onClick={() => setScreen('perfil')} title="Editar foto"><IconPencil /></div>
            </div>
            <div className="prof-name-side">{prestador.nome}</div>
          </div>

          <nav className="nav-menu">
            <div className={'nav-item' + (screen === 'inicio' ? ' active' : '')} onClick={() => setScreen('inicio')}>
              <IconHome /> Início
            </div>
            <div className={'nav-item' + (screen === 'pedidos' ? ' active' : '')} onClick={() => setScreen('pedidos')}>
              <IconList /> Pedidos
              {pedidosPendentes.length > 0 && <span className="nav-badge">{pedidosPendentes.length}</span>}
            </div>
            <div className={'nav-item' + (screen === 'agenda' ? ' active' : '')} onClick={() => setScreen('agenda')}>
              <IconCalendarNav /> Agenda
            </div>
            <div className={'nav-item' + (screen === 'ganhos' ? ' active' : '')} onClick={() => setScreen('ganhos')}>
              <IconGanhos /> Ganhos
            </div>
            <div className={'nav-item' + (screen === 'avaliacoes' ? ' active' : '')} onClick={() => setScreen('avaliacoes')}>
              <IconStarFilled size={18} /> Avaliações
            </div>
            <div className={'nav-item' + (screen === 'perfil' ? ' active' : '')} onClick={() => setScreen('perfil')}>
              <IconUser /> Perfil
            </div>
            <div className={'nav-item' + (screen === 'seguranca' ? ' active' : '')} onClick={() => setScreen('seguranca')}>
              <IconLock /> Segurança
            </div>
          </nav>
        </aside>

        <main className="main-content">
          {screen === 'inicio' && (
            <Inicio
              pedidosPendentes={pedidosPendentes}
              agendamentos={agendamentos}
              prestador={prestador}
              compromissosPorData={compromissosPorData}
              confirmedComps={confirmedComps}
              onConfirmarComp={confirmarComp}
              onAbrirReagendar={abrirReagendar}
              onAceitar={abrirAceitar}
              onRecusar={recusar}
            />
          )}
          {screen === 'pedidos' && (
            <Pedidos
              pedidosPendentes={pedidosPendentes}
              pedidosResolvidos={pedidosResolvidos}
              onAceitar={abrirAceitar}
              onRecusar={recusar}
            />
          )}
          {screen === 'agenda' && (
            <Agenda agendamentos={agendamentos} onAbrirReagendar={abrirReagendar} />
          )}
          {screen === 'ganhos' && (
            <Ganhos
              ganhosEsteMes={data.ganhosEsteMes}
              ganhosTotais={data.ganhosTotais}
              servicosConcluidos={data.servicosConcluidos}
              historicosPagamento={data.historicosPagamento}
              saldoDisponivel={data.saldoDisponivel}
              onAfterResgate={refreshStats}
              showToast={showToast}
            />
          )}
          {screen === 'avaliacoes' && <Avaliacoes prestador={prestador} />}
          {screen === 'perfil' && (
            <Perfil prestador={prestador} usuarioEmail={usuarioEmail} onFotoAtualizada={setFotoOverride} showToast={showToast} />
          )}
          {screen === 'seguranca' && <Seguranca showToast={showToast} />}
        </main>
      </div>

      <div className={'toast' + (toast ? ' show' + (toast.type ? ' ' + toast.type : '') : '')}>
        {toast ? toast.msg : ''}
      </div>

      {/* MODAL: ACEITAR PEDIDO */}
      <div className={'modal-overlay' + (aceitarOpen ? ' open' : '')} onClick={(e) => { if (e.target === e.currentTarget) setAceitarOpen(false); }}>
        <div className="modal-box">
          <div className="modal-header">
            <span className="modal-title">Aceitar Pedido</span>
            <button className="modal-close" onClick={() => setAceitarOpen(false)}><IconClose /></button>
          </div>
          <div className="modal-field">
            <label>Data do serviço</label>
            <input type="date" value={aceitarData} onChange={(e) => setAceitarData(e.target.value)} />
          </div>
          <div className="modal-field">
            <label>Hora de início</label>
            <input type="time" value={aceitarHora} onChange={(e) => setAceitarHora(e.target.value)} />
          </div>
          <div className="modal-actions">
            <button className="btn-modal-cancel" onClick={() => setAceitarOpen(false)}>Cancelar</button>
            <button className="btn-modal-confirm green" onClick={confirmarAceitar}>Confirmar Aceite</button>
          </div>
        </div>
      </div>

      {/* MODAL: REAGENDAR */}
      <div className={'modal-overlay' + (reagendarOpen ? ' open' : '')} onClick={(e) => { if (e.target === e.currentTarget) setReagendarOpen(false); }}>
        <div className="modal-box">
          <div className="modal-header">
            <span className="modal-title">Reagendar</span>
            <button className="modal-close" onClick={() => setReagendarOpen(false)}><IconClose /></button>
          </div>
          <div className="modal-field">
            <label>Nova data</label>
            <input type="date" value={reagendarData} onChange={(e) => setReagendarData(e.target.value)} />
          </div>
          <div className="modal-field">
            <label>Nova hora</label>
            <input type="time" value={reagendarHora} onChange={(e) => setReagendarHora(e.target.value)} />
          </div>
          <div className="modal-actions">
            <button className="btn-modal-cancel" onClick={() => setReagendarOpen(false)}>Cancelar</button>
            <button className="btn-modal-confirm" onClick={confirmarReagendar}>Confirmar</button>
          </div>
        </div>
      </div>
    </div>
  );
}
