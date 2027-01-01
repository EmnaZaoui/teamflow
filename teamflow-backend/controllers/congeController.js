const Conge = require('../models/Conge');
const Profile = require('../models/Profile');
const Validation = require('../models/Validation');
const User = require('../models/User');

const computeNbJours = (dateDebut, dateFin) => {
  const debut = new Date(dateDebut);
  const fin = new Date(dateFin);
  const diffMs = fin.getTime() - debut.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
};

const createConge = async (req, res) => {
  try {
    const { type, dateDebut, dateFin, motif } = req.body;

    if (!type || !dateDebut || !dateFin) {
      return res.status(400).json({ message: 'type, dateDebut et dateFin sont requis' });
    }

    const debut = new Date(dateDebut);
    const fin = new Date(dateFin);
    if (isNaN(debut) || isNaN(fin)) {
      return res.status(400).json({ message: 'Dates invalides' });
    }
    if (fin < debut) {
      return res.status(400).json({ message: 'dateFin doit etre apres dateDebut' });
    }

    const nbJours = computeNbJours(dateDebut, dateFin);

    if (type === 'annuel') {
      const profile = await Profile.findOne({ user: req.user._id });
      if (!profile) {
        return res.status(404).json({ message: 'Profil introuvable' });
      }
      if (profile.soldeConges < nbJours) {
        return res.status(400).json({
          message: `Solde de conges insuffisant (${profile.soldeConges} jours restants)`
        });
      }
    }

    const conge = await Conge.create({
      employe: req.user._id,
      type,
      dateDebut: debut,
      dateFin: fin,
      nbJours,
      motif: motif || '',
      statut: 'en_attente'
    });

    res.status(201).json(conge);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

const getMesConges = async (req, res) => {
  try {
    const conges = await Conge.find({ employe: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(conges);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

const getAllConges = async (req, res) => {
  try {
    const conges = await Conge.find()
      .populate('employe', 'nom email role')
      .sort({ createdAt: -1 });
    res.status(200).json(conges);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

const validerManager = async (req, res) => {
  try {
    const { decision, commentaire } = req.body;

    if (!['valide', 'refuse'].includes(decision)) {
      return res.status(400).json({ message: 'decision doit etre valide ou refuse' });
    }

    const conge = await Conge.findById(req.params.id);
    if (!conge) {
      return res.status(404).json({ message: 'Conge introuvable' });
    }
    if (conge.statut !== 'en_attente') {
      return res.status(400).json({ message: 'Ce conge a deja ete traite' });
    }

    conge.statut = decision === 'valide' ? 'valide_manager' : 'refuse';
    await conge.save();

    await Validation.create({
      conge: conge._id,
      validateur: req.user._id,
      etape: 'manager',
      decision,
      commentaire: commentaire || ''
    });

    res.status(200).json(conge);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

const validerRH = async (req, res) => {
  try {
    const { decision, commentaire } = req.body;

    if (!['valide', 'refuse'].includes(decision)) {
      return res.status(400).json({ message: 'decision doit etre valide ou refuse' });
    }

    const conge = await Conge.findById(req.params.id);
    if (!conge) {
      return res.status(404).json({ message: 'Conge introuvable' });
    }
    if (conge.statut !== 'valide_manager') {
      return res.status(400).json({ message: 'Le conge doit etre valide par le manager avant la RH' });
    }

    if (decision === 'valide') {
      conge.statut = 'valide_rh';
      if (conge.type === 'annuel') {
        const profile = await Profile.findOne({ user: conge.employe });
        if (profile) {
          profile.soldeConges = Math.max(0, profile.soldeConges - conge.nbJours);
          await profile.save();
        }
      }
    } else {
      conge.statut = 'refuse';
    }

    await conge.save();

    await Validation.create({
      conge: conge._id,
      validateur: req.user._id,
      etape: 'rh',
      decision,
      commentaire: commentaire || ''
    });

    res.status(200).json(conge);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

const annulerConge = async (req, res) => {
  try {
    const conge = await Conge.findById(req.params.id);
    if (!conge) {
      return res.status(404).json({ message: 'Conge introuvable' });
    }
    if (conge.employe.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Vous ne pouvez annuler que vos propres conges' });
    }
    if (conge.statut !== 'en_attente') {
      return res.status(400).json({ message: 'Seuls les conges en attente peuvent etre annules' });
    }

    conge.statut = 'annule';
    await conge.save();

    res.status(200).json(conge);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

const getCongeById = async (req, res) => {
  try {
    const conge = await Conge.findById(req.params.id)
      .populate('employe', 'nom email role');
    if (!conge) {
      return res.status(404).json({ message: 'Conge introuvable' });
    }
    const validations = await Validation.find({ conge: conge._id })
      .populate('validateur', 'nom email role')
      .sort({ createdAt: 1 });

    res.status(200).json({ conge, validations });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

module.exports = {
  createConge,
  getMesConges,
  getAllConges,
  validerManager,
  validerRH,
  annulerConge,
  getCongeById
};