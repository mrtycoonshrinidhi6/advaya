import assert from 'assert'
import { mapRowsToProducts } from '../lib/sheetMapper.js'

;(async () => {
  const headers = ['product_id','name','price','category','image_url']
  const rows = [
    ['p001','Boys Jacket','999','Boys','https://example.com/img1.jpg'],
    ['p002','Women Kurti','1299','Women','https://example.com/img2.jpg']
  ]

  const products = mapRowsToProducts(headers, rows)

  assert.equal(products.length, 2, 'Should map two rows')
  assert.equal(products[0].id, 'p001')
  assert.equal(products[0].name, 'Boys Jacket')
  assert.equal(products[0].price, 999)
  assert.equal(products[0].images[0], 'https://example.com/img1.jpg')

  console.log('✔ sheetMapper test passed')
  process.exit(0)
})()
