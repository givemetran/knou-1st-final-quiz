import { getDb } from '../db.js'
import { seed } from './seed.js'

async function main() {
  console.log('📚 study.db 초기화 시작...')
  const db = getDb()
  await seed(db)
  db.close()
  console.log('\n✅ 완료!')
}

main().catch((e) => {
  console.error('Setup 실패:', e)
  process.exit(1)
})
