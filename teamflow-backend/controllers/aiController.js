const { genAI } = require('../config/gemini');
const Conge = require('../models/Conge');
const Profile = require('../models/Profile');
const Mission = require('../models/Mission');

const extractJson = (text) => {
  const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
  return JSON.parse(cleaned);
};

const parseConge = async (req, res) => {
  try {
    const { texte } = req.body;

    if (!texte || !texte.trim()) {
      return res.status(400).json({ message: 'texte est requis' });
    }

    
    const prompt = `Tu es un assistant RH. Extrais les informations de cette demande de conge en JSON strict avec les cles: type (annuel, maladie, ou sans_solde), dateDebut (format YYYY-MM-DD), dateFin (format YYYY-MM-DD). Reponds uniquement par le JSON, sans texte autour.

Texte: "${texte}"

Aujourd'hui: ${new Date().toISOString().split('T')[0]}`;

    const result = await genAI.models.generateContent({
    model: 'gemini-3.8-flash',
    contents: prompt
    });
    const raw = result.text;

    let parsed;
    try {
      parsed = extractJson(raw);
    } catch (e) {
      return res.status(422).json({
        message: 'Impossible d extraire les dates du texte',
        raw
      });
    }

    if (!parsed.type || !parsed.dateDebut || !parsed.dateFin) {
      return res.status(422).json({
        message: 'Informations incompletes extraites',
        parsed
      });
    }

    if (!['annuel', 'maladie', 'sans_solde'].includes(parsed.type)) {
      return res.status(422).json({
        message: 'Type de conge non reconnu',
        parsed
      });
    }

    const debut = new Date(parsed.dateDebut);
    const fin = new Date(parsed.dateFin);
    if (isNaN(debut) || isNaN(fin) || fin < debut) {
      return res.status(422).json({
        message: 'Dates extraites invalides',
        parsed
      });
    }

    res.status(200).json({
      type: parsed.type,
      dateDebut: parsed.dateDebut,
      dateFin: parsed.dateFin,
      nbJours: Math.floor((fin - debut) / (1000 * 60 * 60 * 24)) + 1
    });
  } catch (error) {
    if (error.status === 429) {
      return res.status(429).json({ message: 'Limite API Gemini atteinte, reessayez plus tard' });
    }
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

const resumeConge = async (req, res) => {
  try {
    const conge = await Conge.findById(req.params.id)
      .populate('employe', 'nom email');

    if (!conge) {
      return res.status(404).json({ message: 'Conge introuvable' });
    }

    const profile = await Profile.findOne({ user: conge.employe._id });

    const missionsChevauchees = await Mission.find({
      employes: conge.employe._id,
      dateDebut: { $lte: conge.dateFin },
      dateFin: { $gte: conge.dateDebut }
    }).select('titre dateDebut dateFin');

    const historique = await Conge.find({
      employe: conge.employe._id,
      _id: { $ne: conge._id },
      statut: { $in: ['valide_rh', 'refuse'] }
    }).select('type dateDebut dateFin statut').limit(5);

    const context = {
      employe: conge.employe.nom,
      type: conge.type,
      dateDebut: conge.dateDebut,
      dateFin: conge.dateFin,
      nbJours: conge.nbJours,
      soldeRestant: profile ? profile.soldeConges : 'inconnu',
      missionsChevauchees: missionsChevauchees.map(m => `${m.titre} (${m.dateDebut.toISOString().split('T')[0]} au ${m.dateFin.toISOString().split('T')[0]})`),
      historiqueRecent: historique.map(c => `${c.type} ${c.dateDebut.toISOString().split('T')[0]}-${c.dateFin.toISOString().split('T')[0]}: ${c.statut}`)
    };

    
    const prompt = `Tu es un assistant pour un manager. Resume cette demande de conge en 2-3 phrases maximum, en francais. Sois concis et factuel. Mentionne le solde restant et tout chevauchement avec des missions.

Contexte: ${JSON.stringify(context)}`;

    const result = await genAI.models.generateContent({
    model: 'gemini-3.8-flash',
    contents: prompt
    });
    const resume = result.text;

    res.status(200).json({ resume, context });
  } catch (error) {
    if (error.status === 429) {
      return res.status(429).json({ message: 'Limite API Gemini atteinte, reessayez plus tard' });
    }
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

const brouillonRapport = async (req, res) => {
  try {
    const { missionId, pointsCles } = req.body;

    if (!missionId || !pointsCles || !pointsCles.trim()) {
      return res.status(400).json({ message: 'missionId et pointsCles sont requis' });
    }

    const mission = await Mission.findById(missionId);
    if (!mission) {
      return res.status(404).json({ message: 'Mission introuvable' });
    }

    
    const prompt = `Tu es un assistant. Redige un brouillon structure de rapport de mission en francais, avec les sections: Contexte, Realisations, Problemes rencontres, Suggestions. Base-toi sur les points cles fournis. Sois professionnel et concis.

Mission: ${mission.titre}
Lieu: ${mission.lieu || 'non precise'}
Dates: ${mission.dateDebut.toISOString().split('T')[0]} au ${mission.dateFin.toISOString().split('T')[0]}

Points cles fournis par l'employe:
${pointsCles}

Redige le rapport:`;

    const result = await genAI.models.generateContent({
    model: 'gemini-3.8-flash',
    contents: prompt
    });
    const brouillon = result.text;

    res.status(200).json({ brouillon, mission: { titre: mission.titre, lieu: mission.lieu } });
  } catch (error) {
    if (error.status === 429) {
      return res.status(429).json({ message: 'Limite API Gemini atteinte, reessayez plus tard' });
    }
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

module.exports = { parseConge, resumeConge, brouillonRapport };