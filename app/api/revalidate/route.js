import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'

// POST to this endpoint (with secret) to trigger on-demand revalidation
export async function POST(request) {
  try {
    const secretHeader = request.headers.get('x-revalidate-secret')
    const url = new URL(request.url)
    const secretQuery = url.searchParams.get('secret')
    const secret = secretHeader || secretQuery

    if (!secret || secret !== process.env.REVALIDATE_SECRET) {
      return NextResponse.json({ message: 'Invalid or missing secret' }, { status: 401 })
    }

    // Revalidate the main app page(s) so the new sheet data shows up instantly
    try {
      revalidatePath('/')
      // revalidate other paths if needed, e.g., product listing routes
      // revalidatePath('/shop')
    } catch (err) {
      console.error('Revalidation error:', err)
      return NextResponse.json({ revalidated: false, error: String(err) }, { status: 500 })
    }

    return NextResponse.json({ revalidated: true })
  } catch (error) {
    console.error('Error in revalidate endpoint:', error)
    return NextResponse.json({ revalidated: false, error: String(error) }, { status: 500 })
  }
}
