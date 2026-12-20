import { describe, it, before, after } from 'node:test'
import assert from 'node:assert/strict'
import type { Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { createApp } from '../app.ts'
import type { Coffee } from '../app.ts'

let server: Server
let base: string

before(async () => {
  server = createApp().listen(0)
  await new Promise<void>((resolve) => server.once('listening', resolve))
  base = `http://localhost:${(server.address() as AddressInfo).port}`
})

after(() => {
  server.close()
})

const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

const newCoffee = { name: 'Matcha', price: 75, type: 'frappe', available: true }

describe('GET /coffees', () => {
  it('คืนรายการกาแฟทั้งหมด', async () => {
    const res = await fetch(`${base}/coffees`)
    assert.equal(res.status, 200)
    const data = (await res.json()) as Coffee[]
    assert.equal(data.length, 5)
  })

  it('กรองตาม type ได้', async () => {
    const res = await fetch(`${base}/coffees?type=iced`)
    const data = (await res.json()) as Coffee[]
    assert.ok(data.length > 0)
    assert.ok(data.every((c) => c.type === 'iced'))
  })
})

describe('GET /coffees/:id', () => {
  it('คืนกาแฟตาม id', async () => {
    const res = await fetch(`${base}/coffees/1`)
    assert.equal(res.status, 200)
    const coffee = (await res.json()) as Coffee
    assert.equal(coffee.name, 'Espresso')
  })

  it('คืน 404 เมื่อไม่พบ id', async () => {
    const res = await fetch(`${base}/coffees/999`)
    assert.equal(res.status, 404)
  })

  it('คืน 400 เมื่อ id ไม่ใช่ตัวเลข', async () => {
    const res = await fetch(`${base}/coffees/abc`)
    assert.equal(res.status, 400)
  })
})

describe('POST /coffees', () => {
  it('สร้างกาแฟใหม่ คืน 201 และ id ใหม่', async () => {
    const res = await fetch(`${base}/coffees`, json('POST', newCoffee))
    assert.equal(res.status, 201)
    const created = (await res.json()) as Coffee
    assert.equal(created.name, 'Matcha')
    assert.equal(typeof created.id, 'number')
    assert.equal(res.headers.get('location'), `/coffees/${created.id}`)

    const check = await fetch(`${base}/coffees/${created.id}`)
    assert.equal(check.status, 200)
  })

  it('คืน 400 เมื่อข้อมูลไม่ครบหรือไม่ถูกต้อง', async () => {
    const res = await fetch(`${base}/coffees`, json('POST', { name: '', price: -1 }))
    assert.equal(res.status, 400)
  })
})

describe('PUT /coffees/:id', () => {
  it('แก้ไขกาแฟที่มีอยู่', async () => {
    const res = await fetch(`${base}/coffees/2`, json('PUT', { ...newCoffee, name: 'Iced Latte' }))
    assert.equal(res.status, 200)
    const updated = (await res.json()) as Coffee
    assert.equal(updated.id, 2)
    assert.equal(updated.name, 'Iced Latte')
  })

  it('คืน 404 เมื่อไม่พบ id', async () => {
    const res = await fetch(`${base}/coffees/999`, json('PUT', newCoffee))
    assert.equal(res.status, 404)
  })
})

describe('DELETE /coffees/:id', () => {
  it('ลบแล้วคืน 204 และหลังลบหาไม่เจอ', async () => {
    const res = await fetch(`${base}/coffees/5`, { method: 'DELETE' })
    assert.equal(res.status, 204)
    const check = await fetch(`${base}/coffees/5`)
    assert.equal(check.status, 404)
  })

  it('คืน 404 เมื่อลบ id ที่ไม่มี', async () => {
    const res = await fetch(`${base}/coffees/999`, { method: 'DELETE' })
    assert.equal(res.status, 404)
  })
})
