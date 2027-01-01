const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    poste: {
      type: String,
      trim: true,
      default: ''
    },
    departement: {
      type: String,
      trim: true,
      default: ''
    },
    soldeConges: {
      type: Number,
      default: 30,
      min: [0, 'Le solde de conges ne peut pas etre negatif']
    },
    dateEmbauche: {
      type: Date,
      default: Date.now
    },
    telephone: {
      type: String,
      trim: true,
      default: ''
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Profile', profileSchema);