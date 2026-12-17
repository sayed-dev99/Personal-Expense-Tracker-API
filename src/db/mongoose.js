const mongoose = require('mongoose')

const mongoUrl = process.env.MONGODB_URL || 'mongodb://127.0.0.1:27017/expense-tracker'

async function connectToDatabase() {
  await mongoose.connect(mongoUrl)
  console.log(`Connected to MongoDB: ${mongoose.connection.name}`)
}

module.exports = connectToDatabase
