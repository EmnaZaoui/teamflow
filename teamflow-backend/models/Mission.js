const mongoose = require('mongoose');

const missionSchema = new mongoose.Schema(
  {
    titre: {
      type: String,
      required: [true, 'Le titre est requis'],
      trim: true,
      maxlength: [150, 'Le titre ne peut pas depasser 150 caracteres']
    },
    description: {
      type: String,
      trim: true,
      default: ''
    },
    lieu: {
      type: String,
      trim: true,
      default: ''
    },
    dateDebut: {
      type: Date,
      required: [true, 'La date de debut est requise']
    },
    dateFin: {
      type: Date,
      required: [true, 'La date de fin est requise']
    },
    budget: {
      type: Number,
      default: 0,
      min: [0, 'Le budget ne peut pas etre negatif']
    },
    employes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    managers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    statut: {
      type: String,
      enum: ['planifiee', 'en_cours', 'terminee', 'annulee'],
      default: 'planifiee'
    }
  },
  { timestamps: true }
);

missionSchema.index({ employes: 1 });
missionSchema.index({ managers: 1 });

module.exports = mongoose.model('Mission', missionSchema);