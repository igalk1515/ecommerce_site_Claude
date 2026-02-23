import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const u = (id) =>
  `https://images.unsplash.com/photo-${id}?w=600&h=600&fit=crop&q=80`;

const SLUG_IMAGES = {
  'adidas-training-shirt-men':   [u('1571019613454-1cb2f99b2d8b'), u('1539186607619-df476afe6ff1')],
  'nike-running-pants-men':      [u('1520639888713-7851133b1ed0'), u('1483721310020-03d7d3e07d79')],
  'puma-gym-tank-men':           [u('1583454110551-21f2fa2afe61'), u('1571019613454-1cb2f99b2d8b')],
  'ua-running-sweatshirt-men':   [u('1515886657613-9f3515b0c78f'), u('1519731347035-aaaa1595c891')],
  'nb-shorts-men':               [u('1549298916-b41d501d3772'), u('1520639888713-7851133b1ed0')],
  'adidas-yoga-top-women':       [u('1518611012118-696072aa579a'), u('1506629082955-511b1aa562c8')],
  'nike-sport-leggings-women':   [u('1506629082955-511b1aa562c8'), u('1518611012118-696072aa579a')],
  'ua-sports-bra-women':         [u('1515404929035-3875b16289d9'), u('1518611012118-696072aa579a')],
  'puma-tracksuit-kids':         [u('1461897804950-c2dcba12b7ef'), u('1555274175-6cbf6f3b137b')],
  'adidas-running-shoes-kids':   [u('1555274175-6cbf6f3b137b'), u('1461897804950-c2dcba12b7ef')],
  'nike-air-zoom-men':           [u('1542291026-7eec264c27ff'), u('1491553895911-0055eca6402d')],
  'nb-walking-shoes-women':      [u('1465453869723-2c85bfd93b6f'), u('1491553895911-0055eca6402d')],
  'reebok-basketball-men':       [u('1552346154-21d32810aba3'), u('1516478177764-9fe5bd7e9717')],
  'adidas-crosstraining-women':  [u('1595950653106-6c9ebd614d3a'), u('1542291026-7eec264c27ff')],
  'ua-trail-running-men':        [u('1554068865-4a89bbe6d8ba'), u('1542291026-7eec264c27ff')],
  'puma-running-shorts-women':   [u('1523987355823-35bb4a7f80cf'), u('1518611012118-696072aa579a')],
  'reebok-hoodie-women':         [u('1519731347035-aaaa1595c891'), u('1515886657613-9f3515b0c78f')],
  'nike-jump-rope-kids':         [u('1534438327276-14e5300c3a48'), u('1461897804950-c2dcba12b7ef')],
  'nb-sport-jacket-men':         [u('1551698618-3b659e2b6392'), u('1515886657613-9f3515b0c78f')],
  'reebok-classic-men':          [u('1465453869723-2c85bfd93b6f'), u('1516478177764-9fe5bd7e9717')],
};

const products = await prisma.product.findMany({
  include: { images: { orderBy: { position: 'asc' } } },
});

let updated = 0;
for (const product of products) {
  const urls = SLUG_IMAGES[product.slug];
  if (!urls) { console.log('⚠️  No image map for:', product.slug); continue; }
  for (const img of product.images) {
    const newUrl = urls[img.position] ?? urls[0];
    await prisma.productImage.update({
      where: { id: img.id },
      data: {
        publicUrl: newUrl,
        storagePath: `seed/${product.slug}-${img.position}.jpg`,
      },
    });
    updated++;
  }
  console.log('✅', product.slug);
}

console.log(`\n🎉 Updated ${updated} images to Unsplash URLs`);
await prisma.$disconnect();
