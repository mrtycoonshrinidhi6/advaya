"use client";
import { motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useState } from "react";

const slides = [
  {
    src: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f",
    text: "Elevate Your Style",
  },
  {
    src: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab",
    text: "Confidence in Every Outfit",
  },
  {
    src: "https://images.unsplash.com/photo-1517841905240-472988babdf9",
    text: "Adorable Comfort for Kids",
  },
  {
    src: "https://images.unsplash.com/photo-1552374196-c4e7ffc6e126",
    text: "Own the Streets in Style",
  },
  {
    src: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c",
    text: "Luxury Meets Comfort",
  },
];

export default function HomeCarousel() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-full h-[90vh] overflow-hidden">
      {slides.map((slide, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0 }}
          animate={{ opacity: i === index ? 1 : 0 }}
          transition={{ duration: 1 }}
          className="absolute inset-0"
        >
          <Image
            src={slide.src}
            alt={slide.text}
            fill
            priority={i === 0}
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <h1 className="text-white text-4xl md:text-6xl font-bold text-center px-4 drop-shadow-lg">
              {slide.text}
            </h1>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
