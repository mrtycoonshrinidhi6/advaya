import { NextResponse } from 'next/server'
import { mapRowsToProducts } from '@/lib/sheetMapper'

const SHEET_ID = process.env.GOOGLE_SHEET_ID
const API_KEY = process.env.GOOGLE_API_KEY
const RANGE = 'Products!A:E'

export async function GET() {
  try {
    if (!SHEET_ID || !API_KEY) {
      console.warn('Google Sheets ID or API key not configured')
      return NextResponse.json({ error: 'Google Sheets not configured' }, { status: 500 })
    }
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${RANGE}?key=${API_KEY}`
    const res = await fetch(url, { next: { revalidate: 60 } })
    const data = await res.json()

    if (!data.values || data.values.length === 0) {
      return NextResponse.json([], { status: 200 })
    }

    const [headers, ...rows] = data.values
    const products = mapRowsToProducts(headers, rows)

    // Return in the simple sheet-shape (product_id, name, price, category, image_url)
    const simple = products.map(p => ({
      product_id: p.id,
      name: p.name,
      price: p.price,
      category: p.category,
      image_url: p.images?.[0] || ''
    }))

    return NextResponse.json(simple, { status: 200 })
  } catch (error) {
    console.error('Error fetching sheet:', error)
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 })
  }
}
