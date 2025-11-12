'use client'

import { MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { motion } from 'framer-motion'

function buildWhatsAppMessage(customerName, customerPhone, items, total) {
  const lines = [
    `Hi Advaya Fashion 👋`,
    customerName ? `Customer: ${customerName}` : '',
    customerPhone ? `Contact: ${customerPhone}` : '',
    ``,
    `I want to order:`
  ];
  
  items.forEach((item, i) => {
    const size = item.size ? ` (${item.size})` : '';
    lines.push(`${i + 1}. ${item.name}${size} - ₹${item.price} x ${item.quantity}`);
  });
  
  lines.push(``);
  lines.push(`Total: ₹${total}`);
  lines.push(``);
  lines.push(`Please confirm availability and payment options. Thanks!`);
  
  return encodeURIComponent(lines.filter(l => l !== null).join('\n'));
}

export default function WhatsAppOrderButton({ 
  customerName = '', 
  customerPhone = '', 
  items = [], 
  total = 0,
  variant = 'default',
  className = ''
}) {
  const handleWhatsAppOrder = () => {
    const message = buildWhatsAppMessage(customerName, customerPhone, items, total);
    const waUrl = `https://wa.me/919972779543?text=${message}`;
    window.open(waUrl, '_blank');
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Button
        onClick={handleWhatsAppOrder}
        className={`bg-green-500 hover:bg-green-600 text-white font-semibold ${className}`}
        size="lg"
      >
        <MessageCircle className="w-5 h-5 mr-2" />
        Order via WhatsApp
      </Button>
    </motion.div>
  );
}
