import express from 'express'
import type { Express, Request, Response } from 'express'

export type CoffeeType = 'hot' | 'iced' | 'frappe'

export interface Coffee {
  id: number
  name: string
  price: number
  type: CoffeeType
  available: boolean
}

const coffeeTypes: CoffeeType[] = ['hot', 'iced', 'frappe']

function initialMenu(): Coffee[] {
  return [
    { id: 1, name: 'Espresso', price: 50, type: 'hot', available: true },
    { id: 2, name: 'Latte', price: 70, type: 'iced', available: true },
    { id: 3, name: 'Mocha', price: 70, type: 'frappe', available: false },
    { id: 4, name: 'Americano', price: 55, type: 'iced', available: true },
    { id: 5, name: 'Cappuccino', price: 60, type: 'hot', available: true },
  ]
}

type CoffeeInput = Omit<Coffee, 'id'>

// ตรวจ body ที่ส่งมา คืน input ที่ถูกต้อง หรือข้อความ error
function parseCoffeeInput(body: unknown): CoffeeInput | string {
  if (typeof body !== 'object' || body === null) return 'ต้องส่ง JSON body'
  const { name, price, type, available } = body as Record<string, unknown>
  if (typeof name !== 'string' || name.trim() === '') return 'name ต้องเป็นข้อความที่ไม่ว่าง'
  if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
    return 'price ต้องเป็นตัวเลขตั้งแต่ 0 ขึ้นไป'
  }
  if (typeof type !== 'string' || !coffeeTypes.includes(type as CoffeeType)) {
    return `type ต้องเป็น ${coffeeTypes.join(' | ')}`
  }
  if (typeof available !== 'boolean') return 'available ต้องเป็น true หรือ false'
  return { name: name.trim(), price, type: type as CoffeeType, available }
}

function parseId(req: Request): number | undefined {
  const id = Number(req.params.id)
  return Number.isInteger(id) && id > 0 ? id : undefined
}

// สร้างแอปใหม่พร้อมข้อมูลเริ่มต้นทุกครั้ง (เทสต์จึงไม่กระทบกัน)
export function createApp(): Express {
  const app = express()
  app.use(express.json())

  const coffees: Coffee[] = initialMenu()
  let nextId = Math.max(...coffees.map((c) => c.id)) + 1

  const notFound = (res: Response, id: number) =>
    res.status(404).json({ error: `ไม่พบกาแฟ id ${id}` })

  app.get('/coffees', (req, res) => {
    const { type } = req.query
    if (typeof type === 'string') {
      res.json(coffees.filter((c) => c.type === type))
      return
    }
    res.json(coffees)
  })

  app.get('/coffees/:id', (req, res) => {
    const id = parseId(req)
    if (id === undefined) {
      res.status(400).json({ error: 'id ต้องเป็นจำนวนเต็มบวก' })
      return
    }
    const coffee = coffees.find((c) => c.id === id)
    if (coffee === undefined) {
      notFound(res, id)
      return
    }
    res.json(coffee)
  })

  app.post('/coffees', (req, res) => {
    const input = parseCoffeeInput(req.body)
    if (typeof input === 'string') {
      res.status(400).json({ error: input })
      return
    }
    const coffee: Coffee = { id: nextId++, ...input }
    coffees.push(coffee)
    res.status(201).location(`/coffees/${coffee.id}`).json(coffee)
  })

  app.put('/coffees/:id', (req, res) => {
    const id = parseId(req)
    if (id === undefined) {
      res.status(400).json({ error: 'id ต้องเป็นจำนวนเต็มบวก' })
      return
    }
    const index = coffees.findIndex((c) => c.id === id)
    if (index === -1) {
      notFound(res, id)
      return
    }
    const input = parseCoffeeInput(req.body)
    if (typeof input === 'string') {
      res.status(400).json({ error: input })
      return
    }
    const updated: Coffee = { id, ...input }
    coffees[index] = updated
    res.json(updated)
  })

  app.delete('/coffees/:id', (req, res) => {
    const id = parseId(req)
    if (id === undefined) {
      res.status(400).json({ error: 'id ต้องเป็นจำนวนเต็มบวก' })
      return
    }
    const index = coffees.findIndex((c) => c.id === id)
    if (index === -1) {
      notFound(res, id)
      return
    }
    coffees.splice(index, 1)
    res.status(204).end()
  })

  return app
}
