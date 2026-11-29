import type { HubListingCard, StayItem, ListingItem, CabRoute } from '../types';
import { STAYS_DATA, CAB_ROUTES } from './portalData';

export interface HubFaq {
  question: string;
  answer: string;
}

export interface HubConfig {
  slug: string;
  zone: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  intro: string;
  filterRule: string;
  faqs: [HubFaq, HubFaq, HubFaq];
  relatedHubSlugs: string[];
}

export const STAY_HUBS: Record<string, HubConfig> = {
  'near-arunachaleswarar-temple': {
    slug: 'near-arunachaleswarar-temple',
    zone: 'near-temple',
    filterRule: 'near-temple',
    h1: 'Stays Near Arunachaleswarar Temple, Tiruvannamalai',
    metaTitle: 'Hotels & Stays Near Arunachaleswarar Temple | TVM Yatri',
    metaDescription: 'Book verified hotels, lodges, and guest houses near Sri Arunachaleswarar Temple in Tiruvannamalai. Easy walking access to East Gopuram and Car Street.',
    intro: 'Discover the most convenient accommodations situated within peaceful walking distance of Sri Arunachaleswarar Temple in Tiruvannamalai. Staying close to the magnificent Eastern Rajagopuram allows devotees effortless access for early morning Ushakkala pooja, evening Deeparadhana, and sacred pradakshina around the massive sanctum. The surrounding streets, including Car Street and Big Street, offer clean pilgrim lodges, boutique heritage rooms, and family-friendly hotels with round-the-clock hot water, elevator facilities, and pure vegetarian South Indian dining. Whether visiting for special temple festivals or tranquil daily darshan, explore verified stays that let you immerse yourself fully in the divine vibrations of the sacred fire element shrine.',
    faqs: [
      {
        question: 'How close are these hotels to Sri Arunachaleswarar Temple?',
        answer: 'Most properties listed in this section are located within 200 to 500 meters of the Eastern Rajagopuram or Southern Gopuram entrance, allowing devotees to comfortably walk to the shrine in less than 5 minutes.'
      },
      {
        question: 'Are pure vegetarian dining facilities available nearby?',
        answer: 'Yes, the streets immediately surrounding the temple complex, especially Big Street and Car Street, feature traditional satvik vegetarian restaurants serving authentic South Indian filter coffee, tiffin, and noon thali meals.'
      },
      {
        question: 'Can I perform early morning darshan easily from these stays?',
        answer: 'Yes, staying near the temple enables visitors to easily attend the first Ushakkala Pooja at 5:30 AM without relying on morning auto rickshaws or traffic delays.'
      }
    ],
    relatedHubSlugs: ['near-ramanasramam', 'girivalam-road', 'budget-lodges']
  },
  'near-ramanasramam': {
    slug: 'near-ramanasramam',
    zone: 'near-ramanasramam',
    filterRule: 'near-ramanasramam',
    h1: 'Stays Near Sri Ramanasramam, Tiruvannamalai',
    metaTitle: 'Guest Houses & Stays Near Sri Ramanasramam | TVM Yatri',
    metaDescription: 'Peaceful guest houses, heritage stays, and meditation rooms near Sri Ramanasramam on Chengam Road. Quiet spiritual ambiance for meditators and devotees.',
    intro: 'Experience deep spiritual stillness by staying near Sri Ramanasramam, nestled peacefully along Chengam Road at the holy foot of Mount Arunachala. This quiet neighborhood is cherished by seekers, meditators, and international devotees drawn to the silent presence of Bhagavan Sri Ramana Maharshi. Accommodations here range from tranquil heritage residences and eco-friendly cottages to quiet guest houses with open-air courtyards, yoga spaces, and sattvic dining options. Guests enjoy easy walking access to the Samadhi Hall, meditation rooms, and the pathway ascending to sacred Skandashram and Virupaksha caves. Browse our curated listings for a rejuvenating, contemplative retreat in the spiritual heart of holy Tiruvannamalai.',
    faqs: [
      {
        question: 'What type of environment can I expect near Sri Ramanasramam?',
        answer: 'The area around Sri Ramanasramam on Chengam Road is markedly quieter and greener than the town center, maintaining a contemplative atmosphere conducive to meditation, reading, and silent walks.'
      },
      {
        question: 'Is it easy to access the hill paths like Skandashram from here?',
        answer: 'Yes, the trailhead leading up Mount Arunachala to Virupaksha Cave and Skandashram begins right inside and behind the Sri Ramanasramam ashram compound.'
      },
      {
        question: 'Are there extended stay discounts for long-term meditators?',
        answer: 'Several homestays and guest houses in Ramana Nagar offer weekly and monthly tariff plans for seekers staying for extended sadhana or self-enquiry meditation retreats.'
      }
    ],
    relatedHubSlugs: ['near-arunachaleswarar-temple', 'girivalam-road', 'homestays']
  },
  'girivalam-road': {
    slug: 'girivalam-road',
    zone: 'girivalam-road',
    filterRule: 'girivalam-road',
    h1: 'Hotels & Resorts on Girivalam Road, Tiruvannamalai',
    metaTitle: 'Stays on Girivalam Road & Path | TVM Yatri',
    metaDescription: 'Hotels, nature cottages, and eco-resorts directly on the 14 km Girivalam Outer Ring Road. Ideal for Pournami pradakshina and peaceful hill views.',
    intro: 'Stay directly along the sacred fourteen kilometer Girivalam path that encircles holy Mount Arunachala. Booking accommodation on Girivalam Outer Ring Road gives pilgrims the priceless advantage of stepping right onto the circumambulation pathway at any hour, whether walking during peaceful dawn hours or joining the auspicious Full Moon Pournami pradakshina. Stays in this scenic zone feature panoramic hill vistas, expansive tropical gardens, serene meditation halls, and private parking away from downtown traffic congestion. From charming stone garden cottages to premium eco-wellness resorts, find comfortable lodgings that support your spiritual journey with fresh vegetarian meals, reliable hot water, and uninterrupted views of the divine beacon.',
    faqs: [
      {
        question: 'Can I start Girivalam directly from my hotel doorstep?',
        answer: 'Yes, properties situated on the Outer Ring Road allow devotees to step immediately onto the sacred 14-km pradakshina trail without requiring taxi or auto drop-offs.'
      },
      {
        question: 'Is vehicle access permitted on Girivalam Road during Pournami?',
        answer: 'During peak Pournami hours, police restrict unauthorized heavy vehicles, but bona fide registered hotel guests with confirmed room vouchers are permitted access to hotel parking facilities.'
      },
      {
        question: 'Do these resorts offer uninterrupted views of Mount Arunachala?',
        answer: 'Yes, properties along Girivalam path are positioned to offer breathtaking, unobstructed 360-degree vistas of Arunachala peak from their gardens, rooms, and meditation rooftops.'
      }
    ],
    relatedHubSlugs: ['near-ramanasramam', 'near-arunachaleswarar-temple', 'homestays']
  },
  'near-railway-station-bus-stand': {
    slug: 'near-railway-station-bus-stand',
    zone: 'near-transit',
    filterRule: 'near-transit',
    h1: 'Stays Near Tiruvannamalai Railway Station & Bus Stand',
    metaTitle: 'Hotels Near Railway Station & Bus Stand Tiruvannamalai | TVM Yatri',
    metaDescription: 'Affordable transit hotels, clean lodges, and 24-hour check-in stays near Tiruvannamalai central bus terminus and railway station.',
    intro: 'Arriving by train or state express bus? Choosing accommodation near Tiruvannamalai Railway Station and Central Bus Stand guarantees effortless transit connectivity for tired travelers. These conveniently located hotels and pilgrim lodges feature 24-hour check-in desks, secure cloakrooms, and quick local auto connections to Arunachaleswarar Temple and Sri Ramanasramam. Ideal for short weekend visits, festival stopovers, or late-night bus arrivals from Chennai, Bangalore, and Vellore, our transit listings provide air-conditioned rooms, clean attached washrooms, and budget-friendly tariffs. Spend less time commuting and more time absorbing the sacred sanctity of Arunachala with comfortable rooms located just steps from key transport terminals.',
    faqs: [
      {
        question: 'How far is the railway station from the bus stand in Tiruvannamalai?',
        answer: 'The Tiruvannamalai Railway Station and Central Bus Stand are located within approximately 1.5 km of each other, making transit accommodations convenient for both train and bus passengers.'
      },
      {
        question: 'Do these hotels accommodate late night check-ins?',
        answer: 'Yes, transit properties maintain 24-hour reception desks to warmly welcome travelers arriving on late-night trains or midnight state express buses.'
      },
      {
        question: 'How do I reach the temple from the transit area?',
        answer: 'Arunachaleswarar Temple is roughly 1.8 to 2.2 km away and can be reached via a brief 5-to-10-minute auto rickshaw ride available right outside your hotel.'
      }
    ],
    relatedHubSlugs: ['budget-lodges', 'near-arunachaleswarar-temple', 'chennai-airport-taxi']
  },
  'homestays': {
    slug: 'homestays',
    zone: 'homestay',
    filterRule: 'homestay',
    h1: 'Peaceful Homestays in Tiruvannamalai',
    metaTitle: 'Verified Homestays in Tiruvannamalai | TVM Yatri',
    metaDescription: 'Authentic Tamil homestays and family-run guest houses in Tiruvannamalai. Enjoy homemade South Indian sattvic food, hill views, and personalized hospitality.',
    intro: 'Experience heartfelt Tamil hospitality by choosing a verified homestay in Tiruvannamalai. Perfect for long-term spiritual practitioners, families, and remote workers seeking a peaceful retreat, local homestays provide an intimate, home-like environment away from crowded commercial hotels. Enjoy freshly prepared traditional sattvic vegetarian breakfasts, fragrant South Indian filter coffee, and helpful local guidance on temple darshan schedules and Girivalam etiquette. Situated in tranquil residential pockets like Chengam Road, Thamarai Nagar, and Ramana Nagar, these properties offer clean private rooms, lush garden sit-outs, fast Wi-Fi, and panoramic rooftop views of holy Arunachala for morning meditation.',
    faqs: [
      {
        question: 'Are homemade meals included at local homestays?',
        answer: 'Many host families offer authentic homemade sattvic vegetarian breakfasts and can prepare traditional lunch or dinner thalis upon advance request.'
      },
      {
        question: 'Is high-speed Wi-Fi available for remote working pilgrims?',
        answer: 'Yes, most verified modern homestays cater to digital seekers and remote professionals with broadband fiber connections and dedicated desk spaces.'
      },
      {
        question: 'Are homestays suitable for families traveling with children or seniors?',
        answer: 'Homestays are exceptionally suited for families, providing kitchen access for baby food, ground-floor bedrooms, quiet courtyards, and personalized care.'
      }
    ],
    relatedHubSlugs: ['near-ramanasramam', 'girivalam-road', 'budget-lodges']
  },
  'budget-lodges': {
    slug: 'budget-lodges',
    zone: 'budget',
    filterRule: 'budget',
    h1: 'Budget Lodges & Affordable Rooms in Tiruvannamalai',
    metaTitle: 'Budget Lodges & Low Cost Rooms in Tiruvannamalai | TVM Yatri',
    metaDescription: 'Clean and affordable pilgrim lodges in Tiruvannamalai starting from ₹700/night. Budget AC and non-AC rooms near temple and bus stand.',
    intro: 'Traveling on a modest budget should never mean compromising on cleanliness or personal safety. Our verified collection of budget lodges and affordable pilgrim rooms in Tiruvannamalai delivers outstanding value for solo devotees, families, and pilgrimage tour groups. Conveniently situated around the East Gopuram, Big Street, and Car Street, these economical properties offer well-maintained AC and non-AC rooms, daily housekeeping, 24-hour hot water, and secure baggage storage. With transparent tariffs starting from economical rates, pilgrims can focus on prayer and Girivalam without financial strain. Compare verified budget accommodations with honest guest ratings and book directly without hidden middleman markups.',
    faqs: [
      {
        question: 'What is the starting price range for budget lodges in Tiruvannamalai?',
        answer: 'Clean budget lodges typically start between ₹700 and ₹1,200 per night for non-AC double rooms, and ₹1,400 to ₹1,800 for air-conditioned rooms during regular weekdays.'
      },
      {
        question: 'Do budget rooms have attached bathrooms with hot water?',
        answer: 'All our listed and verified budget lodges provide private attached bathrooms equipped with geysers or 24-hour solar hot water supply.'
      },
      {
        question: 'Do budget lodges accept walk-in bookings during Pournami?',
        answer: 'During Pournami and major festivals like Karthigai Deepam, budget lodges sell out completely 3 to 4 weeks in advance; early online reservation is strongly advised.'
      }
    ],
    relatedHubSlugs: ['near-arunachaleswarar-temple', 'near-railway-station-bus-stand', 'homestays']
  },
  'ashram-rooms-dharamshala': {
    slug: 'ashram-rooms-dharamshala',
    zone: 'ashram-dharamshala',
    filterRule: 'ashram-dharamshala',
    h1: 'Ashram Guest Rooms & Dharamshalas in Tiruvannamalai',
    metaTitle: 'Ashram Rooms & Spiritual Dharamshalas in Tiruvannamalai | TVM Yatri',
    metaDescription: 'Spiritual dharamshalas, mathas, and devotee guest rooms in Tiruvannamalai. Peaceful satvik accommodations dedicated to meditation and sadhana.',
    intro: 'For spiritual seekers seeking simplicity, discipline, and an atmosphere saturated with devotion, ashram guest rooms and traditional dharamshalas in Tiruvannamalai offer an unmatched environment. Established by sacred spiritual trusts, monastic lineages, and devotee societies, these accommodations prioritize quiet contemplation, prayer, and selfless service. Stays typically feature straightforward clean bedding, simple attached or shared bathrooms, tranquil prayer courtyards, and communal satvik dining halls serving blessed prasad meals. Located primarily along Chengam Road near Sri Ramanasramam and Sri Seshadri Swamigal Ashram, as well as along the holy Girivalam circuit, these sacred sanctuaries welcome devotees dedicated to inner silence and sincere spiritual practice.',
    faqs: [
      {
        question: 'How can I reserve a room in spiritual ashrams or dharamshalas?',
        answer: 'Most ashram accommodations require direct devotee inquiries or letters of introduction submitted several weeks in advance; our helpdesk can guide you through the reservation process.'
      },
      {
        question: 'Are there strict conduct rules inside ashram guest rooms?',
        answer: 'Yes, ashrams and dharamshalas follow sacred spiritual discipline: pure vegetarianism, alcohol/smoking prohibition, and observe silent hours between 9:00 PM and 5:00 AM.'
      },
      {
        question: 'Is prasad or satvik food provided for residents?',
        answer: 'Most traditional dharamshalas and ashram dining halls serve wholesome satvik meals or sacred prasad at fixed morning, noon, and evening prayer timings.'
      }
    ],
    relatedHubSlugs: ['near-ramanasramam', 'girivalam-road', 'budget-lodges']
  }
};

export const CAB_HUBS: Record<string, HubConfig> = {
  'chennai-airport-taxi': {
    slug: 'chennai-airport-taxi',
    zone: 'chennai-airport-taxi',
    filterRule: 'chennai-airport-taxi',
    h1: 'Chennai Airport to Tiruvannamalai Taxi & Cab Service',
    metaTitle: 'Chennai Airport (MAA) to Tiruvannamalai Taxi | TVM Yatri',
    metaDescription: 'Direct door-to-door cab from Chennai Airport (MAA) to Tiruvannamalai. Transparent pricing, name-board pickup, verified drivers, Sedan, Ertiga & Innova.',
    intro: 'Travel smoothly from Chennai International Airport (MAA) directly to your hotel or ashram in Tiruvannamalai with our dedicated airport cab service. Covering approximately 185 kilometers via the well-paved NH32 and NH77 highway corridors, your journey takes between 3.5 and 4 hours in complete comfort. Professional, courteous drivers greet you right outside the arrival terminal holding a personalized name-board, assist with heavy baggage, and ensure a calm, safe ride. Choose from well-maintained air-conditioned Sedans (Dzire, Etios), spacious 6-seater Ertigas, or luxury Innova Crysta vehicles. Enjoy transparent, all-inclusive pricing with all highway tolls, driver allowances, and fuel included without hidden surprises.',
    faqs: [
      {
        question: 'How long does the taxi drive from Chennai Airport to Tiruvannamalai take?',
        answer: 'The 185 km journey takes approximately 3.5 to 4 hours depending on traffic exiting Chennai city via the NH32 / NH77 national highway.'
      },
      {
        question: 'Will the driver track my flight if it is delayed?',
        answer: 'Yes, flight numbers are monitored in real time, and drivers adjust airport arrival times accordingly without levying waiting penalties for airline delays.'
      },
      {
        question: 'Are highway toll charges and driver beta included in the fare quote?',
        answer: 'All quotes provided on TVM Yatri include vehicle rental, fuel, driver allowance, and national highway toll booth charges upfront.'
      }
    ],
    relatedHubSlugs: ['bangalore-to-tiruvannamalai', 'girivalam-auto-tour', 'local-auto']
  },
  'bangalore-to-tiruvannamalai': {
    slug: 'bangalore-to-tiruvannamalai',
    zone: 'bangalore-to-tiruvannamalai',
    filterRule: 'bangalore-to-tiruvannamalai',
    h1: 'Bangalore to Tiruvannamalai Outstation Cab Service',
    metaTitle: 'Bangalore to Tiruvannamalai Taxi & Cabs | TVM Yatri',
    metaDescription: 'Reliable outstation cab from Bangalore City & Airport to Tiruvannamalai. Comfortable 4-hour highway drive with experienced drivers. One-way & round-trip.',
    intro: 'Plan your pilgrimage from Karnataka with our dependable Bangalore to Tiruvannamalai outstation cab transfer. Navigating the smooth four-lane highway through Hosur, Krishnagiri, and Chengam spanning 210 kilometers, the scenic drive typically requires four to four and a half hours. We offer doorstep pickup from any Bangalore residential locality, electronic city tech park, or directly from Kempegowda International Airport (BLR). Our fleet includes fuel-efficient sedans for solo devotees and couples, as well as family-friendly Ertiga and Innova Crysta cabs with ample luggage space. Experienced drivers familiar with the highway terrain ensure relaxing breaks at clean vegetarian highway restaurants along the route.',
    faqs: [
      {
        question: 'Which route is taken from Bangalore to Tiruvannamalai?',
        answer: 'The primary route follows Bangalore - Hosur - Krishnagiri - Uthangarai - Chengam - Tiruvannamalai, with four-lane highway connectivity across most stretches.'
      },
      {
        question: 'Can the driver pick us up directly from Bangalore International Airport (BLR)?',
        answer: 'Yes, direct terminal pickup is available from Kempegowda Airport, saving you the hassle of crossing through Bangalore city center traffic.'
      },
      {
        question: 'Can we book a round-trip cab that waits in Tiruvannamalai?',
        answer: 'Yes, round-trip 2-day and 3-day packages are available where the vehicle remains with your party for local temple darshan and Girivalam transport.'
      }
    ],
    relatedHubSlugs: ['chennai-airport-taxi', 'girivalam-auto-tour', 'local-auto']
  },
  'local-auto': {
    slug: 'local-auto',
    zone: 'local-auto',
    filterRule: 'local-auto',
    h1: 'Tiruvannamalai Local Auto Rickshaw & Town Shuttle',
    metaTitle: 'Local Auto Rickshaw Booking in Tiruvannamalai | TVM Yatri',
    metaDescription: 'Book local auto rickshaw rides in Tiruvannamalai town. Fair fixed rates for temple visits, Ramanasramam drops, railway station, and bus stand.',
    intro: 'Getting around Tiruvannamalai town is quick, convenient, and affordable with our verified local auto rickshaw and town shuttle service. Whether you need a short drop from the central bus stand to your hotel, a transfer between Sri Ramanasramam and the Arunachaleswarar Eastern Gopuram, or transport for senior citizens visiting temple bazaars, our drivers provide honest, courteous service. Say goodbye to stressful tariff haggling with transparent, pre-agreed pricing for all popular local destinations. Local auto rickshaws easily navigate narrow heritage lanes where larger cars struggle, providing reliable point-to-point convenience from early dawn until late night across all municipal quarters.',
    faqs: [
      {
        question: 'Are local auto rickshaw fares fixed or metered?',
        answer: 'Fares are based on standard pre-agreed zone tariffs between major landmarks (e.g. Bus Stand to Temple, Ramanasramam to Town) to eliminate bargaining.'
      },
      {
        question: 'Can auto rickshaws enter the inner Car Street and temple lanes?',
        answer: 'Yes, auto rickshaws can easily navigate the narrow traditional residential lanes surrounding Arunachaleswarar Temple where large passenger cars are barred.'
      },
      {
        question: 'Can we hire an auto rickshaw for half a day for local sightseeing?',
        answer: 'Yes, half-day (4 hours) and full-day (8 hours) local packages are available for visiting Skandashram trailhead, Ashta Lingams, and city shrines.'
      }
    ],
    relatedHubSlugs: ['girivalam-auto-tour', 'chennai-airport-taxi', 'bangalore-to-tiruvannamalai']
  },
  'girivalam-auto-tour': {
    slug: 'girivalam-auto-tour',
    zone: 'girivalam-auto-tour',
    filterRule: 'girivalam-auto-tour',
    h1: 'Girivalam 14km Auto Tour & Ashta Lingam Darshan',
    metaTitle: 'Girivalam Auto Tour & Ashta Lingam Circuit | TVM Yatri',
    metaDescription: 'Book an auto rickshaw tour for the 14 km Girivalam route. Visit all 8 Ashta Lingams comfortably with dedicated halts. Ideal for elderly & families.',
    intro: 'Experience the sacred fourteen kilometer circumambulation around holy Mount Arunachala in complete comfort with our dedicated Girivalam auto tour package. Ideal for elderly devotees, pilgrims with limited mobility, young families, and time-conscious travelers, this guided pradakshina tour pauses respectfully at each of the eight revered Ashta Lingam shrines: Indra, Agni, Yama, Niruthi, Varuna, Vayu, Kubera, and Esanya. Your knowledgeable local driver waits patiently while you perform archana, offer prayers, and collect sacred ash at each temple. Enjoy breezy views of holy Arunachala\'s changing faces from every angle, learn sacred traditions, and complete the blessed circumambulation without exhausting physical strain.',
    faqs: [
      {
        question: 'How long does the 14 km Girivalam auto tour take?',
        answer: 'The complete circuit with respectful 15-minute darshan halts at each of the 8 Ashta Lingam shrines typically takes between 2.5 and 3 hours.'
      },
      {
        question: 'Is this tour suitable for senior citizens and young children?',
        answer: 'It is particularly designed for elderly parents and young families who wish to receive the full spiritual merit of Girivalam pradakshina without walking 14 km.'
      },
      {
        question: 'Can the auto tour be scheduled during early morning sunrise or twilight?',
        answer: 'Yes, tours can be booked for 5:30 AM dawn pradakshina or late afternoon 4:30 PM sunset hours when temperatures are delightfully cool and refreshing.'
      }
    ],
    relatedHubSlugs: ['local-auto', 'chennai-airport-taxi', 'bangalore-to-tiruvannamalai']
  }
};

export const ALL_HUB_SLUGS = new Set<string>([
  ...Object.keys(STAY_HUBS),
  ...Object.keys(CAB_HUBS),
]);

/**
 * Normalizes a StayItem into a common HubListingCard format
 */
export function normalizeStayToHubCard(stay: StayItem): HubListingCard {
  return {
    id: stay.id,
    slug: stay.slug,
    name: stay.name,
    category: stay.category,
    type: 'stay',
    locality: stay.locality,
    distanceOrAddress: stay.distance,
    price: stay.price,
    priceSubtitle: '/ night',
    image: stay.image,
    verified: stay.verified,
    amenities: stay.amenities,
    description: stay.description,
    phone: stay.phone,
    whatsappNumber: stay.whatsappNumber,
    zones: stay.zones || []
  };
}

/**
 * Normalizes a ListingItem into a common HubListingCard format
 */
export function normalizeListingToHubCard(listing: ListingItem): HubListingCard {
  const isCab = listing.category === 'Taxi / Cab Services';
  return {
    id: listing.id,
    slug: listing.slug,
    name: listing.name,
    category: listing.category,
    type: isCab ? 'cab' : 'stay',
    locality: listing.location,
    distanceOrAddress: listing.address,
    price: listing.price,
    image: listing.image,
    verified: true,
    description: listing.description,
    phone: listing.phone || listing.contactNumber,
    whatsappNumber: listing.whatsappNumber || listing.phone || listing.contactNumber,
    zones: listing.zones || []
  };
}

/**
 * Normalizes a CabRoute into a common HubListingCard format
 */
export function normalizeCabToHubCard(cab: CabRoute): HubListingCard {
  return {
    id: cab.id,
    slug: cab.slug,
    name: cab.title,
    category: cab.badge || 'Verified Cab Service',
    type: 'cab',
    locality: cab.pickup,
    distanceOrAddress: `${cab.distance} • ${cab.duration}`,
    price: cab.fareEst,
    image: cab.image,
    verified: true,
    amenities: cab.vehicleTypes,
    description: `${cab.highlight}. Route: ${cab.highway}.`,
    phone: cab.phone || '+919884299001',
    whatsappNumber: cab.whatsappNumber || '+919884299001',
    zones: cab.zones || []
  };
}

/**
 * Returns static listings filtered by zone for a given hub type
 */
export function getStaticHubListings(zone: string, type: 'stay' | 'cab'): HubListingCard[] {
  const cards: HubListingCard[] = [];

  if (type === 'stay') {
    // 1. Check STAYS_DATA
    for (const stay of STAYS_DATA) {
      if (stay.zones && stay.zones.includes(zone)) {
        cards.push(normalizeStayToHubCard(stay));
      }
    }

    // 2. Check Static Directory Stays (Hotels, Lodges, Homestays)
    const staticDirectoryStays: ListingItem[] = [
      {
        id: 'LIST-101',
        slug: 'arunachala-ramana-heritage-hotel',
        name: 'Arunachala Ramana Heritage Hotel',
        category: 'Hotels',
        description: 'Premier pilgrimage hotel located walking distance from Sri Ramanasramam with serene meditation courtyard, pure satvik dining, and 24-hr hot water.',
        address: 'Post Office Road, Opp. Sri Ramanasramam, Tiruvannamalai 606603',
        location: 'Ramanasramam Road',
        contactNumber: '+91 94433 11223',
        phone: '+919443311223',
        whatsappNumber: '+919443311223',
        price: '₹2,400 / night',
        image: '/assets/images/stay-resort.webp',
        status: 'Active',
        createdAt: 'Oct 12, 2026',
        zones: ['near-ramanasramam', 'homestay']
      },
      {
        id: 'LIST-102',
        slug: 'sri-murugan-pilgrim-lodge-dormitory',
        name: 'Sri Murugan Pilgrim Lodge & Dormitory',
        category: 'Lodges',
        description: 'Clean, budget-friendly lodge with 24-hr check-in, spacious AC/non-AC rooms, and luggage storage for devotees performing Girivalam.',
        address: 'Near East Gopuram Entrance, Big Street, Tiruvannamalai 606601',
        location: 'East Gopuram',
        contactNumber: '+91 98401 55678',
        phone: '+919840155678',
        whatsappNumber: '+919840155678',
        price: '₹850 / night',
        image: '/assets/images/stay-temple-view.webp',
        status: 'Active',
        createdAt: 'Oct 14, 2026',
        zones: ['near-temple', 'budget', 'near-transit']
      },
      {
        id: 'LIST-103',
        slug: 'annamalaiyar-homestay-organic-gardens',
        name: 'Annamalaiyar Homestay & Organic Gardens',
        category: 'Homestays',
        description: 'Traditional Tamil heritage home stay surrounded by coconut palms, unobstructed Arunachala hill view, homemade South Indian meals.',
        address: '42 Girivalam Outer Ring Road, Near Surya Lingam, Tiruvannamalai 606603',
        location: 'Girivalam Path',
        contactNumber: '+91 97890 33445',
        phone: '+919789033445',
        whatsappNumber: '+919789033445',
        price: '₹1,600 / night',
        image: '/assets/images/stay-cottage.webp',
        status: 'Active',
        createdAt: 'Oct 15, 2026',
        zones: ['girivalam-road', 'homestay']
      },
      {
        id: 'LIST-107',
        slug: 'sannidhi-heritage-eco-retreat',
        name: 'Sannidhi Heritage Eco Retreat',
        category: 'Homestays',
        description: 'Serene eco-cottages on Chengam road with solar power, yoga shala, organic cafe, and guided morning circumambulation walks.',
        address: 'Survey No. 89, Chengam Road, Tiruvannamalai 606603',
        location: 'Chengam Road',
        contactNumber: '+91 91760 44556',
        phone: '+919176044556',
        whatsappNumber: '+919176044556',
        price: '₹2,800 / night',
        image: '/assets/images/stay-resort.webp',
        status: 'Active',
        createdAt: 'Oct 18, 2026',
        zones: ['near-ramanasramam', 'homestay']
      },
      {
        id: 'LIST-108',
        slug: 'karthikai-guest-lodge-old-town',
        name: 'Karthikai Guest Lodge (Old Town)',
        category: 'Lodges',
        description: 'Convenient traditional stay in old town, close to Pei Gopuram and temple tank, ideal for Karthigai Deepam festival pilgrims.',
        address: '14 Mathalangula Street, Tiruvannamalai 606601',
        location: 'Pei Gopuram / Old Town',
        contactNumber: '+91 93450 12345',
        phone: '+919345012345',
        whatsappNumber: '+919345012345',
        price: '₹900 / night',
        image: '/assets/images/stay-temple-view.webp',
        status: 'Active',
        createdAt: 'Sep 29, 2026',
        zones: ['near-temple', 'budget']
      }
    ];

    for (const listing of staticDirectoryStays) {
      if (listing.zones && listing.zones.includes(zone)) {
        // Prevent duplicate IDs
        if (!cards.some(c => c.id === listing.id)) {
          cards.push(normalizeListingToHubCard(listing));
        }
      }
    }
  } else {
    // Cab Hubs
    for (const cab of CAB_ROUTES) {
      if (cab.zones && cab.zones.includes(zone)) {
        cards.push(normalizeCabToHubCard(cab));
      }
    }

    const staticDirectoryCab: ListingItem = {
      id: 'LIST-106',
      slug: 'arunachala-24-7-pilgrim-taxi-transfers',
      name: 'Arunachala 24/7 Pilgrim Taxi & Airport Transfers',
      category: 'Taxi / Cab Services',
      description: 'Dedicated air-conditioned cabs (Dzire, Ertiga, Innova Crysta) for Chennai airport transfers, Bangalore outstation, and Girivalam circuit drops.',
      address: 'Bus Stand Road, Near Railway Station Junction, Tiruvannamalai 606601',
      location: 'Railway Station / Bus Stand',
      contactNumber: '+91 98842 99001',
      phone: '+919884299001',
      whatsappNumber: '+919884299001',
      price: '₹3,200 / trip',
      image: '/assets/images/cab-travel.webp',
      status: 'Active',
      createdAt: 'Oct 17, 2026',
      zones: ['chennai-airport-taxi', 'bangalore-to-tiruvannamalai', 'local-auto', 'girivalam-auto-tour']
    };

    if (staticDirectoryCab.zones && staticDirectoryCab.zones.includes(zone)) {
      if (!cards.some(c => c.id === staticDirectoryCab.id)) {
        cards.push(normalizeListingToHubCard(staticDirectoryCab));
      }
    }
  }

  return cards;
}

