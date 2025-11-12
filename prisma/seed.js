import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  await prisma.product.deleteMany();

  await prisma.product.createMany({
    data: [
      {
        name: "Elegant Red Dress",
        price: 2499.99,
        category: "Women",
        description: "Stylish red evening dress perfect for parties.",
        image: "/images/red-dress.jpg",
      },
      {
        name: "Classic Blue Denim Jacket",
        price: 1999.99,
        category: "Men",
        description: "Trendy blue denim jacket for casual wear.",
        image: "/images/denim-jacket.jpg",
      },
      {
        name: "Floral Summer Dress",
        price: 1599.99,
        category: "Women",
        description: "Light and breezy floral dress for summer outings.",
        image: "/images/floral-dress.jpg",
      },
      {
        name: "Men’s Cotton White Shirt",
        price: 1299.99,
        category: "Men",
        description: "Comfortable white cotton shirt ideal for all occasions.",
        image: "/images/white-shirt.jpg",
      },
      {
        name: "Kids’ Cartoon T-Shirt",
        price: 799.99,
        category: "Kids",
        description: "Fun cartoon print T-shirt made of soft cotton.",
        image: "/images/kids-shirt.jpg",
      },
      {
        name: "Trendy Handbag",
        price: 1799.99,
        category: "Accessories",
        description: "Stylish leather handbag with plenty of space.",
        image: "/images/handbag.jpg",
      },
    ],
  });

  console.log("✅ Demo products added successfully!");
}

main()
  .catch((e) => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
