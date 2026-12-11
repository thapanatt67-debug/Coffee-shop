import { initialMenu } from './coffee.ts'
import type { Coffee } from './coffee.ts'
import { CoffeeMenu } from './coffee-menu.ts'
import {
  addCoffee,
  averagePrice,
  findCoffee,
  listAvailable,
  orderTotal,
  removeCoffee,
} from './menu-functions.ts'

function line(c: Coffee): string {
  const soldOut = c.available ? '' : ' (หมด)'
  return `  ${c.id}. ${c.name.padEnd(10)}  ${c.type.padEnd(6)} ${c.price} บาท${soldOut}`
}

function printList(title: string, list: Coffee[]): void {
  console.log(title)
  for (const c of list) console.log(line(c))
}

function message(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

// สั่งซื้อ: สำเร็จพิมพ์ยอดรวม ไม่สำเร็จพิมพ์เหตุผลจาก Error
function tryOrder(ids: number[], order: (ids: number[]) => number): void {
  const label = `ออร์เดอร์ [${ids.join(', ')}]`
  try {
    console.log(`${label}: ${order(ids)} บาท`)
  } catch (error) {
    console.log(`${label}: ไม่สำเร็จ - ${message(error)}`)
  }
}

const matcha: Coffee = { id: 6, name: 'Matcha', price: 75, type: 'frappe', available: true }

// ===== ส่วนที่ 1: ฟังก์ชัน (ใช้สำเนาของ initialMenu) =====
console.log('===== ส่วนที่ 1: ฟังก์ชัน =====')
const menu: Coffee[] = initialMenu.map((c) => ({ ...c }))

printList('เมนูที่พร้อมขาย:', listAvailable(menu))
console.log('ค้นหา id 2:', findCoffee(menu, 2)?.name ?? 'ไม่พบ')
console.log('ค้นหา id 9:', findCoffee(menu, 9)?.name ?? 'ไม่พบ')
tryOrder([1, 2, 2], (ids) => orderTotal(menu, ids))
tryOrder([3], (ids) => orderTotal(menu, ids))
tryOrder([9], (ids) => orderTotal(menu, ids))

try {
  addCoffee(menu, matcha)
  console.log('เพิ่ม Matcha: สำเร็จ')
} catch (error) {
  console.log(`เพิ่ม Matcha: ไม่สำเร็จ - ${message(error)}`)
}
try {
  addCoffee(menu, { ...matcha })
  console.log('เพิ่ม Matcha ซ้ำ: สำเร็จ')
} catch (error) {
  console.log(`เพิ่ม Matcha ซ้ำ: ไม่สำเร็จ - ${message(error)}`)
}

console.log(`ลบ id 1: ${removeCoffee(menu, 1)} | ลบ id 1 ซ้ำ: ${removeCoffee(menu, 1)}`)
printList('เมนูทั้งหมดหลังเพิ่ม/ลบ:', menu)
console.log(`ราคาเฉลี่ย: ${averagePrice(menu).toFixed(2)} บาท`)

// ===== ส่วนที่ 2: คลาส CoffeeMenu =====
console.log('===== ส่วนที่ 2: คลาส CoffeeMenu =====')
const coffeeMenu = new CoffeeMenu(initialMenu)

printList('เมนูที่พร้อมขาย:', coffeeMenu.listAvailable())
printList('เมนูแบบเย็น:', coffeeMenu.listByType('iced'))
console.log('ค้นหา id 4:', coffeeMenu.findById(4)?.name ?? 'ไม่พบ')
console.log('ค้นหา id 9:', coffeeMenu.findById(9)?.name ?? 'ไม่พบ')
tryOrder([2, 4, 4], (ids) => coffeeMenu.orderTotal(ids))
tryOrder([3, 9], (ids) => coffeeMenu.orderTotal(ids))

try {
  coffeeMenu.add(matcha)
  console.log(`เพิ่ม Matcha: สำเร็จ มี ${coffeeMenu.count} เมนู`)
} catch (error) {
  console.log(`เพิ่ม Matcha: ไม่สำเร็จ - ${message(error)}`)
}
try {
  coffeeMenu.add({ ...matcha })
  console.log(`เพิ่ม Matcha ซ้ำ: สำเร็จ มี ${coffeeMenu.count} เมนู`)
} catch (error) {
  console.log(`เพิ่ม Matcha ซ้ำ: ไม่สำเร็จ - ${message(error)}`)
}

const removed = coffeeMenu.remove(3)
const removedAgain = coffeeMenu.remove(3)
console.log(`ลบ id 3: ${removed} | ลบ id 3 ซ้ำ: ${removedAgain} | เหลือ ${coffeeMenu.count} เมนู`)
console.log(`ราคาเฉลี่ย: ${coffeeMenu.averagePrice().toFixed(2)} บาท`)
console.log(`initialMenu ยังมี ${initialMenu.length} เมนู (ไม่ถูกแก้ไข)`)
