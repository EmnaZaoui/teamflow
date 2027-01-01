const mongoose = require('mongoose');

const validationSchema = new mongoose.Schema(
  {
    conge: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conge',
      default: null
    },
    mission: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Mission',
      default: null
    },
    validateur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    etape: {
      type: String,
      enum: ['manager', 'rh', 'rapport'],
      required: true
    },
    decision: {
      type: String,
      enum: ['valide', 'refuse', 'soumis'],
      required: true
    },
    commentaire: {
      type: String,
      trim: true,
      default: ''
    },
    contenuRapport: {
      type: String,
      trim: true,
      default: ''
    }
  },
  { timestamps: true }
);

validationSchema.index({ conge: 1 });
validationSchema.index({ mission: 1 });

module.exports = mongoose.model('Validation', validationSchema);