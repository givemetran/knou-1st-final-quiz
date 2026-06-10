import express from 'express'
import path from 'path'
import { PORT, PUBLIC_DIR, IMAGES_DIR } from './config.js'
import subjectsRouter from './routes/subjects.js'
import quizzesRouter from './routes/quizzes.js'
import summariesRouter from './routes/summaries.js'
import statsRouter from './routes/stats.js'
import searchRouter from './routes/search.js'

const app = express()
app.use(express.json())

app.use('/images', express.static(IMAGES_DIR))

app.use('/api/subjects', subjectsRouter)
app.use('/api/quizzes', quizzesRouter)
app.use('/api/summaries', summariesRouter)
app.use('/api/stats', statsRouter)
app.use('/api/search', searchRouter)

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(PUBLIC_DIR))
  app.get('*', (_req, res) => {
    res.sendFile(path.join(PUBLIC_DIR, 'index.html'))
  })
}

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`)
  })
}

export default app
