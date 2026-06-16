// Espelha os enums do backend (model/TipoEvento.java, PrioridadeChamado.java,
// StatusChamado.java) porque o JSON serializa só o nome bruto do enum
// (ex: "PAGAMENTO"), não o label/cssClass que o Thymeleaf lia direto do enum.

export const STATUS_LABELS = {
  ABERTO: { label: 'Aguardando', css: 's-aguardando' },
  EM_ATENDIMENTO: { label: 'Em Andamento', css: 's-andamento' },
  AGUARDANDO_USUARIO: { label: 'Em Revisão', css: 's-revisao' },
  RESOLVIDO: { label: 'Resolvido', css: 's-resolvido' },
  FECHADO: { label: 'Fechado', css: 's-resolvido' },
};

export const PRIORIDADE_LABELS = {
  URGENTE: { label: 'Urgente', css: 'prio-urgente' },
  ALTA: { label: 'Alta', css: 'prio-alta' },
  MEDIA: { label: 'Media', css: 'prio-media' },
  BAIXA: { label: 'Baixa', css: 'prio-baixa' },
};

export const TIPO_EVENTO_LABELS = {
  FRAUDE: { label: 'Fraude', css: 'tag-fraude' },
  PAGAMENTO: { label: 'Pagamento', css: 'tag-pagamento' },
  CANCELAMENTO: { label: 'Cancelamento', css: 'tag-cancelamento' },
  SERVICO_NAO_REALIZADO: { label: 'Servico nao realizado', css: 'tag-profissional' },
  REAGENDAMENTO: { label: 'Reagendamento', css: 'tag-reagendamento' },
  RECLAMACAO: { label: 'Reclamacao', css: 'tag-profissional' },
  DUVIDA: { label: 'Duvida', css: 'tag-outros' },
  SUGESTAO: { label: 'Sugestao', css: 'tag-outros' },
};

export const COLUMNS = [
  { status: 'ABERTO', dataKey: 'chamadosAberto', colClass: 'col-aguardando', countId: 'aguardando', title: 'Aguardando' },
  { status: 'EM_ATENDIMENTO', dataKey: 'chamadosEmAtendimento', colClass: 'col-andamento', countId: 'andamento', title: 'Em Andamento' },
  { status: 'AGUARDANDO_USUARIO', dataKey: 'chamadosRevisao', colClass: 'col-revisao', countId: 'revisao', title: 'Em Revisão' },
  { status: 'RESOLVIDO', dataKey: 'chamadosResolvidos', colClass: 'col-resolvido', countId: 'resolvido', title: 'Resolvido' },
];
