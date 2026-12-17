const express = require('express')
const mongoose = require('mongoose')
const Expense = require('../models/expense')
const auth = require('../middleware/auth')

const router = express.Router()
const allowedExpenseFields = ['title', 'amount', 'category', 'notes', 'isPaid']

router.post('/expenses', auth, async (req, res) => {
  try {
    const expense = new Expense({ ...req.body, owner: req.user._id })
    await expense.save()
    res.status(201).send(expense)
  } catch (error) {
    res.status(400).send({ error: error.message })
  }
})

router.get('/expenses', auth, async (req, res) => {
  try {
    const expenses = await Expense.find({ owner: req.user._id })
    res.status(200).send(expenses)
  } catch (error) {
    res.status(500).send({ error: error.message })
  }
})

router.get('/expenses/:id', auth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).send({ error: 'Expense not found' })
    }
    const expense = await Expense.findOne({ _id: req.params.id, owner: req.user._id })
    if (!expense) return res.status(404).send({ error: 'Expense not found' })
    res.status(200).send(expense)
  } catch (error) {
    res.status(500).send({ error: error.message })
  }
})

router.patch('/expenses/:id', auth, async (req, res) => {
  const updates = Object.keys(req.body)
  const isAllowed = updates.length > 0 && updates.every((field) => allowedExpenseFields.includes(field))
  if (!isAllowed) {
    return res.status(400).send({ error: 'Invalid update. Allowed fields: title, amount, category, notes, isPaid' })
  }

  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).send({ error: 'Expense not found' })
    }
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      req.body,
      { new: true, runValidators: true }
    )
    if (!expense) return res.status(404).send({ error: 'Expense not found' })
    res.status(200).send(expense)
  } catch (error) {
    res.status(400).send({ error: error.message })
  }
})

router.delete('/expenses/:id', auth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).send({ error: 'Expense not found' })
    }
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, owner: req.user._id })
    if (!expense) return res.status(404).send({ error: 'Expense not found' })
    res.status(200).send(expense)
  } catch (error) {
    res.status(500).send({ error: error.message })
  }
})

module.exports = router
