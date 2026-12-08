import mongoose from 'mongoose';
import Category from '../models/Category.js';
import Product from '../models/Product.js';

const image = (name) => `/habijabi/${name}.jpg`;

// Product facts and photography from facebook.com/ShopHabijabi's public timeline.
const categories = [
  { name: 'Creator audio', slug: 'creator-audio', image: image('mini-16') },
  { name: 'Lighting & gifts', slug: 'lighting-gifts', image: image('globe') },
];

const products = [
  {
    name: 'BOYA Mini-16 Wireless Microphone',
    slug: 'boya-mini-16', sku: 'HB-MINI16', brand: 'BOYA', category: 'creator-audio',
    shortDescription: 'A clip-on wireless mic for iOS devices with a Lightning port.',
    description: 'The Lightning receiver draws power from the connected device and supports playback while plugged in. The set includes one transmitter, one receiver, a magnetic charging cable and a carrying bag.',
    attributes: [
      { name: 'Connector', value: 'Lightning' },
      { name: 'Charging case', value: '260 mAh · 29 g · 67.4 × 48.4 × 22.5 mm' },
      { name: 'Listed warranty', value: '7 days' },
    ],
    images: ['mini-16', 'mini-16-transmitter', 'mini-16-lightning'].map(image),
  },
  {
    name: '3D Crystal Globe Lamp',
    slug: '3d-crystal-globe-lamp', sku: 'HB-GLOBE', brand: '', category: 'lighting-gifts',
    shortDescription: 'An illuminated glass globe on a seven-colour LED base.',
    description: 'A 6 cm glass sphere sits on a wood base. The light picks out the etched lines of the globe for a small bedside or desk light.',
    attributes: [{ name: 'Globe diameter', value: '6 cm' }, { name: 'Light', value: 'Seven-colour LED base' }],
    images: [image('globe')],
  },
  {
    name: 'BOYA BY-K171 Desk Arm',
    slug: 'boya-by-k171', sku: 'HB-BYK171', brand: 'BOYA', category: 'creator-audio',
    shortDescription: 'An adjustable desk-mounted arm for USB microphones.',
    description: 'Clamp the stand to your desk and adjust the arm to position your USB microphone.',
    attributes: [{ name: 'Model', value: 'BY-K171' }, { name: 'Mount', value: 'Desk clamp' }],
    images: ['desk-arm', 'desk-arm-clamp', 'desk-arm-spring', 'desk-arm-joint'].map(image),
  },
];

export async function initializeHabijabiCatalog() {
  const migrations = mongoose.connection.collection('store_migrations');
  const key = { _id: 'habijabi-catalog-v1' };
  if (await migrations.findOne(key)) return;

  await Promise.all([Category.init(), Product.init()]);
  const categoryIds = new Map();
  for (const category of categories) {
    const saved = await Category.findOneAndUpdate({ slug: category.slug }, { $setOnInsert: category }, { upsert: true, new: true });
    categoryIds.set(category.slug, saved._id);
  }
  for (const product of products) {
    await Product.updateOne({ sku: product.sku }, { $setOnInsert: {
      ...product, category: categoryIds.get(product.category), price: null, stock: 0, isFeatured: true,
    } }, { upsert: true });
  }

  // Retire only rows matching the original template's SKU and sample photography.
  const legacySkus = ['ELEC-HP-001','ELEC-LP-002','ELEC-SW-003','ELEC-CH-004','ELEC-SP-005','FASH-BL-006','FASH-DR-007','FASH-SN-008','FASH-WT-009','HOME-TB-010','HOME-SF-011','HOME-LP-012','HOME-CK-013','BEAU-SR-014','BEAU-HD-015','BEAU-DF-016','SPRT-BP-017','SPRT-YM-018','SPRT-DB-019','SPRT-BT-020'];
  const demo = { sku: { $in: legacySkus }, 'images.0': /^https:\/\/picsum\.photos\/seed\// };
  const oldCategories = await Product.distinct('category', demo);
  await Product.updateMany(demo, { $set: { isActive: false } });
  for (const id of oldCategories) {
    if (!await Product.exists({ category: id, isActive: true })) {
      await Category.updateOne({ _id: id, name: { $in: ['Electronics', 'Fashion', 'Home & Living', 'Beauty & Health', 'Sports & Outdoors'] } }, { $set: { isActive: false } });
    }
  }
  await migrations.updateOne(key, { $setOnInsert: { appliedAt: new Date() } }, { upsert: true });
}

