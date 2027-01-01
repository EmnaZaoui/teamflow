const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, 'Le nom est requis'],
      trim: true,
      maxlength: [100, 'Le nom ne peut pas depasser 100 caracteres']
    },
    email: {
      type: String,
      required: [true, "L'email est requis"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email invalide']
    },
    password: {
      type: String,
      required: [true, 'Le mot de passe est requis'],
      minlength: [6, 'Le mot de passe doit contenir au moins 6 caracteres'],
      select: false
    },
    role: {
      type: String,
      enum: ['admin', 'rh', 'manager', 'employe'],
      default: 'employe'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);