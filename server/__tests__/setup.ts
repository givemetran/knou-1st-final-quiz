import path from 'path'
process.env.TEST_DB_PATH = path.join(process.cwd(), 'test.db')
process.env.NODE_ENV = 'test'
