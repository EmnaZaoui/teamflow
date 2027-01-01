const StatCard = ({ label, value, icon, color = 'var(--primary)', bg = 'var(--primary-soft)' }) => (
  <div className="stat-card">
    <div className="stat-card-icon" style={{ background: bg, color }}>{icon}</div>
    <div className="stat-card-label">{label}</div>
    <div className="stat-card-value">{value}</div>
  </div>
);

export default StatCard;