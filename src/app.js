const express = require('express')
const connectToDatabase = require('./db/mongoose')
const userRouter = require('./routers/user')
const expenseRouter = require('./routers/expense')

const app = express()
const port = process.env.PORT || 3000

app.use(express.json())
app.use(userRouter)
app.use(expenseRouter)

app.get('/', (req, res) => {
  res.status(200).send({ message: 'Personal Expense Tracker API is running' })
})

async function startServer() {
  try {
    await connectToDatabase()
    app.listen(port, () => console.log(`Server is running at http://localhost:${port}`))
  } catch (error) {
    console.error('Could not connect to MongoDB:', error.message)
    process.exit(1)
  }
}

startServer()
