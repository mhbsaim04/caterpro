import type { UserRole } from "@/components/auth-provider"

export type PackageCategory =
  | "Weddings & Galas"
  | "Corporate Events"
  | "Family Gatherings"
  | "Cocktail & Social"

export interface MenuItemDetail {
  name: string
  description?: string
  category?: string
  image?: string
}

export type MenuItem = string | MenuItemDetail

export interface MenuSection {
  title: string
  items: MenuItem[]
}

export interface PackageReview {
  id: string
  author: string
  eventType: string
  rating: number
  comment: string
  date: string
}

export interface CateringPackage {
  id: string
  title: string
  category: PackageCategory
  catererName: string
  catererEmail: string
  catererCity: string
  pricePerGuest: number
  serviceFee: number
  minGuests: number
  maxGuests: number
  rating: number
  reviewCount: number
  image: string
  images?: string[]
  shortDescription: string
  description: string
  menuSections: MenuSection[]
  inclusions: string[]
  reviews: PackageReview[]
  status: "active" | "draft"
  featured?: boolean
}

export type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "Preparing"
  | "In Progress"
  | "Completed"
  | "Paid"
  | "Rejected"
  | "Cancelled"

export interface BookingRecord {
  id: string
  packageId: string
  packageTitle: string
  catererName: string
  catererEmail: string
  customerName: string
  customerEmail: string
  eventType: string
  eventDate: string
  eventLocation: string
  guestCount: number
  pricePerGuest: number
  serviceFee: number
  totalAmount: number
  specialRequirements: string
  status: BookingStatus
  paymentStatus: "Unpaid" | "Paid"
  paymentMethod?: string
  paymentReference?: string
  paidAt?: string
  createdAt: string
  review?: {
    rating: number
    comment: string
    submittedAt: string
  }
}

export interface Testimonial {
  id: string
  author: string
  eventType: string
  rating: number
  comment: string
  date: string
  packageId: string
  packageTitle: string
}

export interface ServiceCategory {
  id: string
  name: PackageCategory
  description: string
  image?: string
  active: boolean
}

export interface PartnerBusiness {
  id: string
  businessName: string
  ownerName: string
  email: string
  city: string
  specialty: string
  status: "Approved" | "Pending" | "Suspended"
  packagesCount: number
  completedEvents: number
}

export interface PlatformUserRecord {
  id: string
  name: string
  email: string
  role: UserRole
  businessName?: string
  status: "Active" | "Suspended"
  joinedAt: string
}

export const INITIAL_PACKAGES: CateringPackage[] = [
  {
    id: "grand-royal-banquet",
    title: "Grand Royal Banquet Package",
    category: "Weddings & Galas",
    catererName: "Saffron & Linen Culinary",
    catererEmail: "tariq@saffronlinen.com",
    catererCity: "Austin, TX",
    pricePerGuest: 48,
    serviceFee: 350,
    minGuests: 80,
    maxGuests: 450,
    rating: 4.9,
    reviewCount: 64,
    image: "/images/hero-banquet.jpg",
    shortDescription:
      "Full-service multi-course banquet with live carving station, artisanal grazing, and uniformed hospitality staff.",
    description:
      "Designed for milestone weddings, receptions, and formal galas. Saffron & Linen Culinary delivers seamless banquet execution from passed hors d'oeuvres through late-evening dessert service, complete with fine china, linen napkins, and on-site captains.",
    menuSections: [
      {
        title: "Passed Hors d'Oeuvres",
        items: [
          "Smoked Salmon Blini with Crème Fraîche",
          "Wild Mushroom & Truffle Tartlets",
          "Charred Lamb Skewer with Mint Gremolata",
        ],
      },
      {
        title: "Main Courses & Carving",
        items: [
          "Herb-Crusted Beef Tenderloin with Red Wine Jus",
          "Pan-Seared Atlantic Salmon with Citrus Beurre Blanc",
          "Roasted Heirloom Carrots & Garlic Fingerling Potatoes",
        ],
      },
      {
        title: "Desserts & Beverages",
        items: [
          "Layered Tiramisu & Pistachio Panna Cotta Shooters",
          "Artisan Coffee, Tea & Infused Citrus Water Bar",
        ],
      },
    ],
    inclusions: [
      "Uniformed waitstaff & banquet captain",
      "Porcelain dinnerware, flatware & glassware",
      "Buffet & carving station setup with copper chafers",
      "Full venue kitchen & dining cleanup",
    ],
    reviews: [
      {
        id: "rev-1",
        author: "Amira & Daniel K.",
        eventType: "Wedding Reception (220 Guests)",
        rating: 5,
        comment:
          "Every course arrived piping hot and our guests raved about the herb-crusted tenderloin and warm hospitality.",
        date: "2026-11-18",
      },
      {
        id: "rev-2",
        author: "Selena Morales",
        eventType: "Charity Gala (160 Guests)",
        rating: 5,
        comment:
          "Transparent pricing from day one and effortless coordination with our venue coordinator.",
        date: "2026-10-04",
      },
    ],
    status: "active",
    featured: true,
  },
  {
    id: "executive-summit-plated",
    title: "Executive Plated Summit Menu",
    category: "Corporate Events",
    catererName: "Atelier Kitchen Co.",
    catererEmail: "hello@atelierkitchen.com",
    catererCity: "Dallas, TX",
    pricePerGuest: 36,
    serviceFee: 220,
    minGuests: 25,
    maxGuests: 200,
    rating: 4.8,
    reviewCount: 41,
    image: "/images/hero-plated.jpg",
    shortDescription:
      "Chef-plated three-course corporate lunch or dinner tailored for leadership summits, board meetings, and offsites.",
    description:
      "Refined, punctual, and dietary-inclusive plated dining engineered for corporate schedules. Every plate is clearly labeled for vegan, dairy-free, and gluten-free guests so teams dine smoothly without delays.",
    menuSections: [
      {
        title: "First Course",
        items: [
          "Baby Kale & Honeycrisp Salad with Toasted Pepitas",
          "Roasted Butternut Squash Velouté",
        ],
      },
      {
        title: "Plated Entrees",
        items: [
          "Seared Duck Breast or Lemon-Thyme Chicken Supreme",
          "Wild Mushroom Risotto (Vegan / Gluten-Free Option)",
          "Charred Broccolini & Whipped Parsnip Purée",
        ],
      },
      {
        title: "Finish",
        items: [
          "Dark Chocolate Ganache Tart with Sea Salt",
          "Cold-Pressed Juices & Espresso Service",
        ],
      },
    ],
    inclusions: [
      "Dedicated corporate event lead",
      "Individual dietary preference cards",
      "Zero-disruption synchronized table service",
      "Itemized corporate invoice after completion",
    ],
    reviews: [
      {
        id: "rev-3",
        author: "Marcus Vance",
        eventType: "Annual Leadership Offsite (85 Guests)",
        rating: 5,
        comment:
          "Prompt service within our tight 50-minute keynote break. Presentation felt like a Michelin dining room.",
        date: "2026-11-29",
      },
    ],
    status: "active",
    featured: true,
  },
  {
    id: "modern-conference-buffet",
    title: "Modern Conference & Workshop Spread",
    category: "Corporate Events",
    catererName: "Saffron & Linen Culinary",
    catererEmail: "tariq@saffronlinen.com",
    catererCity: "Austin, TX",
    pricePerGuest: 29,
    serviceFee: 180,
    minGuests: 20,
    maxGuests: 250,
    rating: 4.8,
    reviewCount: 52,
    image: "/images/pkg-corporate.jpg",
    shortDescription:
      "Energizing seasonal grain bowls, artisan flatbreads, and hot buffet selections built for all-day team events.",
    description:
      "Keep conference attendees energized with balanced, colorful buffet stations featuring locally sourced proteins, warm roasted vegetables, and artisanal bakery pairings.",
    menuSections: [
      {
        title: "Build-Your-Own Power Bowls",
        items: [
          "Herb-Grilled Chicken & Chimichurri Steak",
          "Harissa-Roasted Chickpeas & Farro Pilaf",
          "Avocado Crema, Pickled Red Onion & Feta",
        ],
      },
      {
        title: "Artisan Sides & Sandwiches",
        items: [
          "Caprese & Pesto Focaccia Squares",
          "Mediterranean Quinoa & Cucumber Salad",
        ],
      },
      {
        title: "Afternoon Refreshers",
        items: [
          "Assorted Brioche Pastries & Seasonal Fruit Skewers",
          "Sparkling Botanical Lemonades & Brewed Tea",
        ],
      },
    ],
    inclusions: [
      "Full buffet risers, chaffers & serving utensils",
      "Eco-friendly bamboo or ceramic plate upgrade",
      "Allergen signage on every dish",
      "Setup 60 minutes prior to service",
    ],
    reviews: [],
    status: "active",
    featured: true,
  },
  {
    id: "twilight-cocktail-canapes",
    title: "Twilight Cocktail & Canapé Soirée",
    category: "Cocktail & Social",
    catererName: "Velvet Tray Hospitality",
    catererEmail: "events@velvettray.com",
    catererCity: "Houston, TX",
    pricePerGuest: 34,
    serviceFee: 240,
    minGuests: 30,
    maxGuests: 300,
    rating: 4.9,
    reviewCount: 37,
    image: "/images/pkg-cocktail.jpg",
    shortDescription:
      "Elevated tray-passed bites, curated charcuterie displays, and signature mocktail pairings for networking mixers.",
    description:
      "Crafted for gallery openings, engagement parties, and evening VIP receptions where guests mingle freely. Bite-sized culinary craftsmanship paired with crisp presentation.",
    menuSections: [
      {
        title: "Tray-Passed Canapés (6 Selections)",
        items: [
          "Seared Tuna Tataki on Crispy Rice Cake",
          "Whipped Goat Cheese & Fig Crostini",
          "Mini Beef Wellington with Horseradish Crème",
          "Spicy Mango & Avocado Crisp (Vegan)",
        ],
      },
      {
        title: "Grazing Table",
        items: [
          "Artisanal Aged Cheeses, Honeycomb & Marinated Olives",
          "Lavash Crackers, Grissini & Seasonal Grapes",
        ],
      },
      {
        title: "Zero-Proof Signature Bar",
        items: [
          "Blood Orange Rosemary Spritz",
          "Ginger Peach Fizz & Sparkling Mineral Water",
        ],
      },
    ],
    inclusions: [
      "Circulating cocktail servers",
      "Slate & brass serving trays",
      "Cocktail napkins & garnish station",
    ],
    reviews: [],
    status: "active",
    featured: true,
  },
  {
    id: "garden-family-celebration",
    title: "Garden Harvest Family Feast",
    category: "Family Gatherings",
    catererName: "Saffron & Linen Culinary",
    catererEmail: "tariq@saffronlinen.com",
    catererCity: "Austin, TX",
    pricePerGuest: 31,
    serviceFee: 160,
    minGuests: 20,
    maxGuests: 140,
    rating: 4.7,
    reviewCount: 29,
    image: "/images/pkg-family.jpg",
    shortDescription:
      "Warm family-style roast platters, crusty sourdough, vibrant Mediterranean salads, and rustic fruit tarts.",
    description:
      "Ideal for anniversaries, graduation parties, backyard celebrations, and warm family gatherings. Generous shared platters invite everyone around the table.",
    menuSections: [
      {
        title: "Shared Table Starters",
        items: [
          "Charred Flatbreads with Hummus & Whipped Ricotta",
          "Heirloom Tomato & Burrata Platter with Basil Oil",
        ],
      },
      {
        title: "Family-Style Mains",
        items: [
          "Garlic & Rosemary Roasted Free-Range Chicken",
          "Slow-Braised Beef Short Ribs with Gremolata",
          "Lemon Herb Couscous & Grilled Summer Vegetables",
        ],
      },
      {
        title: "Sweet Finish",
        items: [
          "Rustic Berry Galettes & Lemon Posset Cups",
          "Fresh Mint Iced Tea & Citrus Punch",
        ],
      },
    ],
    inclusions: [
      "Serving platters, tongs & family-style bowls",
      "Setup & post-meal packing of leftovers",
      "Friendly on-site service attendant",
    ],
    reviews: [],
    status: "active",
    featured: false,
  },
  {
    id: "intimate-milestone-dinner",
    title: "Intimate Chef's Table Experience",
    category: "Family Gatherings",
    catererName: "Atelier Kitchen Co.",
    catererEmail: "hello@atelierkitchen.com",
    catererCity: "Dallas, TX",
    pricePerGuest: 54,
    serviceFee: 280,
    minGuests: 12,
    maxGuests: 50,
    rating: 5.0,
    reviewCount: 19,
    image: "/images/hero-plated.jpg",
    shortDescription:
      "Private chef-led four-course tasting menu prepared and plated live at your home or boutique venue.",
    description:
      "Turn private anniversaries or executive dinners into an unforgettable culinary evening with an on-site chef and personalized printed menus.",
    menuSections: [
      {
        title: "Four-Course Tasting",
        items: [
          "Amuse-Bouche: Chilled Melon & Basil Gazpacho Shot",
          "Starter: Seared Scallop with Saffron Corn Purée",
          "Main: Prime Filet Mignon or Wild Sea Bass",
          "Dessert: Warm Valrhona Chocolate Fondant",
        ],
      },
    ],
    inclusions: [
      "On-site private chef & sous chef",
      "Custom printed keepsake menus",
      "Fine tableware & kitchen spotless guarantee",
    ],
    reviews: [],
    status: "active",
    featured: false,
  },
]

export const INITIAL_BOOKINGS: BookingRecord[] = [
  {
    id: "BK-2026-101",
    packageId: "grand-royal-banquet",
    packageTitle: "Grand Royal Banquet Package",
    catererName: "Saffron & Linen Culinary",
    catererEmail: "tariq@saffronlinen.com",
    customerName: "Nadia Rahman",
    customerEmail: "nadia@example.com",
    eventType: "Wedding Reception",
    eventDate: "2027-02-14",
    eventLocation: "Rosewood Conservatory, Austin, TX",
    guestCount: 150,
    pricePerGuest: 48,
    serviceFee: 350,
    totalAmount: 7550,
    specialRequirements:
      "Please provide 18 halal-certified and 12 vegan plated entrees clearly marked at table 4 and 9.",
    status: "Confirmed",
    paymentStatus: "Unpaid",
    createdAt: "2026-12-18",
  },
  {
    id: "BK-2026-102",
    packageId: "modern-conference-buffet",
    packageTitle: "Modern Conference & Workshop Spread",
    catererName: "Saffron & Linen Culinary",
    catererEmail: "tariq@saffronlinen.com",
    customerName: "Nadia Rahman",
    customerEmail: "nadia@example.com",
    eventType: "Corporate Quarterly Summit",
    eventDate: "2027-01-22",
    eventLocation: "Capitol Innovation Hub, Floor 5, Austin, TX",
    guestCount: 65,
    pricePerGuest: 29,
    serviceFee: 180,
    totalAmount: 2065,
    specialRequirements:
      "Setup must be completed by 11:15 AM before keynote finishes. Nut-free dessert labeling required.",
    status: "Pending",
    paymentStatus: "Unpaid",
    createdAt: "2026-12-27",
  },
  {
    id: "BK-2026-103",
    packageId: "garden-family-celebration",
    packageTitle: "Garden Harvest Family Feast",
    catererName: "Saffron & Linen Culinary",
    catererEmail: "tariq@saffronlinen.com",
    customerName: "Nadia Rahman",
    customerEmail: "nadia@example.com",
    eventType: "Family Anniversary Dinner",
    eventDate: "2026-12-20",
    eventLocation: "Barton Creek Courtyard Pavilion, Austin, TX",
    guestCount: 45,
    pricePerGuest: 31,
    serviceFee: 160,
    totalAmount: 1555,
    specialRequirements:
      "Outdoor patio heating lamps available; please arrange buffet under covered pergola.",
    status: "Completed",
    paymentStatus: "Unpaid",
    createdAt: "2026-12-01",
  },
  {
    id: "BK-2026-104",
    packageId: "executive-summit-plated",
    packageTitle: "Executive Plated Summit Menu",
    catererName: "Atelier Kitchen Co.",
    catererEmail: "hello@atelierkitchen.com",
    customerName: "Nadia Rahman",
    customerEmail: "nadia@example.com",
    eventType: "Board Dinner",
    eventDate: "2026-11-28",
    eventLocation: "The Crescent Club, Dallas, TX",
    guestCount: 30,
    pricePerGuest: 36,
    serviceFee: 220,
    totalAmount: 1300,
    specialRequirements: "Quiet plated service during financial presentation.",
    status: "Paid",
    paymentStatus: "Paid",
    createdAt: "2026-11-05",
    review: {
      rating: 5,
      comment:
        "Immaculate timing and presentation. Payment settled right after the dinner concluded.",
      submittedAt: "2026-11-29",
    },
  },
  {
    id: "BK-2026-105",
    packageId: "twilight-cocktail-canapes",
    packageTitle: "Twilight Cocktail & Canapé Soirée",
    catererName: "Velvet Tray Hospitality",
    catererEmail: "events@velvettray.com",
    customerName: "Omar Farooq",
    customerEmail: "omar@example.com",
    eventType: "Product Launch Mixer",
    eventDate: "2027-01-30",
    eventLocation: "Silver Street Studios, Houston, TX",
    guestCount: 110,
    pricePerGuest: 34,
    serviceFee: 240,
    totalAmount: 3980,
    specialRequirements: "Continuous passed canapes from 6:30 PM to 9:00 PM.",
    status: "Preparing",
    paymentStatus: "Unpaid",
    createdAt: "2026-12-22",
  },
]

export const INITIAL_CATEGORIES: ServiceCategory[] = [
  {
    id: "cat-weddings",
    name: "Weddings & Galas",
    description:
      "Full-service banquets, live carving stations, and formal reception hospitality.",
    active: true,
  },
  {
    id: "cat-corporate",
    name: "Corporate Events",
    description:
      "Punctual executive lunches, conference buffets, and workshop dining.",
    active: true,
  },
  {
    id: "cat-family",
    name: "Family Gatherings",
    description:
      "Warm family-style feasts, milestone celebrations, and private chef dinners.",
    active: true,
  },
  {
    id: "cat-cocktail",
    name: "Cocktail & Social",
    description:
      "Tray-passed canapés, artisanal grazing tables, and zero-proof pairings.",
    active: true,
  },
]

export const INITIAL_PARTNERS: PartnerBusiness[] = [
  {
    id: "ptr-1",
    businessName: "Saffron & Linen Culinary",
    ownerName: "Chef Tariq Hasan",
    email: "tariq@saffronlinen.com",
    city: "Austin, TX",
    specialty: "Weddings, Corporate & Family Feasts",
    status: "Approved",
    packagesCount: 3,
    completedEvents: 84,
  },
  {
    id: "ptr-2",
    businessName: "Atelier Kitchen Co.",
    ownerName: "Elena Vance",
    email: "hello@atelierkitchen.com",
    city: "Dallas, TX",
    specialty: "Executive Plated & Private Dining",
    status: "Approved",
    packagesCount: 2,
    completedEvents: 53,
  },
  {
    id: "ptr-3",
    businessName: "Velvet Tray Hospitality",
    ownerName: "Julian Brooks",
    email: "events@velvettray.com",
    city: "Houston, TX",
    specialty: "Cocktail Soirées & Grazing Tables",
    status: "Approved",
    packagesCount: 1,
    completedEvents: 39,
  },
  {
    id: "ptr-4",
    businessName: "Olive & Ember Kitchen",
    ownerName: "Layla Mansour",
    email: "layla@oliveember.com",
    city: "San Antonio, TX",
    specialty: "Mediterranean Banquet Buffets",
    status: "Pending",
    packagesCount: 0,
    completedEvents: 0,
  },
]

export const INITIAL_USERS: PlatformUserRecord[] = [
  {
    id: "u-1",
    name: "Nadia Rahman",
    email: "nadia@example.com",
    role: "customer",
    status: "Active",
    joinedAt: "2026-09-14",
  },
  {
    id: "u-2",
    name: "Chef Tariq Hasan",
    email: "tariq@saffronlinen.com",
    role: "manager",
    status: "Active",
    joinedAt: "2026-08-03",
  },
  {
    id: "u-3",
    name: "Omar Farooq",
    email: "omar@example.com",
    role: "customer",
    status: "Active",
    joinedAt: "2026-10-21",
  },
  {
    id: "u-4",
    name: "Layla Mansour",
    email: "layla@oliveember.com",
    role: "manager",
    status: "Active",
    joinedAt: "2026-12-26",
  },
  {
    id: "u-5",
    name: "CaterPro Admin",
    email: "admin@caterpro.com",
    role: "admin",
    status: "Active",
    joinedAt: "2026-01-10",
  },
]
