import type { Coffee } from './coffee.ts'
import { loadMenu } from './load-menu.ts'
import { countByType, listByPriceRange } from './menu-functions.ts'

function show(c: Coffee): string {
  return `#${c.id} ${c.name} (${c.type}) ${c.price} บาท`
}

function message(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

// ===== ส่วนที่ 3 (งาน 2.2 ข้อ 2.5): โหลดจาก JSON =====
console.log('\n===== ส่วนที่ 3: โหลดเมนูจากไฟล์ =====')
try {
  const loaded = await loadMenu('data/menu.json')
  console.log('โหลดได้', loaded.length, 'รายการ')
  console.log('ราคา 60–80 บาท (ถูกไปแพง):')
  for (const c of listByPriceRange(loaded, 60, 80)) console.log('  ' + show(c))
  console.log('จำนวนแต่ละประเภท:', countByType(loaded))
} catch (error) {
  console.log('โหลดไม่สำเร็จ:', message(error))
}
