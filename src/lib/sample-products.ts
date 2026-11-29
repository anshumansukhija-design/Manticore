export type ListingStatus = "published" | "draft" | "suspended";
export type ListingCondition = "new" | "refurbished";
export type ProductArt = "ceramic" | "textile" | "desk" | "care";

export type DemoCategory = {
  name: string;
  slug: string;
  attributeKeys: string[];
  basePrice: number;
  items: string[];
};

export type DemoShop = {
  id: string;
  name: string;
  slug: string;
  sellerId: string;
  sellerName: string;
  /** Fictional address used only to exercise the shop-directory UI. */
  demoAddress: string;
  demoLocation: string;
  demoDescription: string;
};

export type DemoBrand = {
  name: string;
  slug: string;
};

export type DemoListing = {
  id: string;
  slug: string;
  sku: string;
  name: string;
  description: string;
  category: string;
  categorySlug: string;
  shop: string;
  shopSlug: string;
  sellerId: string;
  sellerName: string;
  brand: string;
  brandSlug: string;
  price: number;
  currency: "INR";
  stock: number;
  status: ListingStatus;
  condition: ListingCondition;
  variant: string;
  variantOptions: string[];
  attributes: Record<string, string>;
  tags: string[];
  art: ProductArt;
  symbol: string;
  createdAt: string;
};

export type SampleProduct = DemoListing;

const variantNames = ["Standard", "Premium"];
const materials = ["Cotton", "Stainless steel", "Aluminium", "Wood", "Ceramic", "Polyester", "Glass", "Silicone", "Brass", "Recycled material"];
const colours = ["Natural", "Black", "White", "Blue", "Green", "Terracotta", "Grey", "Beige", "Red", "Mixed"];
const sizes = ["XS", "S", "M", "L", "XL", "XXL"];
const dimensions = ["Compact", "Small", "Medium", "Large", "Extra large"];
const warranties = ["No warranty specified (demo)", "6 months (demo)", "12 months (demo)", "24 months (demo)"];

export const demoCategories: DemoCategory[] = [
  { name: "Home & Kitchen", slug: "home-kitchen", attributeKeys: ["Material", "Dimensions", "Colour"], basePrice: 299, items: ["Stoneware vase", "Storage jar", "Serving tray", "Cushion cover", "Table runner", "Wall clock", "Desk lamp", "Spice rack", "Laundry basket", "Bedsheet set", "Decorative bowl", "Kitchen storage set"] },
  { name: "Electronics", slug: "electronics", attributeKeys: ["Connector", "Power rating", "Warranty"], basePrice: 499, items: ["USB-C charger", "Wireless earbuds", "Power bank", "Bluetooth speaker", "Keyboard", "Computer mouse", "Webcam", "HDMI cable", "Wi-Fi router", "Smart plug", "Portable monitor", "Charging dock"] },
  { name: "Fashion & Apparel", slug: "fashion-apparel", attributeKeys: ["Size", "Fabric", "Colour"], basePrice: 399, items: ["Cotton T-shirt", "Linen shirt", "Denim jeans", "Everyday kurta", "Casual jacket", "Printed dress", "Knit sweater", "Cotton socks", "Leather belt", "Woven scarf", "Track pants", "Classic blazer"] },
  { name: "Footwear", slug: "footwear", attributeKeys: ["Size", "Material", "Colour"], basePrice: 799, items: ["Running shoes", "Casual sneakers", "Everyday sandals", "Formal shoes", "House slippers", "Hiking boots", "Leather loafers", "Comfort flats", "Kids shoes", "Shoe care kit", "Canvas shoes", "Rain footwear"] },
  { name: "Jewellery & Accessories", slug: "jewellery-accessories", attributeKeys: ["Material", "Finish", "Dimensions"], basePrice: 249, items: ["Pendant necklace", "Stud earrings", "Link bracelet", "Wristwatch", "Sunglasses", "Hair clip set", "Handbag", "Everyday wallet", "Travel backpack", "Keychain set", "Scarf pin", "Accessory organiser"] },
  { name: "Beauty & Personal Care", slug: "beauty-personal-care", attributeKeys: ["Type", "Capacity", "Material"], basePrice: 149, items: ["Face wash", "Moisturizer", "Shampoo", "Conditioner", "Body lotion", "Sunscreen demo pack", "Hair oil", "Comb set", "Bath towel", "Grooming kit", "Makeup pouch", "Personal care organiser"] },
  { name: "Health & Wellness", slug: "health-wellness", attributeKeys: ["Material", "Dimensions", "Type"], basePrice: 199, items: ["Yoga mat", "Foam roller", "Massage ball", "Posture cushion", "Reusable water bottle", "Sleep mask", "Eye pillow", "Resistance band", "Hot-cold pack", "Wellness journal", "Stretching strap", "Meditation cushion"] },
  { name: "Sports & Fitness", slug: "sports-fitness", attributeKeys: ["Material", "Size", "Type"], basePrice: 299, items: ["Dumbbell pair", "Yoga block", "Skipping rope", "Resistance tube", "Cricket bat", "Football", "Badminton racket", "Cycling helmet", "Gym gloves", "Sports bottle", "Training cones", "Fitness mat"] },
  { name: "Outdoor & Travel", slug: "outdoor-travel", attributeKeys: ["Capacity", "Material", "Dimensions"], basePrice: 499, items: ["Travel backpack", "Cabin suitcase", "Packing cubes", "Camping lantern", "Picnic blanket", "Travel adapter", "Neck pillow", "Hiking bottle", "Rain poncho", "Luggage tag set", "Foldable stool", "Travel organiser"] },
  { name: "Books & Stationery", slug: "books-stationery", attributeKeys: ["Paper type", "Dimensions", "Pack size"], basePrice: 99, items: ["Notebook", "Daily planner", "Sketchbook", "Fountain pen", "Pencil set", "Sticky notes", "Book stand", "File folder", "Desk calendar", "Art paper pack", "Document wallet", "Writing pad"] },
  { name: "Toys & Games", slug: "toys-games", attributeKeys: ["Age range (demo)", "Material", "Pack size"], basePrice: 199, items: ["Building blocks", "Jigsaw puzzle", "Board game", "Plush toy", "Toy car set", "Science activity kit", "Chess set", "Playing cards", "Outdoor kite", "Drawing board", "Memory game", "Wooden stacking toy"] },
  { name: "Baby & Kids", slug: "baby-kids", attributeKeys: ["Size", "Material", "Colour"], basePrice: 249, items: ["Baby blanket", "Feeding bowl", "Kids backpack", "Soft toy", "Cotton romper", "Learning cards", "Sipper cup", "Stroller organiser", "Kids night lamp", "Play mat", "Cotton bib set", "Storage basket"] },
  { name: "Automotive", slug: "automotive", attributeKeys: ["Vehicle fit (demo)", "Material", "Type"], basePrice: 199, items: ["Car phone holder", "Seat organiser", "Tyre inflator demo", "Microfiber cloth set", "Dashboard mat", "Car charger", "Cleaning brush", "Sunshade", "Emergency tool pouch", "Bike cover", "Boot organiser", "Wash mitt"] },
  { name: "Tools & Hardware", slug: "tools-hardware", attributeKeys: ["Material", "Tool size", "Pack size"], basePrice: 149, items: ["Screwdriver set", "Measuring tape", "Drill bit set", "Wrench set", "Pliers set", "Tool box", "Spirit level", "Safety gloves", "Extension cord", "Hex key set", "Clamping set", "Workshop organiser"] },
  { name: "Industrial Supplies", slug: "industrial-supplies", attributeKeys: ["Material", "Size", "Application (demo)"], basePrice: 499, items: ["Bearing unit", "Pneumatic fitting", "Hose clamp", "Cable gland", "Conveyor roller", "Industrial gasket", "Pressure gauge demo", "Work light", "Motor coupling", "Protective cover", "Filter element", "Vibration mount"] },
  { name: "Agriculture & Gardening", slug: "agriculture-gardening", attributeKeys: ["Material", "Capacity", "Type"], basePrice: 99, items: ["Garden hose", "Pruning shears", "Seed tray", "Watering can", "Potting scoop", "Plant pot", "Compost bin", "Drip irrigation kit", "Sprayer bottle", "Garden gloves", "Plant support stakes", "Garden tool set"] },
  { name: "Office Supplies", slug: "office-supplies", attributeKeys: ["Material", "Dimensions", "Pack size"], basePrice: 99, items: ["Printer paper", "Stapler", "Desk organiser", "File box", "Label roll", "Whiteboard marker set", "Calculator", "Chair mat", "Document tray", "Shredder bag", "Paper clip box", "Desktop calendar"] },
  { name: "Pet Supplies", slug: "pet-supplies", attributeKeys: ["Pet type (demo)", "Material", "Size"], basePrice: 149, items: ["Pet bowl", "Walking leash", "Grooming brush", "Cat scratch pad", "Pet bed", "Training clicker", "Litter scoop", "Pet carrier", "Feeding mat", "Toy ball", "Pet towel", "Storage container"] },
  { name: "Food & Grocery", slug: "food-grocery", attributeKeys: ["Pack size", "Ingredients (demo)", "Storage (demo)"], basePrice: 99, items: ["Tea sampler", "Spice blend", "Lentil pack", "Dry fruit mix", "Honey jar", "Pickle jar", "Millet flour", "Coffee beans", "Snack box", "Pasta pack", "Herbal infusion pack", "Grain assortment"] },
  { name: "Furniture", slug: "furniture", attributeKeys: ["Material", "Dimensions", "Finish"], basePrice: 1499, items: ["Accent chair", "Side table", "Bookshelf", "Shoe cabinet", "Dining chair", "Coffee table", "Storage ottoman", "Bedside table", "Folding stool", "Wall shelf", "Console table", "Storage bench"] },
  { name: "Lighting", slug: "lighting", attributeKeys: ["Power rating", "Material", "Light type (demo)"], basePrice: 399, items: ["LED desk lamp", "Pendant light", "Floor lamp", "Night light", "String lights", "Wall sconce", "Ceiling fixture", "Rechargeable lantern", "Reading light", "Lamp shade", "Under-cabinet light", "Garden pathway light"] },
  { name: "Arts & Crafts", slug: "arts-crafts", attributeKeys: ["Material", "Pack size", "Type"], basePrice: 149, items: ["Paint brush set", "Watercolour set", "Craft paper", "Embroidery kit", "Knitting yarn", "Clay tool set", "Bead assortment", "Calligraphy set", "Canvas board", "Craft glue set", "Printmaking kit", "Scrapbook kit"] },
  { name: "Building & Construction", slug: "building-construction", attributeKeys: ["Material", "Size", "Pack size"], basePrice: 199, items: ["Tile spacer set", "Measuring level", "Masonry trowel", "Pipe fitting set", "Sealant tape", "Wall anchor set", "Paint roller", "Safety helmet demo", "Reflective vest", "Measuring wheel", "Construction bucket", "Protective eyewear demo"] },
  { name: "Dental & Medical Equipment", slug: "dental-medical-equipment", attributeKeys: ["Equipment type (demo)", "Power input (demo)", "Warranty (demo)"], basePrice: 999, items: ["Dental instrument tray", "Dental curing light demo", "Intraoral camera demo", "Dental chair accessory", "Autoclave pouch pack", "Dental compressor filter", "Dental scaler tip demo", "X-ray apron demo", "Examination lamp demo", "Sterilisation container", "Dental handpiece accessory", "Clinic storage trolley"] },
  { name: "Fasteners & Components", slug: "fasteners-components", attributeKeys: ["Diameter", "Thread", "Material grade"], basePrice: 49, items: ["Hex bolt set", "Stainless nut set", "Washer assortment", "Threaded rod", "Machine screw kit", "Anchor bolt set", "Spring pin assortment", "Rivet assortment", "Hose clamp set", "Precision spacer", "Lock nut assortment", "Stud bolt set"] },
  { name: "Computers & Accessories", slug: "computers-accessories", attributeKeys: ["Connector", "Compatibility (demo)", "Warranty (demo)"], basePrice: 399, items: ["Laptop stand", "USB hub", "Monitor arm", "Docking station", "SSD enclosure", "Ethernet adapter", "Mechanical keyboard", "Mouse pad", "Cooling stand", "Webcam cover", "Cable organiser", "Screen cleaning kit"] },
  { name: "Mobile Accessories", slug: "mobile-accessories", attributeKeys: ["Compatibility (demo)", "Material", "Colour"], basePrice: 99, items: ["Phone case", "Screen protector", "Charging cable", "Wireless charger", "Car mount", "Power adapter", "Phone grip", "Camera lens cover", "Smartwatch strap", "SIM tool kit", "Phone stand", "Cable protector"] },
  { name: "Kitchen Appliances", slug: "kitchen-appliances", attributeKeys: ["Power rating (demo)", "Capacity (demo)", "Warranty (demo)"], basePrice: 799, items: ["Electric kettle demo", "Toaster demo", "Mixer grinder demo", "Induction cooktop demo", "Air fryer demo", "Rice cooker demo", "Hand blender demo", "Coffee maker demo", "Food chopper demo", "Sandwich maker demo", "Electric steamer demo", "Kitchen scale demo"] },
  { name: "Musical Instruments", slug: "musical-instruments", attributeKeys: ["Instrument type", "Material", "Size"], basePrice: 499, items: ["Acoustic guitar demo", "Ukulele demo", "Keyboard instrument demo", "Tabla set demo", "Flute demo", "Violin practice set", "Drum pad demo", "Harmonica demo", "Music stand", "Instrument cable", "Practice mute", "Instrument case"] },
  { name: "Security & Smart Home", slug: "security-smart-home", attributeKeys: ["Connection type (demo)", "Power rating (demo)", "Warranty (demo)"], basePrice: 499, items: ["Door sensor demo", "Motion sensor demo", "Smart bulb demo", "Smart switch demo", "Security camera demo", "Video doorbell demo", "Alarm keypad demo", "Smart lock accessory demo", "Wi-Fi extender demo", "Home automation hub demo", "Smart plug demo", "Sensor mounting kit"] },
];

export const demoSellers = Array.from({ length: 30 }, (_, index) => ({
  id: "demo-seller-" + String(index + 1).padStart(2, "0"),
  name: "Synthetic Seller " + String(index + 1).padStart(2, "0"),
}));

export const demoShops: DemoShop[] = Array.from({ length: 45 }, (_, index) => {
  const number = String(index + 1).padStart(2, "0");
  const seller = demoSellers[index % demoSellers.length];
  return {
    id: "demo-shop-" + number,
    name: "Test Shop " + number,
    slug: "test-shop-" + number,
    sellerId: seller.id,
    sellerName: seller.name,
    demoAddress: "Unit " + number + ", Test Trade Lane, Demo District, Demo City, India (fictional demo address)",
    demoLocation: "Demo City, Demo State, India",
    demoDescription: "Fictional storefront fixture for testing shop discovery, address presentation and catalogue navigation. This is not a real business.",
  };
});

export const demoBrands: DemoBrand[] = Array.from({ length: 24 }, (_, index) => {
  const number = String(index + 1).padStart(2, "0");
  return { name: "Demo Brand " + number, slug: "demo-brand-" + number };
});

const attributePools: Record<string, string[]> = {
  "Material": materials,
  "Colour": colours,
  "Size": sizes,
  "Dimensions": dimensions,
  "Fabric": ["Cotton", "Linen", "Denim", "Wool blend", "Recycled polyester"],
  "Finish": ["Matte", "Polished", "Brushed", "Natural", "Textured"],
  "Pack size": ["Single", "Pack of 2", "Pack of 4", "Pack of 6", "Bulk demo pack"],
  "Paper type": ["Ruled", "Plain", "Grid", "Recycled", "Mixed"],
  "Diameter": ["M4", "M6", "M8", "M10", "M12"],
  "Thread": ["Metric coarse", "Metric fine", "UNC demo", "UNF demo"],
  "Material grade": ["A2 stainless demo", "Grade 8.8 demo", "Grade 10.9 demo", "Brass demo"],
  "Connector": ["USB-C demo", "USB-A demo", "HDMI demo", "Ethernet demo", "Mixed connectors"],
  "Power rating": ["5 W demo", "12 W demo", "30 W demo", "65 W demo", "100 W demo"],
  "Power rating (demo)": ["Low-power demo", "Standard demo", "High-power demo"],
  "Power input (demo)": ["12 V demo", "24 V demo", "110–240 V demo", "Battery demo"],
  "Warranty (demo)": warranties,
  "Capacity": ["250 ml", "500 ml", "1 L", "2 L", "5 L"],
  "Capacity (demo)": ["Compact demo", "Standard demo", "Large demo"],
  "Type": ["Standard", "Compact", "Professional demo", "Portable demo", "Multi-purpose"],
  "Equipment type (demo)": ["Clinic accessory demo", "Instrument demo", "Equipment demo", "Consumable demo"],
  "Age range (demo)": ["3+ demo", "6+ demo", "8+ demo", "All ages (demo)"],
  "Vehicle fit (demo)": ["Universal demo", "Car demo", "Motorcycle demo", "Model-specific demo"],
  "Application (demo)": ["Workshop demo", "Maintenance demo", "General industrial demo"],
  "Pet type (demo)": ["Dog demo", "Cat demo", "Small pet demo", "General pet demo"],
  "Ingredients (demo)": ["Ingredients not verified (demo)", "Synthetic ingredient set"],
  "Storage (demo)": ["Store as labeled (demo)", "Cool and dry (demo)"],
  "Light type (demo)": ["Warm demo", "Neutral demo", "Cool demo", "Multi-mode demo"],
  "Compatibility (demo)": ["Universal demo", "Model-specific demo", "Compatibility unverified (demo)"],
  "Instrument type": ["String demo", "Wind demo", "Percussion demo", "Electronic demo"],
  "Connection type (demo)": ["Wi-Fi demo", "Bluetooth demo", "Wired demo", "Mixed demo"],
};

const artTypes: ProductArt[] = ["ceramic", "textile", "desk", "care"];
const symbols = ["◒", "▱", "▤", "✿"];

function createAttributes(category: DemoCategory, categoryIndex: number, itemIndex: number): Record<string, string> {
  return Object.fromEntries(category.attributeKeys.map((key, index) => {
    const pool = attributePools[key] ?? ["Demo value A", "Demo value B", "Demo value C"];
    return [key, pool[(categoryIndex + itemIndex + index) % pool.length]];
  }));
}

function createListings(): DemoListing[] {
  const listings: DemoListing[] = [];
  demoCategories.forEach((category, categoryIndex) => {
    for (let localIndex = 0; localIndex < 24; localIndex += 1) {
      const globalIndex = categoryIndex * 24 + localIndex;
      const itemIndex = Math.floor(localIndex / 2);
      const variant = variantNames[localIndex % 2];
      const number = String(globalIndex + 1).padStart(4, "0");
      const shop = demoShops[(globalIndex * 7 + categoryIndex) % demoShops.length];
      const brand = demoBrands[(globalIndex * 5 + categoryIndex) % demoBrands.length];
      const seller = demoSellers.find((entry) => entry.id === shop.sellerId) ?? demoSellers[0];
      const status: ListingStatus = localIndex < 20 ? "published" : localIndex < 22 ? "draft" : "suspended";
      const stock = status === "published"
        ? localIndex % 17 === 0 ? 0 : localIndex % 7 === 0 ? (localIndex % 4) + 1 : (globalIndex % 76) + 5
        : globalIndex % 13;
      const price = category.basePrice + (itemIndex * 137) + (localIndex % 2) * 311 + (categoryIndex * 47);
      const itemName = category.items[itemIndex] ?? "Catalogue test item";
      const name = itemName + " — " + variant;
      const slug = "demo-" + category.slug + "-" + number;
      const attributes = createAttributes(category, categoryIndex, itemIndex);
      listings.push({
        id: "demo-listing-" + number,
        slug,
        sku: "MNT-DEMO-" + number,
        name,
        description: "Synthetic test listing for " + name + ". This generated record is for catalogue and interface testing only; it is not a real product offer.",
        category: category.name,
        categorySlug: category.slug,
        shop: shop.name,
        shopSlug: shop.slug,
        sellerId: seller.id,
        sellerName: seller.name,
        brand: brand.name,
        brandSlug: brand.slug,
        price,
        currency: "INR",
        stock,
        status,
        condition: globalIndex % 13 === 0 ? "refurbished" : "new",
        variant,
        variantOptions: ["Standard", "Premium", "Bulk demo pack"],
        attributes,
        tags: [category.slug, category.name.toLowerCase(), itemName.toLowerCase(), brand.name.toLowerCase()],
        art: artTypes[categoryIndex % artTypes.length],
        symbol: symbols[categoryIndex % symbols.length],
        createdAt: "2026-" + String((categoryIndex % 11) + 1).padStart(2, "0") + "-" + String((localIndex % 27) + 1).padStart(2, "0"),
      });
    }
  });
  return listings;
}

export const demoListings = createListings();
export const publishedDemoListings = demoListings.filter((listing) => listing.status === "published");

/** Return category focus derived only from this shop's published synthetic listings. */
export function getDemoShopCategoryFocus(shopSlug: string, limit = 3): string[] {
  const counts = new Map<string, number>();
  for (const listing of publishedDemoListings) {
    if (listing.shopSlug !== shopSlug) continue;
    counts.set(listing.category, (counts.get(listing.category) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, Math.max(0, limit))
    .map(([category]) => category);
}
export const draftDemoListings = demoListings.filter((listing) => listing.status === "draft");
export const suspendedDemoListings = demoListings.filter((listing) => listing.status === "suspended");
export const featuredProducts: SampleProduct[] = demoCategories
  .map((category) => publishedDemoListings.find((listing) => listing.categorySlug === category.slug && listing.stock > 0))
  .filter((listing): listing is DemoListing => Boolean(listing))
  .slice(0, 4);

export const demoListingStats = {
  total: demoListings.length,
  published: publishedDemoListings.length,
  draft: draftDemoListings.length,
  suspended: suspendedDemoListings.length,
  categories: demoCategories.length,
  shops: demoShops.length,
  sellers: demoSellers.length,
  brands: demoBrands.length,
};

export type DemoListingFilters = {
  q?: string;
  category?: string;
  shop?: string;
  brand?: string;
  stock?: "in-stock" | "out-of-stock" | "low-stock";
  condition?: ListingCondition;
  minPrice?: number;
  maxPrice?: number;
  sort?: "featured" | "price-low" | "price-high" | "name" | "newest";
};

export function filterDemoListings(filters: DemoListingFilters = {}): DemoListing[] {
  const queryWords = (filters.q ?? "").toLowerCase().trim().split(/\s+/).filter(Boolean);
  const filtered = publishedDemoListings.filter((listing) => {
    if (filters.category && listing.categorySlug !== filters.category) return false;
    if (filters.shop && listing.shopSlug !== filters.shop) return false;
    if (filters.brand && listing.brandSlug !== filters.brand) return false;
    if (filters.condition && listing.condition !== filters.condition) return false;
    if (typeof filters.minPrice === "number" && listing.price < filters.minPrice) return false;
    if (typeof filters.maxPrice === "number" && listing.price > filters.maxPrice) return false;
    if (filters.stock === "in-stock" && listing.stock <= 0) return false;
    if (filters.stock === "out-of-stock" && listing.stock !== 0) return false;
    if (filters.stock === "low-stock" && (listing.stock <= 0 || listing.stock > 5)) return false;
    if (queryWords.length) {
      const searchable = [
        listing.name, listing.category, listing.shop, listing.brand, listing.sku,
        listing.description, ...listing.tags, ...Object.entries(listing.attributes).flat(),
      ].join(" ").toLowerCase();
      if (!queryWords.every((word) => searchable.includes(word))) return false;
    }
    return true;
  });

  switch (filters.sort) {
    case "price-low":
      filtered.sort((a, b) => a.price - b.price || a.name.localeCompare(b.name));
      break;
    case "price-high":
      filtered.sort((a, b) => b.price - a.price || a.name.localeCompare(b.name));
      break;
    case "name":
      filtered.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "newest":
      filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id));
      break;
    default:
      break;
  }
  return filtered;
}

export function getPublishedDemoListingBySlug(slug: string): DemoListing | undefined {
  return publishedDemoListings.find((listing) => listing.slug === slug);
}

export function validateDemoDataset(): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  const slugs = new Set<string>();
  const skus = new Set<string>();
  const sellerIds = new Set(demoSellers.map((seller) => seller.id));
  const brandSlugs = new Set(demoBrands.map((brand) => brand.slug));

  const categoryBySlug = new Map(demoCategories.map((category) => [category.slug, category]));
  const shopBySlug = new Map(demoShops.map((shop) => [shop.slug, shop]));
  const shopIds = new Set(demoShops.map((shop) => shop.id));
  const categoryCounts = new Map<string, number>();
  const observedShopSlugs = new Set<string>();
  const observedSellerIds = new Set<string>();
  const observedBrandSlugs = new Set<string>();
  const observedStockStates = new Set<string>();
  const observedConditions = new Set<string>();

  for (const category of demoCategories) {
    if (category.items.length !== 12) errors.push("Category must define 12 item templates: " + category.slug);
  }
  for (const shop of demoShops) {
    if (!shop.demoAddress.startsWith("Fictional demo address:")) errors.push("Shop address must be explicitly fictional: " + shop.slug);
    if (!shop.demoLocation.includes("Demo")) errors.push("Shop location must remain a demo location: " + shop.slug);
    if (!shop.demoDescription.includes("not a real business")) errors.push("Shop description must disclose fictional status: " + shop.slug);
  }
  for (const listing of demoListings) {
    if (ids.has(listing.id)) errors.push("Duplicate listing ID: " + listing.id);
    if (slugs.has(listing.slug)) errors.push("Duplicate listing slug: " + listing.slug);
    if (skus.has(listing.sku)) errors.push("Duplicate SKU: " + listing.sku);
    ids.add(listing.id);
    slugs.add(listing.slug);
    skus.add(listing.sku);
    const category = categoryBySlug.get(listing.categorySlug);
    const shop = shopBySlug.get(listing.shopSlug);
    if (!category) errors.push("Unknown category for " + listing.id);
    if (!shop) errors.push("Unknown shop for " + listing.id);
    if (!sellerIds.has(listing.sellerId)) errors.push("Unknown seller for " + listing.id);
    if (shop && shop.sellerId !== listing.sellerId) errors.push("Seller/shop ownership mismatch for " + listing.id);
    if (!brandSlugs.has(listing.brandSlug)) errors.push("Unknown brand for " + listing.id);
    if (!Number.isInteger(listing.price) || listing.price < 0) errors.push("Invalid price for " + listing.id);
    if (!Number.isInteger(listing.stock) || listing.stock < 0) errors.push("Invalid stock for " + listing.id);
    if (listing.currency !== "INR") errors.push("Unexpected demo currency for " + listing.id);
    if (!Object.keys(listing.attributes).length) errors.push("Missing attributes for " + listing.id);
    if (category && category.attributeKeys.some((key) => !(key in listing.attributes))) {
      errors.push("Missing category-specific attribute for " + listing.id);
    }
    if (listing.status === "published") {
      categoryCounts.set(listing.categorySlug, (categoryCounts.get(listing.categorySlug) ?? 0) + 1);
      observedShopSlugs.add(listing.shopSlug);
      observedSellerIds.add(listing.sellerId);
      observedBrandSlugs.add(listing.brandSlug);
      observedStockStates.add(listing.stock === 0 ? "out-of-stock" : listing.stock <= 5 ? "low-stock" : "in-stock");
      observedConditions.add(listing.condition);
    }
  }

  for (const category of demoCategories) {
    if (categoryCounts.get(category.slug) !== 20) {
      errors.push("Expected 20 published listings for category " + category.slug);
    }
  }
  if (demoListings.length !== 720) errors.push("Expected 720 total listings; received " + demoListings.length);
  if (publishedDemoListings.length !== 600) errors.push("Expected 600 published listings; received " + publishedDemoListings.length);
  if (draftDemoListings.length !== 60) errors.push("Expected 60 draft listings; received " + draftDemoListings.length);
  if (suspendedDemoListings.length !== 60) errors.push("Expected 60 suspended listings; received " + suspendedDemoListings.length);
  if (demoCategories.length !== 30) errors.push("Expected 30 categories; received " + demoCategories.length);
  if (categoryBySlug.size !== demoCategories.length) errors.push("Category slugs must be unique");
  if (demoShops.length !== 45) errors.push("Expected 45 shops; received " + demoShops.length);
  if (shopBySlug.size !== demoShops.length || shopIds.size !== demoShops.length) errors.push("Shop IDs and slugs must be unique");
  if (demoSellers.length !== 30) errors.push("Expected 30 sellers; received " + demoSellers.length);
  if (sellerIds.size !== demoSellers.length) errors.push("Seller IDs must be unique");
  if (demoBrands.length !== 24) errors.push("Expected 24 brands; received " + demoBrands.length);
  if (brandSlugs.size !== demoBrands.length) errors.push("Brand slugs must be unique");
  if (observedShopSlugs.size !== demoShops.length) errors.push("Every synthetic shop must have at least one published listing");
  if (observedSellerIds.size !== demoSellers.length) errors.push("Every synthetic seller must have at least one published listing");
  if (observedBrandSlugs.size !== demoBrands.length) errors.push("Every synthetic brand must have at least one published listing");
  if (observedStockStates.size !== 3) errors.push("Published listings must cover in-stock, low-stock and out-of-stock states");
  if (observedConditions.size !== 2) errors.push("Published listings must cover new and refurbished demo conditions");
  if (featuredProducts.length !== 4 || featuredProducts.some((listing) => listing.stock <= 0)) {
    errors.push("Homepage featured demo items must be four published, in-stock synthetic listings");
  }
  if (filterDemoListings({ q: "synthetic test listing" }).length !== 600) errors.push("Search self-check did not return all published demo listings");
  if (filterDemoListings({ q: "no-such-demo-product-xyz" }).length !== 0) errors.push("Zero-result search self-check failed");
  const exampleListing = publishedDemoListings[0];
  if (!exampleListing) {
    errors.push("A published listing is required for filter self-checks");
  } else {
    if (filterDemoListings({ q: exampleListing.sku }).length !== 1) errors.push("SKU search self-check failed");
    if (filterDemoListings({ category: exampleListing.categorySlug }).length !== 20) errors.push("Category filter self-check failed");
    const shopResults = filterDemoListings({ shop: exampleListing.shopSlug });
    if (!shopResults.length || shopResults.some((listing) => listing.shopSlug !== exampleListing.shopSlug)) errors.push("Shop filter self-check failed");
    const brandResults = filterDemoListings({ brand: exampleListing.brandSlug });
    if (!brandResults.length || brandResults.some((listing) => listing.brandSlug !== exampleListing.brandSlug)) errors.push("Brand filter self-check failed");
    const refurbishedResults = filterDemoListings({ condition: "refurbished" });
    const newResults = filterDemoListings({ condition: "new" });
    if (!refurbishedResults.length || refurbishedResults.some((listing) => listing.condition !== "refurbished")) errors.push("Refurbished condition filter self-check failed");
    if (!newResults.length || newResults.some((listing) => listing.condition !== "new")) errors.push("New condition filter self-check failed");
    const exactPriceResults = filterDemoListings({ minPrice: exampleListing.price, maxPrice: exampleListing.price });
    if (!exactPriceResults.length || exactPriceResults.some((listing) => listing.price !== exampleListing.price)) errors.push("Exact price-range filter self-check failed");
  }
  if (filterDemoListings({ stock: "out-of-stock" }).some((listing) => listing.stock !== 0)) errors.push("Out-of-stock filter self-check failed");
  if (filterDemoListings({ stock: "in-stock" }).some((listing) => listing.stock <= 0)) errors.push("In-stock filter self-check failed");
  if (filterDemoListings({ stock: "low-stock" }).some((listing) => listing.stock <= 0 || listing.stock > 5)) errors.push("Low-stock filter self-check failed");
  const firstPageIds = publishedDemoListings.slice(0, 24).map((listing) => listing.id);
  const secondPageIds = publishedDemoListings.slice(24, 48).map((listing) => listing.id);
  if (firstPageIds.length !== 24 || secondPageIds.length !== 24 || firstPageIds.some((id) => secondPageIds.includes(id))) {
    errors.push("Demo pagination fixture self-check failed");
  }
  const ascending = filterDemoListings({ sort: "price-low" });
  const descending = filterDemoListings({ sort: "price-high" });
  if (ascending.some((listing, index) => index > 0 && listing.price < ascending[index - 1].price)) errors.push("Ascending price sort self-check failed");
  if (descending.some((listing, index) => index > 0 && listing.price > descending[index - 1].price)) errors.push("Descending price sort self-check failed");
  const nameSorted = filterDemoListings({ sort: "name" });
  if (nameSorted.some((listing, index) => index > 0 && listing.name.localeCompare(nameSorted[index - 1].name) < 0)) errors.push("Name sort self-check failed");
  if (Math.ceil(publishedDemoListings.length / 24) !== 25 || publishedDemoListings.slice(24 * 24).length !== 24) {
    errors.push("Expected 25 full catalogue pages at 24 listings per page");
  }
  if (demoListings.filter((listing) => listing.status !== "published").some((listing) => getPublishedDemoListingBySlug(listing.slug))) {
    errors.push("Non-public listing is accessible through the public slug lookup");
  }
  return errors;
}

const datasetErrors = validateDemoDataset();
if (datasetErrors.length > 0) {
  throw new Error("Synthetic marketplace dataset failed validation: " + datasetErrors.join("; "));
}
