const mongoose = require('mongoose');

const congeSchema = new mongoose.Schema(
  {
    employe: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    type: {
      type: String,
      enum: ['annuel', 'maladie', 'sans_solde'],
      required: [true, 'Le type de conge est requis']
    },
    dateDebut: {
      type: Date,
      required: [true, 'La date de debut est requise']
    },
    dateFin: {
      type: Date,
      required: [true, 'La date de fin est requise']
    },
    nbJours: {
      type: Number,
      required: true,
      min: [1, 'Le nombre de jours doit etre au moins 1']
    },
    motif: {
      type: String,
      trim: true,
      default: ''
    },
    statut: {
      type: String,
      enum: ['en_attente', 'valide_manager', 'valide_rh', 'refuse', 'annule'],
      default: 'en_attente'
    }
  },
  { timestamps: true }
);

congeSchema.index({ employe: 1 });
congeSchema.index({ statut: 1 });

module.exports = mongoose.model('Conge', congeSchema);