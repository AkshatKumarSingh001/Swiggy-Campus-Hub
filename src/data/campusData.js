export const CAMPUS_INFO = {
  name: 'VIT Bhopal University',
  location: 'Kothri Kalan, Madhya Pradesh',
  pincode: '466114',
  email: 'ananya.24bce@vitbhopal.ac.in',
  emailDomain: '@vitbhopal.ac.in',
  initialRewards: 140,
  initialBatchCount: 38,
  batchCapacity: 50,
  batchMinThreshold: 40,
  initialCutoffSeconds: 1 * 3600 + 42 * 60 + 10, // 01:42:10
  shuttleFlatFee: 39,
};

export const MCP_SERVERS = [
  {
    id: 'food',
    url: 'https://mcp.swiggy.com/food',
    shortLabel: 'mcp.swiggy.com/food',
    toolsCount: 20,
    domain: 'Food & Shuttle Batching',
  },
  {
    id: 'im',
    url: 'https://mcp.swiggy.com/im',
    shortLabel: 'mcp.swiggy.com/im',
    toolsCount: 16,
    domain: 'Instamart Night Pod',
  },
  {
    id: 'dineout',
    url: 'https://mcp.swiggy.com/dineout',
    shortLabel: 'mcp.swiggy.com/dineout',
    toolsCount: 11,
    domain: 'Campus Rewards & Dineout',
  },
];

export const MCP_TOOLS = [
  {
    name: 'search_campus_menus',
    server: 'mcp.swiggy.com/food',
    serverUrl: 'https://mcp.swiggy.com/food',
    description: 'Queries canteen & travel-resilient shuttle menus',
  },
  {
    name: 'check_batch_pool',
    server: 'mcp.swiggy.com/food',
    serverUrl: 'https://mcp.swiggy.com/food',
    description: 'Reads live van fill rate & cutoff timer',
  },
  {
    name: 'build_pooled_cart',
    server: 'mcp.swiggy.com/food',
    serverUrl: 'https://mcp.swiggy.com/food',
    description: 'Constructs roommate basket & UPI split requests',
  },
  {
    name: 'sync_pod_and_rewards',
    server: 'mcp.swiggy.com/im',
    serverUrl: 'https://mcp.swiggy.com/im',
    description: 'Unlocks Night Pod OTP & syncs rewards/Dineout',
  },
];

export const CANTEEN_OUTLETS = [
  {
    id: 'ub',
    name: 'Underbelly (UB)',
    tokenPrefix: 'UB',
    defaultToken: 'UB-204',
    waitMinutes: 8,
    status: 'In Stock',
    statusTone: 'green',
    location: 'Academic Block Court',
    rating: '4.4',
    items: [
      { id: 'ub-1', name: 'Paneer Roll', price: 90, tag: 'Bestseller', veg: true, outletId: 'ub', outletName: 'Underbelly (UB)' },
      { id: 'ub-2', name: 'Cold Coffee', price: 65, tag: 'Chilled', veg: true, outletId: 'ub', outletName: 'Underbelly (UB)' },
      { id: 'ub-3', name: 'Veg Maggi Bowl', price: 55, tag: 'Fast Prep', veg: true, outletId: 'ub', outletName: 'Underbelly (UB)' },
    ],
  },
  {
    id: 'mayuri',
    name: 'Mayuri',
    tokenPrefix: 'MY',
    defaultToken: 'MY-118',
    waitMinutes: 14,
    status: 'Low',
    statusTone: 'amber',
    location: 'Central Mess Plaza',
    rating: '4.1',
    items: [
      { id: 'my-1', name: 'Masala Dosa', price: 80, tag: 'Hot Griddle', veg: true, outletId: 'mayuri', outletName: 'Mayuri' },
      { id: 'my-2', name: 'Chole Bhature', price: 110, tag: 'Few Left', veg: true, outletId: 'mayuri', outletName: 'Mayuri' },
      { id: 'my-3', name: 'Filter Coffee', price: 40, tag: 'Fresh Brew', veg: true, outletId: 'mayuri', outletName: 'Mayuri' },
    ],
  },
  {
    id: 'bistro',
    name: 'Bistro',
    tokenPrefix: 'BT',
    defaultToken: 'BT-087',
    waitMinutes: 5,
    status: 'In Stock',
    statusTone: 'green',
    location: 'Library Promenade',
    rating: '4.5',
    items: [
      { id: 'bt-1', name: 'Grilled Cheese Sandwich', price: 95, tag: '5 min Prep', veg: true, outletId: 'bistro', outletName: 'Bistro' },
      { id: 'bt-2', name: 'Peri-Peri Fries', price: 85, tag: 'Shareable', veg: true, outletId: 'bistro', outletName: 'Bistro' },
      { id: 'bt-3', name: 'Iced Tea', price: 50, tag: 'Lemon', veg: true, outletId: 'bistro', outletName: 'Bistro' },
    ],
  },
];

export const SHUTTLE_SLOTS = [
  {
    id: 'sat-6',
    label: 'Sat 6:00 PM',
    route: 'Bhopal & Sehore',
    displayLabel: 'Sat 6:00 PM (Bhopal & Sehore)',
    lockedOrdersOffset: 0,
    status: 'CONFIRMED',
    cutoffSeconds: 1 * 3600 + 42 * 60 + 10,
    dropBay: 'Approved Campus Drop Bay',
  },
  {
    id: 'sat-830',
    label: 'Sat 8:30 PM',
    route: 'Bhopal & Sehore',
    displayLabel: 'Sat 8:30 PM (Bhopal & Sehore)',
    lockedOrdersOffset: -11,
    status: 'FILLING',
    cutoffSeconds: 4 * 3600 + 12 * 60 + 10,
    dropBay: 'Approved Campus Drop Bay',
  },
  {
    id: 'sun-6',
    label: 'Sun 6:00 PM',
    route: 'Bhopal & Sehore',
    displayLabel: 'Sun 6:00 PM (Bhopal & Sehore)',
    lockedOrdersOffset: -16,
    status: 'FILLING',
    cutoffSeconds: 25 * 3600 + 42 * 60 + 10,
    dropBay: 'Approved Campus Drop Bay',
  },
];

export const SHUTTLE_RESTAURANTS = [
  {
    id: 'bhopal-biryani',
    name: 'Bhopal Biryani House',
    hub: 'Bhopal',
    distanceKm: 60,
    hubLabel: 'Bhopal · ~60 km',
    rating: '4.5',
    packaging: 'Thermal sealed handi',
    items: [
      {
        id: 'bb-1',
        name: 'Hyderabadi Chicken Biryani',
        price: 240,
        veg: false,
        travelResilient: true,
        aiPick: true,
        restaurantId: 'bhopal-biryani',
        restaurantName: 'Bhopal Biryani House',
        hub: 'Bhopal (~60 km)',
        note: 'Foil-lined thermal box · Holds 62°C',
      },
      {
        id: 'bb-2',
        name: 'Paneer Dum Biryani',
        price: 210,
        veg: true,
        travelResilient: true,
        aiPick: false,
        restaurantId: 'bhopal-biryani',
        restaurantName: 'Bhopal Biryani House',
        hub: 'Bhopal (~60 km)',
        note: 'Served with sealed mirchi ka salan',
      },
    ],
  },
  {
    id: 'crust-fire',
    name: 'Crust & Fire Pizza',
    hub: 'Sehore',
    distanceKm: 27,
    hubLabel: 'Sehore · ~27 km',
    rating: '4.3',
    packaging: 'Vented crisp carton',
    items: [
      {
        id: 'cf-1',
        name: 'Farmhouse Medium Pizza',
        price: 235,
        veg: true,
        travelResilient: true,
        aiPick: true,
        restaurantId: 'crust-fire',
        restaurantName: 'Crust & Fire Pizza',
        hub: 'Sehore (~27 km)',
        note: 'Vented corrugated box · Anti-soggy',
      },
      {
        id: 'cf-2',
        name: 'Garlic Breadsticks',
        price: 120,
        veg: true,
        travelResilient: true,
        aiPick: false,
        restaurantId: 'crust-fire',
        restaurantName: 'Crust & Fire Pizza',
        hub: 'Sehore (~27 km)',
        note: 'Sealed dip cup included',
      },
    ],
  },
  {
    id: 'burger-barn',
    name: 'Burger Barn',
    hub: 'Bhopal',
    distanceKm: 60,
    hubLabel: 'Bhopal · ~60 km',
    rating: '4.4',
    packaging: 'Deconstructed bun wrap',
    items: [
      {
        id: 'bg-1',
        name: 'Crispy Peri-Peri Burger Combo',
        price: 195,
        veg: true,
        travelResilient: true,
        aiPick: true,
        restaurantId: 'burger-barn',
        restaurantName: 'Burger Barn',
        hub: 'Bhopal (~60 km)',
        note: 'Crisp wrap + fries vent sleeve',
      },
      {
        id: 'bg-2',
        name: 'Double Patty Smash Burger',
        price: 220,
        veg: false,
        travelResilient: true,
        aiPick: false,
        restaurantId: 'burger-barn',
        restaurantName: 'Burger Barn',
        hub: 'Bhopal (~60 km)',
        note: 'Double foil insulated pouch',
      },
    ],
  },
];

// Exact Slide 3 preset: 220 + 195 + 195 = 610, + ₹39 flat fee = 649, / 3 = ₹216.33 / student
export const GROUP_BASKET_PRESET = {
  roomLabel: 'Room 402 · Boys Hostel Block 1',
  members: [
    {
      name: 'You',
      room: 'Room 402',
      item: {
        id: 'bg-2',
        name: 'Double Patty Smash Burger',
        price: 220,
        restaurantName: 'Burger Barn',
        hub: 'Bhopal · ~60 km',
      },
    },
    {
      name: 'Aarav',
      room: 'Room 402',
      item: {
        id: 'bg-1',
        name: 'Crispy Peri-Peri Burger Combo',
        price: 195,
        restaurantName: 'Burger Barn',
        hub: 'Bhopal · ~60 km',
      },
    },
    {
      name: 'Rohan',
      room: 'Room 402',
      item: {
        id: 'bg-1',
        name: 'Crispy Peri-Peri Burger Combo',
        price: 195,
        restaurantName: 'Burger Barn',
        hub: 'Bhopal · ~60 km',
      },
    },
  ],
  subtotal: 610,
  flatFee: 39,
  total: 649,
  perStudent: 216.33,
};

export const HOSTEL_BLOCKS = [
  {
    id: 'boys-1',
    name: 'Boys Hostel Block 1',
    shortName: 'Boys Hostel Block 1',
    demandStat: '71.4% late-night demand',
    podId: 'POD-B1-GF',
    lobbyNote: 'Ground Floor Lobby · Near Warden Desk',
  },
  {
    id: 'girls-1',
    name: 'Girls Hostel Block 1',
    shortName: 'Girls Hostel Block 1',
    demandStat: '84.6% late-night demand',
    podId: 'POD-G1-GF',
    lobbyNote: 'Ground Floor Lobby · Biometric Access Zone',
  },
];

export const INITIAL_POD_INVENTORY = {
  'boys-1': [
    { id: 'sku-1', name: 'Kurkure Puffcorn', mrp: 20, stock: 14, bay: 'A1', category: 'Crisps' },
    { id: 'sku-2', name: 'Britannia Milk Bikis', mrp: 30, stock: 9, bay: 'A3', category: 'Biscuits' },
    { id: 'sku-3', name: 'Cadbury Dairy Milk Silk', mrp: 85, stock: 6, bay: 'B2', category: 'Chocolate' },
    { id: 'sku-4', name: 'Maggi Cuppa Noodles', mrp: 50, stock: 11, bay: 'C1', category: 'Instant Meal' },
    { id: 'sku-5', name: 'Nescafe Chilled Cold Coffee', mrp: 40, stock: 4, bay: 'D4', category: 'Beverage' },
  ],
  'girls-1': [
    { id: 'sku-1', name: 'Kurkure Puffcorn', mrp: 20, stock: 11, bay: 'A1', category: 'Crisps' },
    { id: 'sku-2', name: 'Britannia Milk Bikis', mrp: 30, stock: 7, bay: 'A3', category: 'Biscuits' },
    { id: 'sku-3', name: 'Cadbury Dairy Milk Silk', mrp: 85, stock: 5, bay: 'B2', category: 'Chocolate' },
    { id: 'sku-4', name: 'Maggi Cuppa Noodles', mrp: 50, stock: 9, bay: 'C1', category: 'Instant Meal' },
    { id: 'sku-5', name: 'Nescafe Chilled Cold Coffee', mrp: 40, stock: 3, bay: 'D4', category: 'Beverage' },
  ],
};

export const REWARD_OFFERS = [
  {
    id: 'shuttle-waiver',
    pointsCost: 100,
    title: '₹39 Off Shuttle Fee',
    subtitle: 'Free weekend batch-drop',
    extendsServer: 'https://mcp.swiggy.com/food',
    serverShort: 'mcp.swiggy.com/food',
  },
  {
    id: 'dineout-pass',
    pointsCost: 150,
    title: 'Bhopal Weekend Dineout Pass',
    subtitle: 'Up to 30% off city outlets',
    extendsServer: 'https://mcp.swiggy.com/dineout',
    serverShort: 'mcp.swiggy.com/dineout',
  },
];

export const INITIAL_MCP_LOGS = [
  {
    id: 'req_01',
    timestamp: '21:31:02',
    latencyMs: 118,
    toolName: 'check_batch_pool',
    extendsServer: 'https://mcp.swiggy.com/food',
    extendsLabel: 'mcp.swiggy.com/food',
    summary: 'Geofence 466114 detected · Sat 6:00 PM van confirmed',
    payload: {
      jsonrpc: '2.0',
      id: 'req_01',
      method: 'tools/call',
      params: {
        name: 'check_batch_pool',
        extends_server: 'https://mcp.swiggy.com/food',
        arguments: {
          campus_pincode: '466114',
          slot: 'Sat 6:00 PM',
          hubs: ['Sehore (27km)', 'Bhopal (60km)'],
        },
      },
      result: {
        status: 'CONFIRMED',
        locked_orders: 38,
        capacity: 50,
        min_threshold: 40,
        cutoff_remaining: '01:42:10',
        flat_student_fee_inr: 39,
      },
    },
  },
];

export function formatCountdown(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export function formatClockNow() {
  const now = new Date();
  return [now.getHours(), now.getMinutes(), now.getSeconds()]
    .map((v) => String(v).padStart(2, '0'))
    .join(':');
}
