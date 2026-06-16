import { useMemo, useState } from 'react';
import { AvatarSVG, IconCalendar } from './icons.jsx';

const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const DAYS = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
const WEEKDAYS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

export default function Agenda({ agendamentos, onAbrirReagendar }) {
  const today = new Date();
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState(today.getDate());

  const { eventDays, agendaData } = useMemo(() => {
    const eventDays = {};
    const agendaData = {};
    agendamentos.forEach((a) => {
      const [yearStr, monthStr, dayStr] = a.data.split('-');
      const year = parseInt(yearStr, 10);
      const month = parseInt(monthStr, 10) - 1;
      const day = parseInt(dayStr, 10);
      if (year === calYear && month === calMonth) {
        eventDays[day] = true;
        if (!agendaData[day]) agendaData[day] = [];
        agendaData[day].push(a);
      }
    });
    return { eventDays, agendaData };
  }, [agendamentos, calYear, calMonth]);

  function changeMonth(dir) {
    let m = calMonth + dir;
    let y = calYear;
    if (m > 11) { m = 0; y++; }
    if (m < 0) { m = 11; y--; }
    setCalMonth(m);
    setCalYear(y);
    setSelectedDay(1);
  }

  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const prevDays = new Date(calYear, calMonth, 0).getDate();
  const total = firstDay + daysInMonth;
  const rem = total % 7 === 0 ? 0 : 7 - (total % 7);

  const cells = [];
  for (let i = 0; i < firstDay; i++) {
    cells.push({ key: 'prev-' + i, label: prevDays - firstDay + 1 + i, otherMonth: true });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({
      key: 'day-' + d,
      label: d,
      day: d,
      hasEvent: !!eventDays[d],
      selected: d === selectedDay,
      isToday: d === today.getDate() && calYear === today.getFullYear() && calMonth === today.getMonth(),
    });
  }
  for (let i = 1; i <= rem; i++) {
    cells.push({ key: 'next-' + i, label: i, otherMonth: true });
  }

  const dow = new Date(calYear, calMonth, selectedDay).getDay();
  const dayTitle = `${WEEKDAYS[dow]}, ${selectedDay} de ${MONTHS[calMonth]}`;
  const events = agendaData[selectedDay] || [];

  return (
    <div className="screen active" id="screen-agenda">
      <h1 className="page-title">Agenda</h1>
      <div className="calendar-wrap">
        <div className="cal-header">
          <button className="cal-nav" onClick={() => changeMonth(-1)}>&#8249;</button>
          <span className="cal-month">{MONTHS[calMonth]} {calYear}</span>
          <button className="cal-nav" onClick={() => changeMonth(1)}>&#8250;</button>
        </div>
        <div className="cal-grid">
          {DAYS.map((d) => (
            <div className="cal-day-label" key={d}>{d}</div>
          ))}
          {cells.map((c) => {
            if (c.otherMonth) {
              return <div className="cal-day other-month" key={c.key}>{c.label}</div>;
            }
            let cls = 'cal-day';
            if (c.hasEvent) cls += ' has-event';
            if (c.selected) cls += ' selected';
            if (c.isToday) cls += ' today';
            return (
              <div className={cls} key={c.key} onClick={() => setSelectedDay(c.day)}>
                {c.label}
              </div>
            );
          })}
        </div>
      </div>
      <div className="agenda-day-title">{dayTitle}</div>
      <div id="agendaEvents">
        {events.length === 0 ? (
          <div style={{ color: '#8a92a6', fontSize: 13, padding: '12px 0' }}>Nenhum compromisso neste dia.</div>
        ) : (
          events.map((e) => (
            <div className="agenda-event" key={e.id}>
              <div className="agenda-avatar"><AvatarSVG size={26} /></div>
              <div className="agenda-info">
                <div className="agenda-service">{e.service}</div>
                <div className="agenda-time">{e.horaInicio} · {e.client}</div>
              </div>
              <button className="btn-reagendar" style={{ marginLeft: 'auto' }} onClick={() => onAbrirReagendar(e.id)}>
                <IconCalendar /> Reagendar
              </button>
              <div className="agenda-arrow">›</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
