'use client'

import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Image from 'next/image'

export default function ProductCard({ product, onClick }) {
  const discountedPrice = product.discountPercent > 0 
    ? product.price - (product.price * product.discountPercent / 100)
    : product.price;

  return (
    <motion.div
      whileHover={{ y: -8 }}
      transition={{ type: 'spring', stiffness: 300 }}
    >
      <Card 
        className="cursor-pointer overflow-hidden backdrop-blur-sm bg-white/80 border-gray-200 hover:shadow-2xl transition-shadow duration-300"
        onClick={onClick}
      >
        <CardContent className="p-0">
          <div className="relative aspect-[3/4] overflow-hidden">
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
            />
            
            {product.discountPercent > 0 && (
              <Badge className="absolute top-3 right-3 bg-rose-500 text-white font-bold">
                {product.discountPercent}% OFF
              </Badge>
            )}
            
            {product.stock < 10 && product.stock > 0 && (
              <Badge className="absolute top-3 left-3 bg-amber-500 text-white text-xs">
                Only {product.stock} left
              </Badge>
            )}
            
            {product.stock === 0 && (
              <Badge className="absolute top-3 left-3 bg-gray-500 text-white">
                Out of Stock
              </Badge>
            )}
          </div>
          
          <div className="p-4">
            <Badge className="mb-2 text-xs" variant="outline">
              {product.category}
            </Badge>
            
            <h3 className="font-semibold text-lg mb-2 line-clamp-2">
              {product.name}
            </h3>
            
            <div className="flex items-center gap-2">
              {product.discountPercent > 0 ? (
                <>
                  <span className="text-2xl font-bold text-rose-600">
                    ₹{Math.round(discountedPrice).toLocaleString()}
                  </span>
                  <span className="text-sm text-gray-500 line-through">
                    ₹{product.price.toLocaleString()}
                  </span>
                </>
              ) : (
                <span className="text-2xl font-bold text-gray-900">
                  ₹{product.price.toLocaleString()}
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
