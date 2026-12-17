const jwt = require('jsonwebtoken')
const User = require('../models/user')

const jwtSecret = process.env.JWT_SECRET || 'local-development-secret-change-before-deployment'

const auth = async (req, res, next) => {
  try {
    const authorization = req.header('Authorization')
    if (!authorization || !authorization.startsWith('Bearer ')) {
      throw new Error('Missing bearer token')
    }

    const token = authorization.slice(7).trim()
    if (!token) throw new Error('Missing token')

    const decoded = jwt.verify(token, jwtSecret)
    const user = await User.findOne({ _id: decoded._id, tokens: token })
    if (!user) throw new Error('Token is not active')

    req.user = user
    req.token = token
    next()
  } catch (error) {
    res.status(401).send({ error: 'Please authenticate' })
  }
}

module.exports = auth
