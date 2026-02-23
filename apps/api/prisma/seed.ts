import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

// Curated Unsplash sports photos (free, no API key needed)
const u = (photoId: string) =>
  `https://images.unsplash.com/photo-${photoId}?w=600&h=600&fit=crop&q=80`;

// Sports image library — each key maps to [main, secondary] URLs
const IMAGES = {
  // ── Shoes ────────────────────────────────────────────────────────────────
  shoe_nike_running:   [u('1542291026-7eec264c27ff'), u('1491553895911-0055eca6402d')],
  shoe_nb_walking:     [u('1465453869723-2c85bfd93b6f'), u('1491553895911-0055eca6402d')],
  shoe_reebok_basket:  [u('1552346154-21d32810aba3'), u('1516478177764-9fe5bd7e9717')],
  shoe_adidas_cross:   [u('1595950653106-6c9ebd614d3a'), u('1542291026-7eec264c27ff')],
  shoe_ua_trail:       [u('1554068865-4a89bbe6d8ba'), u('1542291026-7eec264c27ff')],
  shoe_reebok_classic: [u('1465453869723-2c85bfd93b6f'), u('1516478177764-9fe5bd7e9717')],
  shoe_kids:           [u('1555274175-6cbf6f3b137b'), u('1461897804950-c2dcba12b7ef')],
  // ── Men's apparel ─────────────────────────────────────────────────────────
  men_training_shirt:  [u('1571019613454-1cb2f99b2d8b'), u('1539186607619-df476afe6ff1')],
  men_running_pants:   [u('1520639888713-7851133b1ed0'), u('1483721310020-03d7d3e07d79')],
  men_gym_tank:        [u('1583454110551-21f2fa2afe61'), u('1571019613454-1cb2f99b2d8b')],
  men_sweatshirt:      [u('1515886657613-9f3515b0c78f'), u('1519731347035-aaaa1595c891')],
  men_shorts:          [u('1549298916-b41d501d3772'), u('1520639888713-7851133b1ed0')],
  men_jacket:          [u('1551698618-3b659e2b6392'), u('1515886657613-9f3515b0c78f')],
  // ── Women's apparel ───────────────────────────────────────────────────────
  women_yoga_top:      [u('1518611012118-696072aa579a'), u('1506629082955-511b1aa562c8')],
  women_leggings:      [u('1506629082955-511b1aa562c8'), u('1518611012118-696072aa579a')],
  women_sports_bra:    [u('1515404929035-3875b16289d9'), u('1518611012118-696072aa579a')],
  women_shorts:        [u('1523987355823-35bb4a7f80cf'), u('1518611012118-696072aa579a')],
  women_hoodie:        [u('1519731347035-aaaa1595c891'), u('1515886657613-9f3515b0c78f')],
  // ── Kids ─────────────────────────────────────────────────────────────────
  kids_tracksuit:      [u('1461897804950-c2dcba12b7ef'), u('1555274175-6cbf6f3b137b')],
  kids_jump_rope:      [u('1534438327276-14e5300c3a48'), u('1461897804950-c2dcba12b7ef')],
};

// Category banner images
const CAT_IMAGES = {
  men:   u('1571019613454-1cb2f99b2d8b'),
  women: u('1518611012118-696072aa579a'),
  kids:  u('1461897804950-c2dcba12b7ef'),
  shoes: u('1542291026-7eec264c27ff'),
};

async function main() {
  console.log('🌱 Starting seed...');

  // ─── Admin User ─────────────────────────────────────────────────────────
  const adminEmail = 'admin@zolsport.co.il';
  const adminPassword = 'Admin123!';
  const passwordHash = await argon2.hash(adminPassword);

  const admin = await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: { email: adminEmail, passwordHash, name: 'מנהל ראשי' },
  });
  console.log('✅ Admin user created:', admin.email);

  // ─── Shipping Settings ────────────────────────────────────────────────────
  const existingSettings = await prisma.shippingSettings.findFirst();
  if (!existingSettings) {
    await prisma.shippingSettings.create({
      data: {
        pickupEnabled: true,
        pickupAddress: 'רחוב הספורט 1, תל אביב',
        deliveryPrice: 2900,
        freeShippingThreshold: 30000,
        slaText: '3-5 ימי עסקים',
      },
    });
    console.log('✅ Shipping settings created');
  }

  // ─── Categories ───────────────────────────────────────────────────────────
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'bnei-gvarim' },
      update: {},
      create: { name: 'בגדי גברים', slug: 'bnei-gvarim', imageUrl: CAT_IMAGES.men, position: 1 },
    }),
    prisma.category.upsert({
      where: { slug: 'nashim' },
      update: {},
      create: { name: 'בגדי נשים', slug: 'nashim', imageUrl: CAT_IMAGES.women, position: 2 },
    }),
    prisma.category.upsert({
      where: { slug: 'yeladim' },
      update: {},
      create: { name: 'בגדי ילדים', slug: 'yeladim', imageUrl: CAT_IMAGES.kids, position: 3 },
    }),
    prisma.category.upsert({
      where: { slug: 'naalayim' },
      update: {},
      create: { name: 'נעליים', slug: 'naalayim', imageUrl: CAT_IMAGES.shoes, position: 4 },
    }),
  ]);
  console.log('✅ Categories created:', categories.length);

  // ─── Brands ───────────────────────────────────────────────────────────────
  const brands = await Promise.all([
    prisma.brand.upsert({ where: { slug: 'adidas' },       update: {}, create: { name: 'Adidas',       slug: 'adidas',       logoUrl: IMAGES.shoe_adidas_cross[0] } }),
    prisma.brand.upsert({ where: { slug: 'nike' },         update: {}, create: { name: 'Nike',         slug: 'nike',         logoUrl: IMAGES.shoe_nike_running[0] } }),
    prisma.brand.upsert({ where: { slug: 'puma' },         update: {}, create: { name: 'Puma',         slug: 'puma',         logoUrl: IMAGES.men_gym_tank[0] } }),
    prisma.brand.upsert({ where: { slug: 'under-armour' }, update: {}, create: { name: 'Under Armour', slug: 'under-armour', logoUrl: IMAGES.men_sweatshirt[0] } }),
    prisma.brand.upsert({ where: { slug: 'new-balance' },  update: {}, create: { name: 'New Balance',  slug: 'new-balance',  logoUrl: IMAGES.shoe_nb_walking[0] } }),
    prisma.brand.upsert({ where: { slug: 'reebok' },       update: {}, create: { name: 'Reebok',       slug: 'reebok',       logoUrl: IMAGES.shoe_reebok_classic[0] } }),
  ]);
  console.log('✅ Brands created:', brands.length);

  const [catMen, catWomen, catKids, catShoes] = categories;
  const [adidas, nike, puma, ua, nb, reebok] = brands;

  // ─── Products ─────────────────────────────────────────────────────────────
  const productsData = [
    // ── Men's clothing ────────────────────────────────────────────────────
    {
      name: 'חולצת אימון גברים אדידס',
      slug: 'adidas-training-shirt-men',
      description: 'חולצת אימון קלה ונושמת לגברים. מושלמת לחדר כושר ואימונים מאומצים.',
      categoryId: catMen.id, brandId: adidas.id,
      imageUrls: IMAGES.men_training_shirt,
      variants: [
        { size: 'S',  color: 'שחור', sku: 'ATS-M-S-BLK',  price: 14900, stock: 15 },
        { size: 'M',  color: 'שחור', sku: 'ATS-M-M-BLK',  price: 14900, stock: 20 },
        { size: 'L',  color: 'שחור', sku: 'ATS-M-L-BLK',  price: 14900, stock: 18 },
        { size: 'XL', color: 'שחור', sku: 'ATS-M-XL-BLK', price: 14900, stock: 10 },
        { size: 'M',  color: 'לבן',  sku: 'ATS-M-M-WHT',  price: 14900, compareAtPrice: 18900, stock: 25 },
        { size: 'L',  color: 'לבן',  sku: 'ATS-M-L-WHT',  price: 14900, compareAtPrice: 18900, stock: 12 },
      ],
    },
    {
      name: 'מכנסי ריצה גברים נייקי',
      slug: 'nike-running-pants-men',
      description: 'מכנסי ריצה עם טכנולוגיית Dri-FIT לניהול לחות מיטבי.',
      categoryId: catMen.id, brandId: nike.id,
      imageUrls: IMAGES.men_running_pants,
      variants: [
        { size: 'S', color: 'כחול נייבי', sku: 'NRP-M-S-NVY', price: 19900, stock: 8 },
        { size: 'M', color: 'כחול נייבי', sku: 'NRP-M-M-NVY', price: 19900, stock: 15 },
        { size: 'L', color: 'כחול נייבי', sku: 'NRP-M-L-NVY', price: 19900, stock: 20 },
        { size: 'M', color: 'אפור',       sku: 'NRP-M-M-GRY', price: 19900, stock: 10 },
      ],
    },
    {
      name: 'גופיית כושר גברים פומה',
      slug: 'puma-gym-tank-men',
      description: 'גופייה בגזרה מחמיאה לחדר הכושר עם בד ספורטיבי יבש מהר.',
      categoryId: catMen.id, brandId: puma.id,
      imageUrls: IMAGES.men_gym_tank,
      variants: [
        { size: 'M',  color: 'אדום', sku: 'PGT-M-M-RED',  price: 9900, stock: 30 },
        { size: 'L',  color: 'אדום', sku: 'PGT-M-L-RED',  price: 9900, stock: 22 },
        { size: 'XL', color: 'אדום', sku: 'PGT-M-XL-RED', price: 9900, stock: 15 },
        { size: 'M',  color: 'שחור', sku: 'PGT-M-M-BLK',  price: 9900, compareAtPrice: 12900, stock: 18 },
      ],
    },
    {
      name: 'סווטשירט ריצה גברים Under Armour',
      slug: 'ua-running-sweatshirt-men',
      description: 'סווטשירט חם ומאפשר תנועה חופשית לריצות בחוץ בעונות מעבר.',
      categoryId: catMen.id, brandId: ua.id,
      imageUrls: IMAGES.men_sweatshirt,
      variants: [
        { size: 'S',  color: 'ירוק זית', sku: 'UAS-M-S-OLV',  price: 24900, stock: 6 },
        { size: 'M',  color: 'ירוק זית', sku: 'UAS-M-M-OLV',  price: 24900, stock: 14 },
        { size: 'L',  color: 'ירוק זית', sku: 'UAS-M-L-OLV',  price: 24900, stock: 9 },
        { size: 'XL', color: 'שחור',     sku: 'UAS-M-XL-BLK', price: 24900, stock: 5 },
      ],
    },
    {
      name: 'מכנסי טרנינג קצרים גברים New Balance',
      slug: 'nb-shorts-men',
      description: 'מכנסיים קצרים נוחים וקלים לאימון ולאורח חיים פעיל.',
      categoryId: catMen.id, brandId: nb.id,
      imageUrls: IMAGES.men_shorts,
      variants: [
        { size: 'S', color: 'שחור', sku: 'NBS-M-S-BLK', price: 12900, stock: 20 },
        { size: 'M', color: 'שחור', sku: 'NBS-M-M-BLK', price: 12900, stock: 25 },
        { size: 'L', color: 'שחור', sku: 'NBS-M-L-BLK', price: 12900, stock: 18 },
        { size: 'M', color: 'כחול', sku: 'NBS-M-M-BLU', price: 12900, compareAtPrice: 15900, stock: 12 },
      ],
    },
    // ── Women's clothing ──────────────────────────────────────────────────
    {
      name: 'חולצת יוגה נשים אדידס',
      slug: 'adidas-yoga-top-women',
      description: 'חולצה גמישה וסופגת לשיעורי יוגה ופילאטיס.',
      categoryId: catWomen.id, brandId: adidas.id,
      imageUrls: IMAGES.women_yoga_top,
      variants: [
        { size: 'XS', color: 'סגול', sku: 'AYT-W-XS-PRP', price: 11900, stock: 12 },
        { size: 'S',  color: 'סגול', sku: 'AYT-W-S-PRP',  price: 11900, stock: 18 },
        { size: 'M',  color: 'סגול', sku: 'AYT-W-M-PRP',  price: 11900, stock: 15 },
        { size: 'S',  color: 'ורוד', sku: 'AYT-W-S-PNK',  price: 11900, compareAtPrice: 14900, stock: 20 },
        { size: 'M',  color: 'ורוד', sku: 'AYT-W-M-PNK',  price: 11900, compareAtPrice: 14900, stock: 15 },
      ],
    },
    {
      name: 'לגינס ספורט נשים נייקי',
      slug: 'nike-sport-leggings-women',
      description: 'לגינס ספורט גבוה מותן עם כיסים, מושלמות לחדר כושר וסטודיו.',
      categoryId: catWomen.id, brandId: nike.id,
      imageUrls: IMAGES.women_leggings,
      variants: [
        { size: 'XS', color: 'שחור',  sku: 'NSL-W-XS-BLK', price: 22900, stock: 20 },
        { size: 'S',  color: 'שחור',  sku: 'NSL-W-S-BLK',  price: 22900, stock: 30 },
        { size: 'M',  color: 'שחור',  sku: 'NSL-W-M-BLK',  price: 22900, stock: 25 },
        { size: 'L',  color: 'שחור',  sku: 'NSL-W-L-BLK',  price: 22900, stock: 15 },
        { size: 'S',  color: 'בורדו', sku: 'NSL-W-S-BRD',  price: 22900, stock: 10 },
      ],
    },
    {
      name: 'חזיית ספורט נשים Under Armour',
      slug: 'ua-sports-bra-women',
      description: 'תמיכה גבוהה לאימונים אינטנסיביים, עם גב מעוצב וחומרים נושמים.',
      categoryId: catWomen.id, brandId: ua.id,
      imageUrls: IMAGES.women_sports_bra,
      variants: [
        { size: 'S', color: 'שחור',   sku: 'UASB-W-S-BLK', price: 14900, stock: 15 },
        { size: 'M', color: 'שחור',   sku: 'UASB-W-M-BLK', price: 14900, stock: 20 },
        { size: 'L', color: 'שחור',   sku: 'UASB-W-L-BLK', price: 14900, stock: 10 },
        { size: 'M', color: 'טורקיז', sku: 'UASB-W-M-TRQ', price: 14900, compareAtPrice: 17900, stock: 8 },
      ],
    },
    // ── Kids ──────────────────────────────────────────────────────────────
    {
      name: 'חליפת ספורט ילדים פומה',
      slug: 'puma-tracksuit-kids',
      description: 'חליפת ספורט נוחה ועמידה לילדים פעילים. זמינה במגוון מידות.',
      categoryId: catKids.id, brandId: puma.id,
      imageUrls: IMAGES.kids_tracksuit,
      variants: [
        { size: '128', color: 'כחול', sku: 'PTS-K-128-BLU', price: 18900, stock: 8 },
        { size: '140', color: 'כחול', sku: 'PTS-K-140-BLU', price: 18900, stock: 10 },
        { size: '152', color: 'כחול', sku: 'PTS-K-152-BLU', price: 18900, stock: 12 },
        { size: '164', color: 'כחול', sku: 'PTS-K-164-BLU', price: 18900, stock: 6 },
        { size: '140', color: 'ירוק', sku: 'PTS-K-140-GRN', price: 18900, stock: 8 },
      ],
    },
    {
      name: 'נעלי ריצה ילדים אדידס',
      slug: 'adidas-running-shoes-kids',
      description: 'נעלי ריצה קלות ונוחות לילדים עם סוליית ריפוד מתקדמת.',
      categoryId: catKids.id, brandId: adidas.id,
      imageUrls: IMAGES.shoe_kids,
      variants: [
        { size: '30', color: 'לבן',  sku: 'ARS-K-30-WHT', price: 24900, stock: 5 },
        { size: '32', color: 'לבן',  sku: 'ARS-K-32-WHT', price: 24900, stock: 8 },
        { size: '34', color: 'לבן',  sku: 'ARS-K-34-WHT', price: 24900, stock: 10 },
        { size: '36', color: 'לבן',  sku: 'ARS-K-36-WHT', price: 24900, stock: 7 },
        { size: '34', color: 'שחור', sku: 'ARS-K-34-BLK', price: 24900, compareAtPrice: 28900, stock: 6 },
      ],
    },
    // ── Shoes ─────────────────────────────────────────────────────────────
    {
      name: 'נעלי ריצה גברים נייקי Air Zoom',
      slug: 'nike-air-zoom-men',
      description: 'נעלי ריצה מקצועיות עם טכנולוגיית Air Zoom לתמיכה ונוחות מרבית.',
      categoryId: catShoes.id, brandId: nike.id,
      imageUrls: IMAGES.shoe_nike_running,
      variants: [
        { size: '40', color: 'שחור/לבן', sku: 'NAZ-M-40-BW',  price: 59900, stock: 5 },
        { size: '41', color: 'שחור/לבן', sku: 'NAZ-M-41-BW',  price: 59900, stock: 8 },
        { size: '42', color: 'שחור/לבן', sku: 'NAZ-M-42-BW',  price: 59900, stock: 12 },
        { size: '43', color: 'שחור/לבן', sku: 'NAZ-M-43-BW',  price: 59900, stock: 10 },
        { size: '44', color: 'שחור/לבן', sku: 'NAZ-M-44-BW',  price: 59900, stock: 6 },
        { size: '42', color: 'כחול/לבן', sku: 'NAZ-M-42-BLW', price: 59900, compareAtPrice: 69900, stock: 8 },
      ],
    },
    {
      name: 'נעלי הליכה נשים New Balance',
      slug: 'nb-walking-shoes-women',
      description: 'נעלי הליכה נוחות לשימוש יומיומי ואימוני הליכה, עם תמיכה מעולה.',
      categoryId: catShoes.id, brandId: nb.id,
      imageUrls: IMAGES.shoe_nb_walking,
      variants: [
        { size: '36', color: 'לבן',  sku: 'NBW-W-36-WHT', price: 44900, stock: 8 },
        { size: '37', color: 'לבן',  sku: 'NBW-W-37-WHT', price: 44900, stock: 12 },
        { size: '38', color: 'לבן',  sku: 'NBW-W-38-WHT', price: 44900, stock: 15 },
        { size: '39', color: 'לבן',  sku: 'NBW-W-39-WHT', price: 44900, stock: 10 },
        { size: '38', color: 'אפור', sku: 'NBW-W-38-GRY', price: 44900, compareAtPrice: 52900, stock: 9 },
      ],
    },
    {
      name: 'נעלי כדורסל גברים Reebok',
      slug: 'reebok-basketball-men',
      description: 'נעלי כדורסל מקצועיות עם בטנת קרסול גבוהה וסוליה גריפ חזקה.',
      categoryId: catShoes.id, brandId: reebok.id,
      imageUrls: IMAGES.shoe_reebok_basket,
      variants: [
        { size: '41', color: 'שחור', sku: 'RBB-M-41-BLK', price: 49900, stock: 6 },
        { size: '42', color: 'שחור', sku: 'RBB-M-42-BLK', price: 49900, stock: 10 },
        { size: '43', color: 'שחור', sku: 'RBB-M-43-BLK', price: 49900, stock: 8 },
        { size: '44', color: 'שחור', sku: 'RBB-M-44-BLK', price: 49900, stock: 5 },
        { size: '42', color: 'לבן',  sku: 'RBB-M-42-WHT', price: 49900, stock: 7 },
      ],
    },
    {
      name: 'נעלי קרוסטריינינג נשים אדידס',
      slug: 'adidas-crosstraining-women',
      description: 'נעלי קרוסטריינינג רב-תכליתיות לאימוני כוח, HIIT וחדר כושר.',
      categoryId: catShoes.id, brandId: adidas.id,
      imageUrls: IMAGES.shoe_adidas_cross,
      variants: [
        { size: '36', color: 'ורוד/לבן', sku: 'ACT-W-36-PW', price: 39900, stock: 10 },
        { size: '37', color: 'ורוד/לבן', sku: 'ACT-W-37-PW', price: 39900, stock: 14 },
        { size: '38', color: 'ורוד/לבן', sku: 'ACT-W-38-PW', price: 39900, stock: 16 },
        { size: '39', color: 'ורוד/לבן', sku: 'ACT-W-39-PW', price: 39900, stock: 8 },
        { size: '38', color: 'שחור/זהב', sku: 'ACT-W-38-BG', price: 39900, compareAtPrice: 47900, stock: 6 },
      ],
    },
    {
      name: 'נעלי ריצה לשטח גברים Under Armour',
      slug: 'ua-trail-running-men',
      description: 'נעלי שטח חזקות ועמידות לריצה בשבילים ובשטח פתוח.',
      categoryId: catShoes.id, brandId: ua.id,
      imageUrls: IMAGES.shoe_ua_trail,
      variants: [
        { size: '40', color: 'ירוק/שחור', sku: 'UAT-M-40-GB', price: 54900, stock: 4 },
        { size: '42', color: 'ירוק/שחור', sku: 'UAT-M-42-GB', price: 54900, stock: 8 },
        { size: '43', color: 'ירוק/שחור', sku: 'UAT-M-43-GB', price: 54900, stock: 6 },
        { size: '44', color: 'ירוק/שחור', sku: 'UAT-M-44-GB', price: 54900, stock: 3 },
      ],
    },
    // ── Extra ────────────────────────────────────────────────────────────
    {
      name: 'מכנסי ריצה קצרים נשים פומה',
      slug: 'puma-running-shorts-women',
      description: 'מכנסיים קצרים קלים ומאווררים לריצה ולאימוני קרדיו.',
      categoryId: catWomen.id, brandId: puma.id,
      imageUrls: IMAGES.women_shorts,
      variants: [
        { size: 'XS', color: 'שחור',      sku: 'PRS-W-XS-BLK', price: 9900, stock: 18 },
        { size: 'S',  color: 'שחור',      sku: 'PRS-W-S-BLK',  price: 9900, stock: 22 },
        { size: 'M',  color: 'שחור',      sku: 'PRS-W-M-BLK',  price: 9900, stock: 20 },
        { size: 'L',  color: 'שחור',      sku: 'PRS-W-L-BLK',  price: 9900, stock: 12 },
        { size: 'S',  color: 'כחול תכלת', sku: 'PRS-W-S-LBL',  price: 9900, stock: 10 },
      ],
    },
    {
      name: 'סווטשירט הוד נשים Reebok',
      slug: 'reebok-hoodie-women',
      description: 'סווטשירט פליס עם כובע לימי ספורט קרירים ואחרי אימון.',
      categoryId: catWomen.id, brandId: reebok.id,
      imageUrls: IMAGES.women_hoodie,
      variants: [
        { size: 'XS', color: "אפור מלאנג'", sku: 'RHW-W-XS-GRY', price: 21900, stock: 8 },
        { size: 'S',  color: "אפור מלאנג'", sku: 'RHW-W-S-GRY',  price: 21900, stock: 12 },
        { size: 'M',  color: "אפור מלאנג'", sku: 'RHW-W-M-GRY',  price: 21900, stock: 15 },
        { size: 'L',  color: "אפור מלאנג'", sku: 'RHW-W-L-GRY',  price: 21900, stock: 8 },
        { size: 'S',  color: 'שחור',        sku: 'RHW-W-S-BLK',  price: 21900, compareAtPrice: 26900, stock: 10 },
      ],
    },
    {
      name: 'חגורת חבלים לאימון ילדים Nike',
      slug: 'nike-jump-rope-kids',
      description: 'חבל קפיצה לאימון קרדיו לילדים עם ידיות ארגונומיות ונוחות.',
      categoryId: catKids.id, brandId: nike.id,
      imageUrls: IMAGES.kids_jump_rope,
      variants: [
        { size: 'אחד', color: 'כחול', sku: 'NJR-K-ONE-BLU', price: 4900, stock: 30 },
        { size: 'אחד', color: 'ורוד', sku: 'NJR-K-ONE-PNK', price: 4900, stock: 25 },
        { size: 'אחד', color: 'ירוק', sku: 'NJR-K-ONE-GRN', price: 4900, stock: 20 },
      ],
    },
    {
      name: "ג'קט ספורט גברים New Balance",
      slug: 'nb-sport-jacket-men',
      description: "ג'קט ספורט עם רוכסן מלא, מושלם לאימונים בחוץ ולאחר אימון.",
      categoryId: catMen.id, brandId: nb.id,
      imageUrls: IMAGES.men_jacket,
      variants: [
        { size: 'S',  color: 'שחור', sku: 'NBJ-M-S-BLK',  price: 29900, stock: 6 },
        { size: 'M',  color: 'שחור', sku: 'NBJ-M-M-BLK',  price: 29900, stock: 12 },
        { size: 'L',  color: 'שחור', sku: 'NBJ-M-L-BLK',  price: 29900, stock: 10 },
        { size: 'XL', color: 'שחור', sku: 'NBJ-M-XL-BLK', price: 29900, stock: 5 },
        { size: 'M',  color: 'אפור', sku: 'NBJ-M-M-GRY',  price: 29900, compareAtPrice: 35900, stock: 8 },
      ],
    },
    {
      name: 'נעלי ספורט יומיום גברים Reebok Classic',
      slug: 'reebok-classic-men',
      description: 'נעלי קלאסיק נצחיות בסגנון רטרו עם נוחות מודרנית לשימוש יומיומי.',
      categoryId: catShoes.id, brandId: reebok.id,
      imageUrls: IMAGES.shoe_reebok_classic,
      variants: [
        { size: '40', color: 'לבן',  sku: 'RCL-M-40-WHT', price: 34900, stock: 10 },
        { size: '41', color: 'לבן',  sku: 'RCL-M-41-WHT', price: 34900, stock: 15 },
        { size: '42', color: 'לבן',  sku: 'RCL-M-42-WHT', price: 34900, stock: 18 },
        { size: '43', color: 'לבן',  sku: 'RCL-M-43-WHT', price: 34900, stock: 12 },
        { size: '44', color: 'לבן',  sku: 'RCL-M-44-WHT', price: 34900, stock: 8 },
        { size: '42', color: 'שחור', sku: 'RCL-M-42-BLK', price: 34900, compareAtPrice: 42900, stock: 6 },
      ],
    },
  ];

  let productCount = 0;
  for (const p of productsData) {
    const { imageUrls, variants, ...productData } = p;
    const existing = await prisma.product.findUnique({ where: { slug: productData.slug } });
    if (!existing) {
      await prisma.product.create({
        data: {
          ...productData,
          images: {
            create: imageUrls.map((url, i) => ({
              storagePath: `seed/${productData.slug}-${i}.jpg`,
              publicUrl: url,
              position: i,
            })),
          },
          variants: { create: variants },
        },
      });
      productCount++;
    }
  }
  console.log(`✅ Products created: ${productCount}`);

  console.log('\n🎉 Seed complete!\n');
  console.log('─────────────────────────────────────');
  console.log('Admin credentials:');
  console.log(`  Email:    ${adminEmail}`);
  console.log(`  Password: ${adminPassword}`);
  console.log('─────────────────────────────────────\n');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
