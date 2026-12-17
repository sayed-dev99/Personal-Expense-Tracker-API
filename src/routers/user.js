const express = require('express')
const User = require('../models/user')
const Expense = require('../models/expense')
const auth = require('../middleware/auth')

// Router configuration
const router = express.Router()
const allowedProfileUpdates = ['username', 'age', 'monthlyBudget', 'password']

// User registration and login
router.post('/users', async (req, res) => {
  try {
    const user = new User(req.body)
    await user.save()
    const token = await user.generateToken()
    res.status(201).send({ user, token })
  } catch (error) {
    res.status(400).send({ error: error.message })
  }
})

router.post('/login', async (req, res) => {
  try {
    const user = await User.findByCredentials(req.body.email || '', req.body.password || '')
    const token = await user.generateToken()
    res.status(200).send({ user, token })
  } catch (error) {
    res.status(400).send({ error: error.message })
  }
})



// Profile management
router.get('/profile', auth, (req, res) => {
  res.status(200).send(req.user)
})

router.patch('/profile', auth, async (req, res) => {
  const updates = Object.keys(req.body)
  const isAllowed = updates.length > 0 && updates.every((field) => allowedProfileUpdates.includes(field))
  if (!isAllowed) {
    return res.status(400).send({ error: 'Invalid update. Allowed fields: username, age, monthlyBudget, password' })
  }

  try {
    updates.forEach((field) => { req.user[field] = req.body[field] })
    await req.user.save()
    res.status(200).send(req.user)
  } catch (error) {
    res.status(400).send({ error: error.message })
  }
})

router.delete('/profile', auth, async (req, res) => {
  try {
    await Expense.deleteMany({ owner: req.user._id })
    await req.user.deleteOne()
    res.status(200).send({ message: 'User account deleted' })
  } catch (error) {
    res.status(500).send({ error: error.message })
  }
})



// Session management
router.delete('/logout', auth, async (req, res) => {
  try {
    req.user.tokens = req.user.tokens.filter((token) => token !== req.token)
    await req.user.save()
    res.status(200).send({ message: 'Logged out from this session' })
  } catch (error) {
    res.status(500).send({ error: error.message })
  }
})

router.delete('/logoutAll', auth, async (req, res) => {
  try {
    req.user.tokens = []
    await req.user.save()
    res.status(200).send({ message: 'Logged out from all sessions' })
  } catch (error) {
    res.status(500).send({ error: error.message })
  }
})




module.exports = router