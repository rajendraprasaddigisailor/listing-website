import type { StayItem, CabRoute, PournamiDate, AshtaLingamItem, RasiSign, FaqItem } from '../types';

export const STAYS_DATA: StayItem[] = [
  {
    id: 'sparsa',
    slug: 'sparsa-eco-resort-tiruvannamalai',
    name: 'Sparsa Eco-Resort Tiruvannamalai',
    category: 'Eco-Luxury Resort',
    categoryType: 'resort',
    locality: 'Chengam Road, Tiruvannamalai',
    distance: '3.5 km to Temple • 1.2 km to Ramanasramam',
    price: '₹5,800',
    image: '/assets/images/stay-resort.webp',
    verified: true,
    phone: '+919443311223',
    whatsappNumber: '+919443311223',
    zones: ['near-ramanasramam', 'homestay'],
    amenities: ['Arunachala View', 'Pure Veg Dining', 'Yoga & Meditation Hall', 'Free Wi-Fi', 'Solar Heated Water'],
    description: 'A tranquil eco-friendly spiritual retreat surrounded by pristine nature with unobstructed views of holy Mount Arunachala. Built with traditional terracotta tiles, natural stone, and serene courtyards.'
  },
  {
    id: 'arunachala-ramana',
    slug: 'arunachala-ramana-heritage-residency',
    name: 'Arunachala Ramana Heritage Residency',
    category: 'Heritage Guest House',
    categoryType: 'ashram',
    locality: 'Mettu Street, Near Ramanasramam',
    distance: '850 m to Ramanasramam • 2.8 km to Temple',
    price: '₹1,950',
    image: '/assets/images/stay-ashram.webp',
    verified: true,
    phone: '+919840155678',
    whatsappNumber: '+919840155678',
    zones: ['near-ramanasramam', 'homestay'],
    amenities: ['Meditation Courtyard', 'Air Conditioned', 'Sattvic Meals Available', 'Silent Reading Room'],
    description: 'A traditional Tamil heritage guesthouse featuring antique wooden columns, central sunlight atrium courtyard, and spotless comfortable rooms designed for meditators and devotees.'
  },
  {
    id: 'annamalaivar',
    slug: 'annamalai-heights-temple-view-hotel',
    name: 'Annamalai Heights Temple View Hotel',
    category: 'Boutique Hotel',
    categoryType: 'temple',
    locality: 'Big Street, Near East Gopuram',
    distance: '350 m to Arunachaleswarar Rajagopuram',
    price: '₹2,650',
    image: '/assets/images/stay-temple-view.webp',
    verified: true,
    phone: '+919789033445',
    whatsappNumber: '+919789033445',
    zones: ['near-temple', 'budget'],
    amenities: ['Rooftop Temple View', 'Elevator / Lift', '24h Hot Water', 'Vegetarian Restaurant'],
    description: 'Strategically located within minutes of the grand Eastern Rajagopuram entrance. The rooftop terrace provides mesmerizing illuminated views of all four towers during evening deeparadhana.'
  },
  {
    id: 'shanti-garden',
    slug: 'shanti-niketan-garden-cottages',
    name: 'Shanti Niketan Garden Cottages',
    category: 'Garden Cottage',
    categoryType: 'girivalam',
    locality: 'Girivalam Outer Ring Rd, Near Yama Lingam',
    distance: 'Directly on the 14 km Girivalam Path',
    price: '₹1,600',
    image: '/assets/images/stay-cottage.webp',
    verified: true,
    phone: '+919444177889',
    whatsappNumber: '+919444177889',
    zones: ['girivalam-road'],
    amenities: ['Direct Girivalam Access', 'Lush Tropical Garden', 'Free Parking', 'Power Backup'],
    description: 'Charming stone cottages in a blooming garden setting directly on the sacred Girivalam pradakshina trail. Ideal for devotees who wish to walk Girivalam at dawn or during auspicious Pournami nights.'
  }
];

export const CAB_ROUTES: CabRoute[] = [
  {
    id: 'chennai',
    slug: 'chennai-airport-cab-service',
    title: 'Chennai Airport (MAA) → Tiruvannamalai',
    pickup: 'Chennai Airport (Terminal 1/2/4)',
    distance: 'Approx. 185 km',
    duration: '3.5 to 4 Hours',
    highway: 'via NH32 / NH77 National Highway',
    highlight: 'Door-to-door direct terminal pickup with name-board',
    badge: 'Most Popular Airport Transfer',
    fareEst: 'From ₹3,400',
    image: '/assets/images/cab-travel.webp',
    zones: ['chennai-airport-taxi'],
    vehicleTypes: ['Sedan (Dzire)', 'Ertiga 6S', 'Innova Crysta']
  },
  {
    id: 'bangalore',
    slug: 'bangalore-tiruvannamalai-cab-service',
    title: 'Bangalore → Tiruvannamalai',
    pickup: 'Bangalore City / Kempegowda Airport (BLR)',
    distance: 'Approx. 210 km',
    duration: '4 to 4.5 Hours',
    highway: 'via Hosur - Krishnagiri Express Highway',
    highlight: 'Smooth 4-lane highway with good dining pitstops',
    badge: 'Direct Interstate Route',
    fareEst: 'From ₹4,200',
    image: '/assets/images/girivalam-path.webp',
    zones: ['bangalore-to-tiruvannamalai'],
    vehicleTypes: ['Sedan (Etios)', 'Ertiga', 'Innova Crysta']
  },
  {
    id: 'pondicherry',
    slug: 'pondicherry-tiruvannamalai-cab-service',
    title: 'Pondicherry → Tiruvannamalai',
    pickup: 'Pondicherry City / White Town / Auroville',
    distance: 'Approx. 110 km',
    duration: '2.5 Hours',
    highway: 'via Tindivanam / Gingee Route',
    highlight: 'Optional stop at historic Gingee Fort on the way',
    badge: 'Spiritual Circuit Connection',
    fareEst: 'From ₹2,400',
    image: '/assets/images/route-pondicherry.webp',
    zones: ['pondicherry-to-tiruvannamalai'],
    vehicleTypes: ['Sedan', 'Ertiga', 'Innova Crysta']
  }
];

export const POURNAMI_DATES: PournamiDate[] = [
  {
    id: 'karthigai',
    month: 'Nov',
    day: '23',
    name: 'Karthigai Deepam Pournami',
    tamilMonth: 'Maha Deepam Festival',
    tithiStart: 'Nov 23 at 08:15 AM',
    tithiEnd: 'Nov 24 at 09:40 AM',
    isFeatured: true
  },
  {
    id: 'margazhi',
    month: 'Dec',
    day: '23',
    name: 'Margazhi Pournami',
    tamilMonth: 'Margazhi Month',
    tithiStart: 'Dec 23 at 05:42 PM',
    tithiEnd: 'Dec 24 at 07:18 PM'
  },
  {
    id: 'thai',
    month: 'Jan',
    day: '22',
    name: 'Thai Poosam Pournami',
    tamilMonth: 'Thai Month',
    tithiStart: 'Jan 22 at 03:20 AM',
    tithiEnd: 'Jan 23 at 04:55 AM'
  },
  {
    id: 'masi',
    month: 'Feb',
    day: '20',
    name: 'Masi Magam Pournami',
    tamilMonth: 'Masi Month',
    tithiStart: 'Feb 20 at 01:10 PM',
    tithiEnd: 'Feb 21 at 02:40 PM'
  }
];

export const ASHTA_LINGAMS: AshtaLingamItem[] = [
  {
    id: 'indra',
    name: 'Indra Lingam',
    direction: 'East',
    tamilDirection: 'Kizhakku',
    order: '1st Lingam',
    distance: '~1.0 km on Girivalam Path',
    description: 'Presided by Lord Indra. Bestows long life, prosperity, social respect, and removal of obstacles.',
    rasis: ['mesham', 'rishabam'],
    governingText: 'Mesham (Aries) & Rishabam (Taurus)'
  },
  {
    id: 'agni',
    name: 'Agni Lingam',
    direction: 'South-East',
    tamilDirection: 'Then-Kizhakku',
    order: '2nd Lingam',
    distance: '~2.5 km on Girivalam Path',
    description: 'Consecrated by Agni Deva (Fire God). Relieves critical health ailments, burns negative karma, and purifies the inner self.',
    rasis: ['simham'],
    governingText: 'Simham (Leo)'
  },
  {
    id: 'yama',
    name: 'Yama Lingam',
    direction: 'South',
    tamilDirection: 'Therku',
    order: '3rd Lingam',
    distance: '~4.0 km on Girivalam Path',
    description: 'Presided by Lord Yama (Dharmaraja). Dispels fear of death, resolves persistent financial debts, and grants mental endurance.',
    rasis: ['vrichigam'],
    governingText: 'Vrichigam (Scorpio)'
  },
  {
    id: 'niruthi',
    name: 'Niruthi Lingam',
    direction: 'South-West',
    tamilDirection: 'Then-Merkku',
    order: '4th Lingam',
    distance: '~5.5 km on Girivalam Path',
    description: 'Associated with Rahu. Consecrated by King of Asuras Niruthi. Grants progeny blessings, relief from sorrow, and deep inner peace.',
    rasis: ['dhanusu'],
    governingText: 'Dhanusu (Sagittarius)'
  },
  {
    id: 'varuna',
    name: 'Varuna Lingam',
    direction: 'West',
    tamilDirection: 'Merkku',
    order: '5th Lingam',
    distance: '~8.0 km on Girivalam Path',
    description: 'Presided by Lord Varuna (God of Rain and Water). Cleanses past sins, washes away physical fatigue, and brings spiritual rebirth.',
    rasis: ['makaram', 'kumbam'],
    governingText: 'Makaram (Capricorn) & Kumbam (Aquarius)'
  },
  {
    id: 'vayu',
    name: 'Vayu Lingam',
    direction: 'North-West',
    tamilDirection: 'Vada-Merkku',
    order: '6th Lingam',
    distance: '~10.0 km on Girivalam Path',
    description: 'Consecrated by Lord Vayu (Wind God). Brings vitality, relief from heart and respiratory issues, and confers courageous energy.',
    rasis: ['kadagam'],
    governingText: 'Kadagam (Cancer)'
  },
  {
    id: 'kubera',
    name: 'Kubera Lingam',
    direction: 'North',
    tamilDirection: 'Vadakku',
    order: '7th Lingam',
    distance: '~11.5 km on Girivalam Path',
    description: 'Presided by Lord Kubera (Treasurer of Heavens). Bestows spiritual abundance, righteous wealth, business growth, and peace of mind.',
    rasis: ['mithunam', 'kanni'],
    governingText: 'Mithunam (Gemini) & Kanni (Virgo)'
  },
  {
    id: 'esanya',
    name: 'Esanya Lingam',
    direction: 'North-East',
    tamilDirection: 'Vada-Kizhakku',
    order: '8th Lingam',
    distance: '~13.2 km on Girivalam Path',
    description: 'Concludes the 14-km circuit near the Eastern Gopuram. Consecrated by Lord Esanya (Shiva). Grants supreme knowledge, salvation, and liberation.',
    rasis: ['thulam', 'meenam'],
    governingText: 'Thulam (Libra) & Meenam (Pisces)'
  }
];

export const RASI_SIGNS: RasiSign[] = [
  { id: 'mesham', englishName: 'Mesham (Aries)', tamilName: 'மேஷம்', rulingLingamId: 'indra' },
  { id: 'rishabam', englishName: 'Rishabam (Taurus)', tamilName: 'ரிஷபம்', rulingLingamId: 'indra' },
  { id: 'mithunam', englishName: 'Mithunam (Gemini)', tamilName: 'மிதுனம்', rulingLingamId: 'kubera' },
  { id: 'kadagam', englishName: 'Kadagam (Cancer)', tamilName: 'கடகம்', rulingLingamId: 'vayu' },
  { id: 'simham', englishName: 'Simham (Leo)', tamilName: 'சிம்மம்', rulingLingamId: 'agni' },
  { id: 'kanni', englishName: 'Kanni (Virgo)', tamilName: 'கன்னி', rulingLingamId: 'kubera' },
  { id: 'thulam', englishName: 'Thulam (Libra)', tamilName: 'துலாம்', rulingLingamId: 'esanya' },
  { id: 'vrichigam', englishName: 'Vrichigam (Scorpio)', tamilName: 'விருச்சிகம்', rulingLingamId: 'yama' },
  { id: 'dhanusu', englishName: 'Dhanusu (Sagittarius)', tamilName: 'தனுசு', rulingLingamId: 'niruthi' },
  { id: 'makaram', englishName: 'Makaram (Capricorn)', tamilName: 'மகரம்', rulingLingamId: 'varuna' },
  { id: 'kumbam', englishName: 'Kumbam (Aquarius)', tamilName: 'கும்பம்', rulingLingamId: 'varuna' },
  { id: 'meenam', englishName: 'Meenam (Pisces)', tamilName: 'மீனம்', rulingLingamId: 'esanya' }
];

export const FAQS: FaqItem[] = [
  {
    question: 'Where can visitors find accommodation?',
    answer: 'Visitors can choose from a range of verified accommodations based on their preference: boutique hotels near the Eastern Rajagopuram for easy temple access, peaceful ashrams and guest houses near Sri Ramanasramam on Chengam Road, or eco-resorts and garden cottages situated directly on the 14-km Girivalam Outer Ring Road. For Full Moon (Pournami) nights, advance booking of 3 to 4 weeks is strongly recommended.'
  },
  {
    question: 'How can visitors enquire about cab services?',
    answer: 'Visitors can submit an instant enquiry via the “Book a Cab” search panel or select any of our primary route cards (Chennai Airport, Bangalore, or Pondicherry). Courteous local drivers provide transparent quotes with all tolls, driver allowance, and parking charges itemized without hidden surges.'
  },
  {
    question: 'Where can visitors check Pournami timings?',
    answer: 'The official monthly Pournami calendar on this portal displays verified Tithi start and end timings sourced directly from Sri Arunachaleswarar Temple administration and the traditional Tamil Panchangam. Pilgrims can view upcoming dates including Karthigai Deepam, Margazhi, and Thai Poosam right on our Girivalam section.'
  },
  {
    question: 'What are the Ashta Lingams?',
    answer: 'The Ashta Lingams are the eight consecrated Shiva shrines positioned at the cardinal and ordinal compass directions along the 14-km Girivalam pathway around Mount Arunachala: Indra (East), Agni (South-East), Yama (South), Niruthi (South-West), Varuna (West), Vayu (North-West), Kubera (North), and Esanya (North-East). Each Lingam is traditionally associated with celestial rulers, specific benefits, and astrological Rasi (Moon) signs.'
  }
];
