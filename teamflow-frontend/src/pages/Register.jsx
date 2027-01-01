import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [form, setForm] = useState({
    nom: '', email: '', password: '', role: 'employe', poste: '', departement: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur inscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
          <span className="navbar-brand-mark">TF</span>
          <span style={{ fontWeight: 800, fontSize: '18px' }}>TeamFlow</span>
        </div>
        <h1 className="auth-title">Creer un compte</h1>
        <p className="auth-subtitle">Rejoignez votre espace RH</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label className="form-label">Nom complet</label>
            <input name="nom" className="form-input" value={form.nom} onChange={handleChange} required />
          </div>
          <div className="form-field">
            <label className="form-label">Email</label>
            <input name="email" type="email" className="form-input" value={form.email} onChange={handleChange} required />
          </div>
          <div className="form-field">
            <label className="form-label">Mot de passe</label>
            <input name="password" type="password" className="form-input" value={form.password} onChange={handleChange} required minLength={6} />
          </div>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Role</label>
              <select name="role" className="form-select" value={form.role} onChange={handleChange}>
                <option value="employe">Employe</option>
                <option value="manager">Manager</option>
                <option value="rh">RH</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Poste</label>
              <input name="poste" className="form-input" value={form.poste} onChange={handleChange} />
            </div>
          </div>
          <div className="form-field">
            <label className="form-label">Departement</label>
            <input name="departement" className="form-input" value={form.departement} onChange={handleChange} />
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? <span className="spinner" /> : "S'inscrire"}
          </button>
        </form>

        <div className="auth-footer">
          Deja un compte ? <Link to="/login">Se connecter</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;