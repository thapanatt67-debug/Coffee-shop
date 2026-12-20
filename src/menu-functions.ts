import type { Coffee } from './coffee.ts'

export function listAvailable(menu: Coffee[]): Coffee[] {
  return menu.filter((c) => c.available)
}

export function findCoffee(menu: Coffee[], id: number): Coffee | undefined {
  return menu.find((c) => c.id === id)
}

export function orderTotal(menu: Coffee[], ids: number[]): number {
  let total = 0
  for (const id of ids) {
    const coffee = findCoffee(menu, id)
    if (coffee === undefined) {
      throw new Error(`ไม่มีเมนู id ${id}`)
    }
    if (!coffee.available) {
      throw new Error(`${coffee.name} หมดชั่วคราว`)
    }
    total += coffee.price
  }
  return total
}

export function addCoffee(menu: Coffee[], coffee: Coffee): void {
  if (findCoffee(menu, coffee.id) !== undefined) {
    throw new Error(`id ${coffee.id} ซ้ำ`)
  }
  menu.push(coffee)
}

export function removeCoffee(menu: Coffee[], id: number): boolean {
  const index = menu.findIndex((c) => c.id === id)
  if (index === -1) return false
  menu.splice(index, 1)
  return true
}

export function averagePrice(menu: Coffee[]): number {
  if (menu.length === 0) return 0
  let sum = 0
  for (const c of menu) sum += c.price
  return sum / menu.length
}

// งาน 2.2 ข้อ 2.1: ช่วงราคารวมทั้งสองค่า เรียงถูกไปแพง โดยไม่แก้ menu เดิม
export function listByPriceRange(menu: Coffee[], min: number, max: number): Coffee[] {
  return menu
    .filter((c) => c.price >= min && c.price <= max)
    .sort((a, b) => a.price - b.price)
}

// งาน 2.2 ข้อ 2.2
export function countByType(menu: Coffee[]): { hot: number; iced: number; frappe: number } {
  const result = { hot: 0, iced: 0, frappe: 0 }
  for (const c of menu) {
    result[c.type] += 1
  }
  return result
}
