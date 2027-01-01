const statusMap = {
  en_attente: { label: 'En attente', cls: 'badge-warning' },
  valide_manager: { label: 'Valide manager', cls: 'badge-info' },
  valide_rh: { label: 'Valide RH', cls: 'badge-success' },
  refuse: { label: 'Refuse', cls: 'badge-danger' },
  annule: { label: 'Annule', cls: 'badge-neutral' },
  planifiee: { label: 'Planifiee', cls: 'badge-info' },
  en_cours: { label: 'En cours', cls: 'badge-warning' },
  terminee: { label: 'Terminee', cls: 'badge-success' },
  annulee: { label: 'Annulee', cls: 'badge-neutral' }
};

const Badge = ({ status }) => {
  const info = statusMap[status] || { label: status, cls: 'badge-neutral' };
  return <span className={`badge ${info.cls}`}>{info.label}</span>;
};

export default Badge;