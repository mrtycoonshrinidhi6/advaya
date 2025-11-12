import { NextResponse } from 'next/server'
import { mapRowsToProducts } from '@/lib/sheetMapper'

const SHEET_ID = process.env.GOOGLE_SHEET_ID
const API_KEY = process.env.GOOGLE_API_KEY
const RANGE = 'Products!A:E'

export async function GET(request, { params }) {
  try {
    if (!SHEET_ID || !API_KEY) {
      console.warn('Google Sheets ID or API key not configured')
      return NextResponse.json({ error: 'Google Sheets not configured' }, { status: 500 })
    }

    const id = params.id

    const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${RANGE}?key=${API_KEY}`
    const res = await fetch(url, { next: { revalidate: 60 } })
    const data = await res.json()

    if (!data.values || data.values.length === 0) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    const [headers, ...rows] = data.values
    const products = mapRowsToProducts(headers, rows)

    const found = products.find(p => p.id === id || p.id === String(id) || p.id === `sheet-${id}`)
    if (!found) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    return NextResponse.json(found, { status: 200 })
  } catch (error) {
    console.error('Error fetching product by id:', error)
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 })
  }
}
