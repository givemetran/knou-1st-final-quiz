import path from 'path'
import os from 'os'

export const STUDY_ROOT = path.resolve(process.cwd())
export const DB_PATH = process.env.TEST_DB_PATH || path.join(STUDY_ROOT, 'study.db')
export const PORT = process.env.NODE_ENV === 'production' ? 3000 : 3001
export const PUBLIC_DIR = path.join(os.homedir(), 'bangtong-dist')
export const IMAGES_DIR = path.join(STUDY_ROOT, 'public', 'images')
