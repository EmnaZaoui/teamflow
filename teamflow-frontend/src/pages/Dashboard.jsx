import { useAuth } from '../context/AuthContext';
import useFetch from '../hooks/useFetch';
import StatCard from '../components/StatCard';
import Badge from '../components/Badge';

const Dashboard = () => {
  const { user } = useAuth();
  const { data: conges, loading: loadingConges } = useFetch('/conges/mes-conges');
  const { data: missions, loading: loadingMissions } = useFetch('/missions/mes-missions');

  const totalConges = conges?.length || 0;
  const enAttente = conges?.filter((c) => c.statut === 'en_attente').length || 0;
  const valides = conges?.filter((c) => c.statut === 'valide_rh').length || 0;
  const totalMissions = missions?.length || 0;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Bonjour, {user?.nom?.split(' ')[0]}</h1>
          <p className="page-subtitle">Vue d'ensemble de votre activite</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard label="Mes conges" value={loadingConges ? '...' : totalConges} icon="C" color="#4f46e5" bg="#eef2ff" />
        <StatCard label="En attente" value={loadingConges ? '...' : enAttente} icon="A" color="#d97706" bg="#fef3c7" />
        <StatCard label="Valides" value={loadingConges ? '...' : valides} icon="V" color="#059669" bg="#d1fae5" />
        <StatCard label="Mes missions" value={loadingMissions ? '...' : totalMissions} icon="M" color="#0284c7" bg="#e0f2fe" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div className="card card-padded">
          <h2 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>Derniers conges</h2>
          {loadingConges ? (
            <p style={{ color: 'var(--text-muted)' }}>Chargement...</p>
          ) : conges?.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-title">Aucun conge</div>
              <p>Vos demandes apparaitront ici</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr><th>Type</th><th>Debut</th><th>Fin</th><th>Statut</th></tr>
                </thead>
                <tbody>
                  {conges.slice(0, 5).map((c) => (
                    <tr key={c._id}>
                      <td style={{ textTransform: 'capitalize' }}>{c.type.replace('_', ' ')}</td>
                      <td>{new Date(c.dateDebut).toLocaleDateString('fr-FR')}</td>
                      <td>{new Date(c.dateFin).toLocaleDateString('fr-FR')}</td>
                      <td><Badge status={c.statut} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card card-padded">
          <h2 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>Mes missions recentes</h2>
          {loadingMissions ? (
            <p style={{ color: 'var(--text-muted)' }}>Chargement...</p>
          ) : missions?.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-title">Aucune mission</div>
              <p>Vos missions assignees apparaitront ici</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr><th>Titre</th><th>Lieu</th><th>Statut</th></tr>
                </thead>
                <tbody>
                  {missions.slice(0, 5).map((m) => (
                    <tr key={m._id}>
                      <td style={{ fontWeight: 600 }}>{m.titre}</td>
                      <td>{m.lieu || '-'}</td>
                      <td><Badge status={m.statut} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;