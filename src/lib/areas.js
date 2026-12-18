// Google (Dec 2026): local pages for the searches people in Hyderabad actually make
// ("interior designers in Kompally", "modular kitchen Hyderabad" …). Each page has its own address,
// title, description, text, nearby areas and questions & answers (also given to Google as FAQ data).
// To add a page: copy one block, change the address (slug) and text, and add it to public/sitemap.xml.

const SUCHITRA = { name: 'Suchitra-Kompally Experience Centre', address: 'Plot 119, Suchitra Circle, Pet Basheerabad, Hyderabad – 500067', phone: '+91 90007 00930', map: 'https://maps.google.com/?q=Suchitra+Circle+Hyderabad' };
const NANAK = { name: 'Nanakramguda-Hitech City Experience Centre', address: 'Pavani Encore, adj. to Nanakramguda Tollgate, Telangana – 500075', phone: '+91 90143 00930', map: 'https://maps.google.com/?q=Pavani+Encore+Nanakramguda' };
const FACTORY = { name: 'Medchal Modular Factory', address: 'Pudur, Medchal, 5 min from ORR Exit No. 06, Hyderabad – 500033', phone: '+91 90007 00910', map: 'https://maps.google.com/?q=Pudur+Medchal' };

const COMMON_FAQ = [
  ['How long does a full home interior take?', 'Most homes are handed over in about 45 days from design sign-off, because the kitchens, wardrobes and furniture are made in our own factory in Medchal.'],
  ['What warranty do you give?', 'Our modular work comes with a 25-year warranty.'],
  ['Can I see the design before you make it?', 'Yes. We prepare a free 3D design of your rooms so you can see the layout, colours and finishes before anything is made.'],
  ['Where can I see your work in person?', 'Visit our experience centres at Suchitra-Kompally or Nanakramguda-Hitech City, or ask to see our factory in Medchal.']
];

export const AREAS = {
  'interior-designers-hyderabad': {
    title: 'Interior Designers in Hyderabad – Homes, Kitchens & Offices | Deeraj Interiors',
    description: 'Interior designers in Hyderabad with our own 15,000 sq.ft modular factory. Full home interiors, modular kitchens and wardrobes, 45-day handover, 25-year warranty and a free 3D design.',
    h1: 'Interior designers in Hyderabad',
    lead: 'Complete home and office interiors, designed by our team and made in our own modular factory in Medchal. One team from the first 3D design to the day you move in.',
    photo: '/img/living-1.jpg',
    centres: [SUCHITRA, NANAK, FACTORY],
    areasTitle: 'Areas we work in',
    areas: ['Kompally', 'Suchitra', 'Bowenpally', 'Alwal', 'Medchal', 'Bachupally', 'Nizampet', 'Kukatpally', 'Miyapur', 'Kondapur', 'Madhapur', 'Hitech City', 'Gachibowli', 'Financial District', 'Nanakramguda', 'Kokapet', 'Narsingi', 'Manikonda', 'Tellapur', 'Secunderabad'],
    faq: [
      ['Which parts of Hyderabad do you cover?', 'All of Hyderabad and Secunderabad. Our two experience centres are in Suchitra-Kompally (north) and Nanakramguda-Hitech City (west), and our factory is in Medchal.'],
      ...COMMON_FAQ
    ]
  },
  'interior-designers-kompally': {
    title: 'Interior Designers in Kompally & Suchitra, Hyderabad | Deeraj Interiors',
    description: 'Interior designers in Kompally with an experience centre at Suchitra Circle. Modular kitchens, wardrobes and full home interiors made in our Medchal factory. Free 3D design.',
    h1: 'Interior designers in Kompally & Suchitra',
    lead: 'Visit our Suchitra-Kompally experience centre to see kitchens, wardrobes and finishes in person. Your interiors are made nearby in our own factory in Medchal.',
    photo: '/img/kitchen-1.jpg',
    centres: [SUCHITRA, FACTORY],
    areasTitle: 'Areas served from our Suchitra-Kompally centre',
    areas: ['Kompally', 'Suchitra', 'Pet Basheerabad', 'Jeedimetla', 'Quthbullapur', 'Dulapally', 'Bowenpally', 'Alwal', 'Bollarum', 'Medchal', 'Gundlapochampally', 'Bachupally', 'Nizampet', 'Kukatpally', 'Shamirpet'],
    faq: [
      ['Where is your Kompally experience centre?', 'Plot 119, Suchitra Circle, Pet Basheerabad, Hyderabad – 500067. Call +91 90007 00930 before you visit.'],
      ...COMMON_FAQ.slice(0, 3)
    ]
  },
  'interior-designers-hitech-city': {
    title: 'Interior Designers in Hitech City, Gachibowli & Nanakramguda | Deeraj Interiors',
    description: 'Interior designers near Hitech City, Gachibowli, Financial District and Kokapet, with an experience centre at Nanakramguda. Modular kitchens, wardrobes, full homes and offices.',
    h1: 'Interior designers in Hitech City, Gachibowli & Nanakramguda',
    lead: 'Our Nanakramguda experience centre, next to the tollgate, is a short drive from Gachibowli, the Financial District and Kokapet. Come and see the materials, then get a free 3D design of your home.',
    photo: '/img/bedroom-1.jpg',
    centres: [NANAK],
    areasTitle: 'Areas served from our Nanakramguda centre',
    areas: ['Nanakramguda', 'Financial District', 'Gachibowli', 'Kokapet', 'Narsingi', 'Puppalaguda', 'Manikonda', 'Raidurg', 'Hitech City', 'Madhapur', 'Kondapur', 'Gopanpally', 'Tellapur', 'Kollur', 'Neopolis'],
    faq: [
      ['Where is your Hitech City experience centre?', '1st Floor, Pavani Encore, Narsingi – Nanakramguda Service Road, next to Nanakramguda Tollgate, Telangana – 500075. Call +91 90143 00930 before you visit.'],
      ['Do you also do office interiors in Hitech City?', 'Yes. We design and fit out offices and other commercial spaces, made in the same factory as our home interiors.'],
      ...COMMON_FAQ.slice(0, 3)
    ]
  },
  'modular-kitchens-hyderabad': {
    title: 'Modular Kitchens in Hyderabad – L-Shaped, Parallel, Island | Deeraj Interiors',
    description: 'Modular kitchens in Hyderabad made in our own Medchal factory: L-shaped, parallel, U-shaped and island kitchens with a 25-year warranty. See your kitchen in 3D for free.',
    h1: 'Modular kitchens in Hyderabad',
    lead: 'L-shaped, parallel, U-shaped and island kitchens, cut and edged on CNC machines in our own factory and fitted by our team. See your kitchen in 3D before it is made.',
    photo: '/img/kitchen-2.jpg',
    centres: [SUCHITRA, NANAK],
    areasTitle: 'Kitchen shapes we make',
    areas: ['L-shaped kitchens', 'Parallel kitchens', 'U-shaped kitchens', 'Island kitchens', 'Straight kitchens', 'Tall units & pantry', 'Lofts', 'Breakfast counters'],
    link3d: '/3d-design#gallery-kitchens',
    faq: [
      ['Can I see my kitchen in 3D first?', 'Yes. Try kitchen layouts and finishes in our 3D studio on this website, then we prepare a free 3D design for your own kitchen.'],
      ['Where are your kitchens made?', 'In our own 15,000 sq.ft modular factory in Medchal, Hyderabad.'],
      ...COMMON_FAQ.slice(0, 2)
    ]
  },
  'wardrobes-hyderabad': {
    title: 'Modular Wardrobes in Hyderabad – Sliding, Hinged, Walk-in | Deeraj Interiors',
    description: 'Sliding, hinged and walk-in wardrobes in Hyderabad, made to measure in our own Medchal factory with a 25-year warranty. Free 3D design and 45-day handover.',
    h1: 'Modular wardrobes in Hyderabad',
    lead: 'Sliding, hinged and walk-in wardrobes made to the exact size of your room, with lofts and the inside layout you need. Made in our own factory and fitted by our team.',
    photo: '/img/wardrobe-1.jpg',
    centres: [SUCHITRA, NANAK],
    areasTitle: 'Wardrobe types we make',
    areas: ['Sliding wardrobes', 'Hinged wardrobes', 'Walk-in wardrobes', 'Wardrobes with loft', 'Kids’ room wardrobes', 'Dressers & study units'],
    link3d: '/3d-design#gallery-wardrobes',
    faq: [
      ['Can you make a wardrobe for an odd-shaped room?', 'Yes. Every wardrobe is made to measure in our factory after we measure your room.'],
      ...COMMON_FAQ.slice(0, 3)
    ]
  }
};

export const AREA_LINKS = [
  ['/interior-designers-hyderabad', 'Interior designers in Hyderabad'],
  ['/interior-designers-kompally', 'Interior designers in Kompally'],
  ['/interior-designers-hitech-city', 'Interior designers in Hitech City'],
  ['/modular-kitchens-hyderabad', 'Modular kitchens in Hyderabad'],
  ['/wardrobes-hyderabad', 'Wardrobes in Hyderabad']
];
