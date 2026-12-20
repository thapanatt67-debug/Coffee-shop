import { readFile } from 'node:fs/promises'
import type { Coffee } from './coffee.ts'

export function isCoffee(value: unknown): value is Coffee {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value && typeof value.id === 'number' &&
    'name' in value && typeof value.name === 'string' &&
    'price' in value && typeof value.price === 'number' &&
    'type' in value &&
    (value.type === 'hot' || value.type === 'iced' || value.type === 'frappe') &&
    'available' in value && typeof value.available === 'boolean'
  )
}

export async function loadMenu(path: string): Promise<Coffee[]> {
  const text = await readFile(path, 'utf-8')
  const data: unknown = JSON.parse(text)
  if (!Array.isArray(data)) {
    throw new Error(`${path}: ข้อมูลต้องเป็นตัวแปรชุด (array)`)
  }
  const result: Coffee[] = []
  data.forEach((item: unknown, index: number) => {
    if (isCoffee(item)) {
      result.push(item)
    } else {
      console.warn(`คำเตือน: รายการที่ ${index} ไม่ผ่านการตรวจ:`, item)
    }
  })
  return result
}
