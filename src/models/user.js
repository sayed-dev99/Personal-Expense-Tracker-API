const mongoose = require('mongoose')
const validator = require('validator')
const bcryptjs = require('bcryptjs')
const jwt = require('jsonwebtoken')

const jwtSecret = process.env.JWT_SECRET || 'local-development-secret-change-before-deployment'

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    unique: true,
    validate(value) {
      if (!validator.isEmail(value)) {
        throw new Error('Please provide a valid email address')
      }
    }
  },
  password: {
    type: String,
    required: true,
    trim: true,
    minlength: 8,
    validate(value) {
      const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*]).+$/
      if (!strongPassword.test(value)) {
        throw new Error('Password must include uppercase, lowercase, number, and special character (!@#$%^&*)')
      }
    }
  },
  age: {
    type: Number,
    default: 18,
    validate(value) {
      if (value <= 0) throw new Error('Age must be greater than 0')
    }
  },
  monthlyBudget: {
    type: Number,
    default: 0,
    validate(value) {
      if (value < 0) throw new Error('Monthly budget cannot be negative')
    }
  },
  tokens: [{ type: String, required: true }]
})

userSchema.pre('save', async function () {
  if (this.isModified('password')) {
    this.password = await bcryptjs.hash(this.password, 10)
  }
})

userSchema.statics.findByCredentials = async function (email, password) {
  const user = await this.findOne({ email: email.trim().toLowerCase() })
  if (!user || !(await bcryptjs.compare(password, user.password))) {
    throw new Error('Unable to login')
  }
  return user
}

userSchema.methods.generateToken = async function () {
  const token = jwt.sign({ _id: this._id.toString() }, jwtSecret)
  this.tokens = this.tokens.concat(token)
  await this.save()
  return token
}

userSchema.methods.toJSON = function () {
  const userObject = this.toObject()
  delete userObject.password
  delete userObject.tokens
  return userObject
}

module.exports = mongoose.model('User', userSchema)
