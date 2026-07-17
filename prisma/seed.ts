import { PrismaClient, Prisma } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// ---------------------------------------------------------------------------
// Image helpers — direct Unsplash URLs with consistent sizing params.
// ---------------------------------------------------------------------------
const img = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1000&q=80`;

const cover = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`;

// Reusable size / color sets.
const APPAREL_SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const BOTTOM_SIZES = ['28', '30', '32', '34', '36'];
const KID_SIZES = ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y'];
const ONE_SIZE = ['One Size'];

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

// ---------------------------------------------------------------------------
// Category definitions
// ---------------------------------------------------------------------------
const categories = [
  {
    name: 'Women',
    image: cover('1483985988355-763728e1935b'),
  },
  {
    name: 'Men',
    image: cover('1516257984-b1b4d707412e'),
  },
  {
    name: 'Kids',
    image: cover('1519238263530-99bdd11df2ea'),
  },
  {
    name: 'Accessories',
    image: cover('1523779105320-d1cd346ff52b'),
  },
  {
    name: 'Sale',
    image: cover('1445205170230-053b83016050'),
  },
];

// ---------------------------------------------------------------------------
// Product definitions, grouped by category name.
// Each product carries 3-4 Unsplash images, sizes, colors, stock, and price.
// A `salePrice` and/or `sale: true` flag routes an item into the Sale category.
// ---------------------------------------------------------------------------
type SeedProduct = {
  name: string;
  description: string;
  price: number;
  salePrice?: number;
  imageIds: string[];
  sizes: string[];
  colors: string[];
  stock: number;
  featured?: boolean;
  category: string;
};

const products: SeedProduct[] = [
  // ---------------------------- WOMEN ----------------------------
  {
    name: 'Silk Slip Midi Dress',
    description:
      'A bias-cut slip dress in fluid washed silk that drapes softly and catches the light. Adjustable straps and a cowl neckline make it equally at home at dinner or under a tailored coat.',
    price: 189,
    imageIds: ['1595777457583-95e059d581b8', '1572804013309-59a88b7e92f1', '1566174053879-31528523f8ae'],
    sizes: APPAREL_SIZES,
    colors: ['Champagne', 'Black', 'Sage'],
    stock: 42,
    featured: true,
    category: 'Women',
  },
  {
    name: 'Oversized Wool Blazer',
    description:
      'A relaxed, borrowed-from-him blazer in double-faced Italian wool. Structured shoulders, patch pockets, and a single-button close that layers cleanly over knitwear.',
    price: 245,
    imageIds: ['1591047139829-d91aecb6caea', '1594633312681-425c7b97ccd1', '1524504388940-b1c1722653e1'],
    sizes: APPAREL_SIZES,
    colors: ['Camel', 'Charcoal', 'Cream'],
    stock: 30,
    featured: true,
    category: 'Women',
  },
  {
    name: 'Ribbed Knit Turtleneck',
    description:
      'A slim ribbed turtleneck spun from a merino-cashmere blend. Lightweight enough to layer, warm enough to wear alone.',
    price: 98,
    imageIds: ['1576566588028-4147f3842f27', '1521572163474-6864f9cf17ab', '1434389677669-e08b4cac3105'],
    sizes: APPAREL_SIZES,
    colors: ['Ivory', 'Rust', 'Navy'],
    stock: 60,
    category: 'Women',
  },
  {
    name: 'High-Rise Wide-Leg Trouser',
    description:
      'Fluid, floor-skimming trousers with a sharp front pleat and a high, clean waistband. Cut from a crease-resistant twill.',
    price: 135,
    salePrice: 95,
    imageIds: ['1594633313593-bab3825d0caf', '1509631179647-0177331693ae', '1551803091-e20673f15770'],
    sizes: APPAREL_SIZES,
    colors: ['Black', 'Stone', 'Chocolate'],
    stock: 38,
    category: 'Women',
  },
  {
    name: 'Cropped Denim Jacket',
    description:
      'A rigid, boxy denim jacket with a cropped hem and contrast topstitching. Breaks in beautifully with wear.',
    price: 128,
    imageIds: ['1516762689617-e1cffcef479d', '1495105787522-5334e3ffa0ef', '1543076447-215ad9ba6923'],
    sizes: APPAREL_SIZES,
    colors: ['Washed Indigo', 'Ecru'],
    stock: 45,
    featured: true,
    category: 'Women',
  },
  {
    name: 'Pleated Satin Skirt',
    description:
      'A midi skirt in liquid satin with knife pleats that move with you. Sits at the natural waist with a concealed zip.',
    price: 115,
    imageIds: ['1583496661160-fb5886a0aaaa', '1594633312681-425c7b97ccd1', '1551232864-3f0890e580d9'],
    sizes: APPAREL_SIZES,
    colors: ['Emerald', 'Bronze', 'Black'],
    stock: 27,
    category: 'Women',
  },

  // ---------------------------- MEN ----------------------------
  {
    name: 'Garment-Dyed Oxford Shirt',
    description:
      'A classic button-down in heavyweight oxford cotton, garment-dyed for a lived-in softness. A rounded club collar and a single chest pocket.',
    price: 92,
    imageIds: ['1596755094514-f87e34085b2c', '1602810318383-e386cc2a3ccf', '1607345366928-199ea26cfe3e'],
    sizes: APPAREL_SIZES,
    colors: ['White', 'Sky', 'Olive'],
    stock: 70,
    featured: true,
    category: 'Men',
  },
  {
    name: 'Merino Crewneck Sweater',
    description:
      'A fine-gauge crewneck in extra-fine merino wool. Ribbed trims hold their shape wash after wash.',
    price: 110,
    imageIds: ['1578932750294-f5075e85f44a', '1638643391904-9b551ba91eaa', '1516762689617-e1cffcef479d'],
    sizes: APPAREL_SIZES,
    colors: ['Heather Grey', 'Forest', 'Burgundy'],
    stock: 55,
    category: 'Men',
  },
  {
    name: 'Selvedge Slim Jean',
    description:
      'A slim-straight jean in 13.5oz Japanese selvedge denim. Raw and rigid, made to fade to your own wear pattern.',
    price: 165,
    imageIds: ['1542272604-787c3835535d', '1602293589930-45aad59ba3ab', '1541099649105-f69ad21f3246'],
    sizes: BOTTOM_SIZES,
    colors: ['Raw Indigo', 'Washed Black'],
    stock: 40,
    featured: true,
    category: 'Men',
  },
  {
    name: 'Pleated Chino Trouser',
    description:
      'A tailored chino in peached cotton twill with a single forward pleat and a tapered leg. Smart enough for the office, easy enough for the weekend.',
    price: 98,
    salePrice: 69,
    imageIds: ['1473966968600-fa801b869a1a', '1594938298603-c8148c4dae35', '1490114538077-0a7f8cb49891'],
    sizes: BOTTOM_SIZES,
    colors: ['Khaki', 'Navy', 'Stone'],
    stock: 48,
    category: 'Men',
  },
  {
    name: 'Waxed Cotton Field Jacket',
    description:
      'A weatherproof field jacket in British waxed cotton with a corduroy collar and four utility pockets. Ages to a unique patina.',
    price: 275,
    imageIds: ['1544022613-e87ca75a784a', '1553143820-6bb68bc34679', '1591047139829-d91aecb6caea'],
    sizes: APPAREL_SIZES,
    colors: ['Olive', 'Brown'],
    stock: 22,
    featured: true,
    category: 'Men',
  },
  {
    name: 'Heavyweight Pocket Tee',
    description:
      'A boxy, heavyweight tee in 100% ring-spun cotton with a reinforced chest pocket and a clean, structured drape.',
    price: 48,
    imageIds: ['1521572163474-6864f9cf17ab', '1503341504253-dff4815485f1', '1583743814966-8936f5b7be1a'],
    sizes: APPAREL_SIZES,
    colors: ['White', 'Black', 'Sand', 'Slate'],
    stock: 90,
    category: 'Men',
  },

  // ---------------------------- KIDS ----------------------------
  {
    name: 'Striped Cotton Tee',
    description:
      'A soft, breathable everyday tee in organic cotton with classic Breton stripes. Made to survive the playground.',
    price: 28,
    imageIds: ['1519238263530-99bdd11df2ea', '1503919545889-aef636e10ad4', '1560243563-062bfc001d68'],
    sizes: KID_SIZES,
    colors: ['Navy/White', 'Red/White'],
    stock: 80,
    category: 'Kids',
  },
  {
    name: 'Fleece Zip Hoodie',
    description:
      'A cozy brushed-fleece hoodie with a full zip and kangaroo pocket. Warm, light, and endlessly washable.',
    price: 42,
    imageIds: ['1560506840-ec148e82a604', '1518831959646-742c3a14ebf7', '1519689680058-324335c77eba'],
    sizes: KID_SIZES,
    colors: ['Mustard', 'Petrol', 'Grey'],
    stock: 65,
    featured: true,
    category: 'Kids',
  },
  {
    name: 'Denim Dungarees',
    description:
      'Classic bib overalls in soft stretch denim with adjustable straps and roomy pockets for treasures.',
    price: 52,
    salePrice: 38,
    imageIds: ['1471286174890-9c112ffca5b4', '1518831959646-742c3a14ebf7', '1544006659-f0b21884ce1d'],
    sizes: KID_SIZES,
    colors: ['Light Wash', 'Mid Wash'],
    stock: 44,
    category: 'Kids',
  },
  {
    name: 'Corduroy Pull-On Trouser',
    description:
      'Baby-wale corduroy trousers with an elastic waist for easy dressing and a comfortable straight leg.',
    price: 36,
    imageIds: ['1503944583220-79d8926ad5e2', '1622445275576-721325763afe', '1560506840-ec148e82a604'],
    sizes: KID_SIZES,
    colors: ['Rust', 'Bottle Green', 'Camel'],
    stock: 50,
    category: 'Kids',
  },

  // ------------------------- ACCESSORIES -------------------------
  {
    name: 'Full-Grain Leather Belt',
    description:
      'A 35mm belt cut from vegetable-tanned full-grain leather with a solid brushed-brass buckle. Softens and darkens with age.',
    price: 65,
    imageIds: ['1553062407-98eeb64c6a62', '1624222247344-550fb60583dc', '1591561954557-26941169b49e'],
    sizes: ['S', 'M', 'L'],
    colors: ['Tan', 'Black', 'Brown'],
    stock: 58,
    category: 'Accessories',
  },
  {
    name: 'Cashmere Ribbed Beanie',
    description:
      'A soft, slouchy beanie knitted from pure cashmere with a deep ribbed cuff. Featherweight warmth.',
    price: 58,
    imageIds: ['1576871337622-98d48d1cf531', '1520903920243-00d872a2d1c9', '1487222477894-8943e31ef7b2'],
    sizes: ONE_SIZE,
    colors: ['Oatmeal', 'Charcoal', 'Berry'],
    stock: 72,
    featured: true,
    category: 'Accessories',
  },
  {
    name: 'Structured Canvas Tote',
    description:
      'A roomy everyday tote in heavy cotton canvas with leather-trimmed handles and an interior zip pocket.',
    price: 78,
    imageIds: ['1584917865442-de89df76afd3', '1591561954557-26941169b49e', '1548036328-c9fa89d128fa'],
    sizes: ONE_SIZE,
    colors: ['Natural', 'Black', 'Navy'],
    stock: 40,
    category: 'Accessories',
  },
  {
    name: 'Acetate Sunglasses',
    description:
      'A timeless keyhole-bridge frame in hand-polished Italian acetate with UV400 lenses.',
    price: 95,
    salePrice: 68,
    imageIds: ['1511499767150-a48a237f0083', '1572635196237-14b3f281503f', '1508296695146-257a814070b4'],
    sizes: ONE_SIZE,
    colors: ['Tortoise', 'Black', 'Crystal'],
    stock: 33,
    category: 'Accessories',
  },
  {
    name: 'Silk Twill Scarf',
    description:
      'A generously sized square scarf in printed silk twill with hand-rolled edges. A lifetime accessory.',
    price: 85,
    imageIds: ['1601924994987-69e26d50dc26', '1520903920243-00d872a2d1c9', '1584917865442-de89df76afd3'],
    sizes: ONE_SIZE,
    colors: ['Ochre', 'Ink', 'Rosewood'],
    stock: 46,
    category: 'Accessories',
  },
  {
    name: 'Leather Card Holder',
    description:
      'A slim, four-pocket card holder in smooth calfskin with a central slip for notes. Slips into any pocket.',
    price: 45,
    imageIds: ['1627123424574-724758594e93', '1553062407-98eeb64c6a62', '1547949003-9792a18a2601'],
    sizes: ONE_SIZE,
    colors: ['Cognac', 'Black', 'Navy'],
    stock: 85,
    category: 'Accessories',
  },

  // ---------------------------- SALE ----------------------------
  {
    name: 'Linen Camp-Collar Shirt',
    description:
      'A breezy short-sleeve shirt in pure European linen with an open camp collar. A hot-weather essential, now reduced.',
    price: 88,
    salePrice: 54,
    imageIds: ['1602810318383-e386cc2a3ccf', '1596755094514-f87e34085b2c', '1607345366928-199ea26cfe3e'],
    sizes: APPAREL_SIZES,
    colors: ['Sand', 'Sea', 'White'],
    stock: 36,
    category: 'Sale',
  },
  {
    name: 'French Terry Sweatpant',
    description:
      'A tapered jogger in heavyweight French terry with a brushed interior and a tonal drawcord. Reduced end-of-season.',
    price: 72,
    salePrice: 45,
    imageIds: ['1552902865-b72c031ac5ea', '1594938298603-c8148c4dae35', '1519689680058-324335c77eba'],
    sizes: APPAREL_SIZES,
    colors: ['Heather Grey', 'Black', 'Clay'],
    stock: 52,
    featured: true,
    category: 'Sale',
  },
  {
    name: 'Quilted Liner Vest',
    description:
      'A lightweight quilted vest with a stand collar and snap front. Layers under a coat or over a knit. Final markdown.',
    price: 120,
    salePrice: 74,
    imageIds: ['1553143820-6bb68bc34679', '1544022613-e87ca75a784a', '1591047139829-d91aecb6caea'],
    sizes: APPAREL_SIZES,
    colors: ['Black', 'Olive'],
    stock: 24,
    category: 'Sale',
  },
  {
    name: 'Printed Wrap Blouse',
    description:
      'A softly draped wrap blouse in a painterly floral print with a tie waist and fluted sleeves. Seasonal clearance.',
    price: 96,
    salePrice: 58,
    imageIds: ['1564257631407-4deb1f99d992', '1566174053879-31528523f8ae', '1583496661160-fb5886a0aaaa'],
    sizes: APPAREL_SIZES,
    colors: ['Blush Floral', 'Ink Floral'],
    stock: 29,
    category: 'Sale',
  },
];

async function main() {
  console.log('🌱  Seeding database...');

  // This seed is IDEMPOTENT: it upserts by unique key (email / slug) rather than
  // wiping tables, so running it repeatedly tops up the demo catalogue WITHOUT
  // destroying products, users, orders or messages you added yourself.
  //
  // To deliberately wipe everything and start fresh, run `npm run db:reset`
  // (prisma migrate reset), which drops and recreates the schema on purpose.

  // ---------------------------- Users ----------------------------
  const adminPassword = await bcrypt.hash('Admin123!', 10);
  const customerPassword = await bcrypt.hash('Customer123!', 10);

  // Upsert users by their unique email. `create` runs only for a missing user;
  // `update` refreshes the demo fields without touching anything else. A real
  // account you registered yourself is never overwritten unless it happens to
  // use one of these seed emails.
  const admin = await prisma.user.upsert({
    where: { email: 'admin@atelier.com' },
    update: { name: 'Store Admin', role: 'ADMIN' },
    create: {
      name: 'Store Admin',
      email: 'admin@atelier.com',
      hashedPassword: adminPassword,
      role: 'ADMIN',
    },
  });

  const customers = await Promise.all([
    // Ava has a saved default address — checkout prefills for her.
    prisma.user.upsert({
      where: { email: 'ava@example.com' },
      update: {
        name: 'Ava Thompson',
        phone: '+44 20 7946 0958',
        address: '14 Warren Mews',
        city: 'London',
        state: 'Greater London',
        zip: 'W1T 6AA',
        country: 'United Kingdom',
      },
      create: {
        name: 'Ava Thompson',
        email: 'ava@example.com',
        hashedPassword: customerPassword,
        role: 'CUSTOMER',
        phone: '+44 20 7946 0958',
        address: '14 Warren Mews',
        city: 'London',
        state: 'Greater London',
        zip: 'W1T 6AA',
        country: 'United Kingdom',
      },
    }),
    // Liam has no address yet — exercises the "add your address" empty state.
    prisma.user.upsert({
      where: { email: 'liam@example.com' },
      update: { name: 'Liam Carter' },
      create: {
        name: 'Liam Carter',
        email: 'liam@example.com',
        hashedPassword: customerPassword,
        role: 'CUSTOMER',
      },
    }),
  ]);

  console.log(`  → Upserted admin (${admin.email}) and ${customers.length} customers`);

  // -------------------------- Categories -------------------------
  const categoryMap = new Map<string, string>();
  for (const c of categories) {
    const slug = slugify(c.name);
    const upserted = await prisma.category.upsert({
      where: { slug },
      update: { name: c.name, image: c.image },
      create: { name: c.name, slug, image: c.image },
    });
    categoryMap.set(c.name, upserted.id);
  }
  console.log(`  → Upserted ${categories.length} categories`);

  // --------------------------- Products --------------------------
  // Upsert by slug so re-seeding refreshes the demo catalogue without deleting
  // anything, and without duplicating on repeated runs.
  let productCount = 0;
  for (const p of products) {
    const categoryId = categoryMap.get(p.category);
    if (!categoryId) throw new Error(`Unknown category: ${p.category}`);

    const slug = slugify(p.name);
    const data = {
      name: p.name,
      description: p.description,
      price: new Prisma.Decimal(p.price),
      salePrice: p.salePrice ? new Prisma.Decimal(p.salePrice) : null,
      images: p.imageIds.map(img),
      sizes: p.sizes,
      colors: p.colors,
      stock: p.stock,
      featured: p.featured ?? false,
      categoryId,
    };
    await prisma.product.upsert({
      where: { slug },
      update: data,
      create: { slug, ...data },
    });
    productCount++;
  }
  console.log(`  → Upserted ${productCount} products`);

  // --------------------------- Messages --------------------------
  // Only add the sample messages if the inbox is empty, so re-seeding doesn't
  // pile up duplicates or bury real enquiries.
  const messageCount = await prisma.message.count();
  if (messageCount === 0) {
    await prisma.message.createMany({
      data: [
        {
          name: 'Nora Ellis',
          email: 'nora@example.com',
          subject: 'Sizing question on the Silk Slip Dress',
          body: 'Hi! I usually wear a UK 10 — would you recommend a S or M in the silk slip midi?',
          status: 'UNREAD',
        },
        {
          name: 'Marcus Bell',
          email: 'marcus@example.com',
          subject: 'Restock on the Waxed Field Jacket',
          body: 'The olive field jacket in L is out of stock. Any idea when it will be back?',
          status: 'READ',
        },
      ],
    });
    console.log('  → Created sample contact messages');
  } else {
    console.log(`  → Skipped sample messages (${messageCount} already present)`);
  }

  console.log('✅  Seed complete.');
  console.log('\n   Admin login:    admin@atelier.com / Admin123!');
  console.log('   Customer login: ava@example.com / Customer123!');
  console.log('   Customer login: liam@example.com / Customer123!\n');
}

main()
  .catch((e) => {
    console.error('❌  Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
