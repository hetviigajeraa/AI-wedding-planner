const bcrypt = require('bcryptjs');
const User = require('../models/User');
const WeddingProfile = require('../models/WeddingProfile');
const Ritual = require('../models/Ritual');
const Vendor = require('../models/Vendor');
const Budget = require('../models/Budget');
const Guest = require('../models/Guest');
const Timeline = require('../models/Timeline');
const Destination = require('../models/Destination');
const Enquiry = require('../models/Enquiry');
const Consultation = require('../models/Consultation');

async function seedDatabase() {
  console.log('[SEED] Checking database state for initial demo seeds...');

  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    console.log('[SEED] Database already populated with seed data.');
    return;
  }

  console.log('[SEED] Seeding fresh demo data for Heritage & Harmony...');

  // 1. Demo Users
  const salt = await bcrypt.genSalt(10);
  const userPassword = await bcrypt.hash('Password123!', salt);
  const adminPassword = await bcrypt.hash('AdminSecret2026!', salt);

  const demoUser = await User.create({
    name: 'Aria Davar & Kabir Oberoi',
    email: 'couple@heritageharmony.com',
    password: userPassword,
    role: 'user',
    phone: '+91 98765 43210'
  });

  const demoAdmin = await User.create({
    name: 'Aura Curation Admin',
    email: 'admin@heritageharmony.com',
    password: adminPassword,
    role: 'admin',
    phone: '+91 99999 88888'
  });

  const userId = String(demoUser._id);

  // 2. Demo Wedding Profile
  await WeddingProfile.create({
    userId,
    partner1Name: 'Aria Davar',
    partner2Name: 'Kabir Oberoi',
    partner1Religion: 'Parsi (Zoroastrian)',
    partner1Community: 'Parsi',
    partner2Religion: 'Sikh',
    partner2Community: 'Punjabi',
    weddingDate: '2026-11-28',
    city: 'Udaipur',
    state: 'Rajasthan',
    venueType: 'Heritage Palace',
    weddingType: 'Fusion',
    budget: '₹1.5 Crore (Luxury)',
    guestCount: '350',
    preferences: {
      colorPalette: 'Ivory, Champagne Gold, Bordeaux Wine & Emerald',
      floralStyle: 'Tuberose, White Orchids & Marigold Garlands',
      vibe: 'Imperial Royal Palace Synthesis',
      notes: 'Dual-ceremony structure: Morning Anand Karaj followed by sunset Ashirvad blessing.'
    },
    selectedRituals: ['Anand Karaj', 'Ashirvad', 'Achu Michu', 'Maiya & Chooda', 'The Grand Baraat']
  });

  // 3. Realistic Rituals Catalog
  const rituals = [
    // Sikh / Punjabi
    { name: 'Anand Karaj', religion: 'Sikh', culture: 'Punjabi', phase: 'Main Ceremony', description: 'The sacred Sikh wedding ceremony of blissful union, featuring four Laavan hymns around the Guru Granth Sahib.', duration: '1.5 hours', auspiciousTime: 'Morning before noon' },
    { name: 'Maiya & Chooda Ceremony', religion: 'Sikh', culture: 'Punjabi', phase: 'Pre-Wedding', description: 'Cleansing ritual with turmeric vatna followed by maternal uncles placing the auspicious red and white ivory chooda bangles.', duration: '2 hours', auspiciousTime: 'Morning' },
    { name: 'The Royal Baraat', religion: 'Hindu', culture: 'Punjabi', phase: 'Main Ceremony', description: 'Exuberant groom procession on royal mare accompanied by live brass band, dhol players, and dancing family.', duration: '1 hour', auspiciousTime: 'Late Afternoon' },
    // Parsi
    { name: 'Ashirvad', religion: 'Parsi (Zoroastrian)', culture: 'Parsi', phase: 'Main Ceremony', description: 'The sacred Parsi nuptial blessing conducted by two Dasturjis showering rice grains upon the seated couple.', duration: '45 mins', auspiciousTime: 'Sunset (Dusk)' },
    { name: 'Achu Michu', religion: 'Parsi (Zoroastrian)', culture: 'Parsi', phase: 'Pre-Wedding', description: 'Welcoming blessing performed with raw eggs, betel nuts, and sacred water circles to ward off evil energies.', duration: '30 mins', auspiciousTime: 'Morning' },
    { name: 'Ara Antar', religion: 'Parsi (Zoroastrian)', culture: 'Parsi', phase: 'Main Ceremony', description: 'A white silk curtain held between the couple while priests wind sacred thread seven times around them.', duration: '20 mins', auspiciousTime: 'Ceremony Start' },
    // Tamil / South Indian
    { name: 'Muhurtham (Mangalsutra Dharanam)', religion: 'Hindu', culture: 'Tamil', phase: 'Main Ceremony', description: 'The sacred tying of the golden Thaali to the crescendo of high-energy Nadaswaram and Thavil percussion.', duration: '2 hours', auspiciousTime: 'Brahma Muhurtham (04:30 AM – 06:00 AM)' },
    { name: 'Kashi Yatra', religion: 'Hindu', culture: 'Tamil', phase: 'Pre-Wedding', description: 'Playful mock pilgrimage by groom with umbrella and walking stick, gently persuaded by bride’s father to accept married life.', duration: '45 mins', auspiciousTime: 'Morning' },
    // Gujarati
    { name: 'Mangal Pheras', religion: 'Hindu', culture: 'Gujarati', phase: 'Main Ceremony', description: 'Four sacred circumambulations around the holy fire representing Dharma, Artha, Kama, and Moksha.', duration: '1 hour', auspiciousTime: 'Auspicious Lagna Muhurat' },
    { name: 'Pithi Ceremony', religion: 'Hindu', culture: 'Gujarati', phase: 'Pre-Wedding', description: 'Fragrant sandalwood, turmeric, and rosewater paste applied to bride and groom by aunts and sisters.', duration: '1.5 hours', auspiciousTime: 'Morning' },
    // Bengali
    { name: 'Shubho Drishti & Mala Badal', religion: 'Hindu', culture: 'Bengali', phase: 'Main Ceremony', description: 'The bride is carried on a wooden piri covering her face with betel leaves for the auspicious first look and garland exchange.', duration: '1 hour', auspiciousTime: 'Evening' },
    { name: 'Gaye Holud', religion: 'Hindu', culture: 'Bengali', phase: 'Pre-Wedding', description: 'Turmeric paste sent from groom’s family alongside decorated Rohu fish gifts applied to the bride.', duration: '2 hours', auspiciousTime: 'Mid-Morning' },
    // Muslim
    { name: 'Nikah & Ijab-e-Qubool', religion: 'Muslim', culture: 'Muslim', phase: 'Main Ceremony', description: 'Solemn contract of marriage formalized by the Qazi with triple acceptance and signing of the Nikahnama register.', duration: '1 hour', auspiciousTime: 'Afternoon / Maghrib' },
    { name: 'Walima Banquet', religion: 'Muslim', culture: 'Muslim', phase: 'Post-Wedding', description: 'Grand celebration feast hosted by the groom’s family expressing gratitude and welcoming the new bride.', duration: '4 hours', auspiciousTime: 'Evening Reception' }
  ];
  await Ritual.insertMany(rituals);

  // 4. Curated Vendors Across 8 Categories
  const vendors = [
    { name: 'The Oberoi Udaivilas', category: 'Venue', price: '₹45,00,000 – ₹1,20,00,000', priceNumeric: 8000000, rating: 5.0, reviewsCount: 98, location: 'Udaipur, Rajasthan', description: 'Spectacular historic lakeside luxury palace with intricate dome courtyards and private ghat pavilions.', crossCulturalExpertise: 10, isFeatured: true },
    { name: 'Taj Falaknuma Palace', category: 'Venue', price: '₹55,00,000 – ₹1,50,00,000', priceNumeric: 9500000, rating: 4.9, reviewsCount: 76, location: 'Hyderabad, Telangana', description: 'Historic palace of the Nizams perched 2,000 feet above the city with Venetian chandeliers and royal terraces.', crossCulturalExpertise: 9, isFeatured: true },
    { name: 'Copper Chimney Haute Banquets', category: 'Catering', price: '₹3,500 – ₹7,500 per plate', priceNumeric: 1800000, rating: 4.9, reviewsCount: 114, location: 'Mumbai & Pan-India', description: 'Mastery in authentic dual-menu spreads with segregated Jain/Pure Veg and Awadhi/Parsi culinary lines.', crossCulturalExpertise: 10, isFeatured: true },
    { name: 'Flavours of Malabar & Punjab Co.', category: 'Catering', price: '₹2,800 – ₹5,500 per plate', priceNumeric: 1400000, rating: 4.8, reviewsCount: 65, location: 'Delhi & Bangalore', description: 'Cross-cultural culinary collective specializing in traditional South Indian Sadhya alongside Amritsari tandoori grills.', crossCulturalExpertise: 10 },
    { name: 'Stories by Joseph Radhik', category: 'Photography', price: '₹6,00,000 – ₹15,00,000', priceNumeric: 1000000, rating: 5.0, reviewsCount: 140, location: 'Pan-India & International', description: 'Acclaimed fine-art wedding photojournalism with exquisite documentary storytelling of cross-cultural nuances.', crossCulturalExpertise: 10, isFeatured: true },
    { name: 'The Wedding Filmer', category: 'Photography', price: '₹12,00,000 – ₹25,00,000', priceNumeric: 1800000, rating: 4.9, reviewsCount: 88, location: 'Mumbai', description: 'Cinematic soundtrack-driven master films capturing the emotional heartbeat of intercultural unions.', crossCulturalExpertise: 9 },
    { name: 'Vandana Mohan / The Wedding Design Co.', category: 'Decoration', price: '₹20,00,000 – ₹60,00,000', priceNumeric: 3500000, rating: 5.0, reviewsCount: 92, location: 'Delhi & Jaipur', description: 'Architectural floral transformations blending heritage palace elements with contemporary botanical art.', crossCulturalExpertise: 10, isFeatured: true },
    { name: 'Abhinav Bhagat Events Decor', category: 'Decoration', price: '₹15,00,000 – ₹40,00,000', priceNumeric: 2500000, rating: 4.9, reviewsCount: 54, location: 'Kolkata & Mumbai', description: 'Bespoke mandap architecture weaving traditional marigolds with Venetian crystal and cascading wisteria.', crossCulturalExpertise: 9 },
    { name: 'Namrata Soni Atelier', category: 'Makeup', price: '₹1,50,000 – ₹4,50,000', priceNumeric: 300000, rating: 5.0, reviewsCount: 160, location: 'Mumbai', description: 'Couture bridal styling mastering both minimal royal Parsi glow and regal Punjabi zardozi glamour.', crossCulturalExpertise: 10, isFeatured: true },
    { name: 'Veena Nagda Mehendi Arts', category: 'Mehendi', price: '₹75,000 – ₹2,50,000', priceNumeric: 150000, rating: 4.9, reviewsCount: 210, location: 'Mumbai & Destination', description: 'Celebrity henna maestro crafting bespoke bridal portraits and dual-heritage motifs into the palms.', crossCulturalExpertise: 10 },
    { name: 'Raghu Dixit Project Ensemble', category: 'Music', price: '₹5,00,000 – ₹12,00,000', priceNumeric: 750000, rating: 4.9, reviewsCount: 45, location: 'Bangalore & Pan-India', description: 'Electrifying fusion band bridging regional folk melodies, Carnatic rhythms, and contemporary acoustic energy.', crossCulturalExpertise: 10 },
    { name: 'DJ Chetas & Symphony Orchestra', category: 'Music', price: '₹8,00,000 – ₹20,00,000', priceNumeric: 1200000, rating: 4.8, reviewsCount: 78, location: 'Mumbai', description: 'World-class sangeet curation balancing retro Bollywood, Punjabi dhol beats, and western big-band strings.', crossCulturalExpertise: 8 },
    { name: 'Heritage & Harmony Private Concierge', category: 'Wedding planner', price: '₹15,00,000 – ₹45,00,000', priceNumeric: 2500000, rating: 5.0, reviewsCount: 110, location: 'Pan-India', description: 'India’s premier bespoke wedding atelier with proprietary AI systems for cross-cultural family harmony.', crossCulturalExpertise: 10, isFeatured: true }
  ];
  await Vendor.insertMany(vendors);

  // 5. Pre-populated Budget Ledger
  await Budget.create({
    userId,
    totalBudget: 15000000,
    currency: 'INR',
    expenses: [
      { id: 'exp_1', title: 'The Oberoi Udaivilas Estate Booking', category: 'Venue', plannedAmount: 4800000, actualAmount: 4800000, paid: true, dueDate: '2026-08-01' },
      { id: 'exp_2', title: 'Dual-Heritage Gastronomy Banquet (3 Days)', category: 'Catering', plannedAmount: 3900000, actualAmount: 3750000, paid: true, dueDate: '2026-09-15' },
      { id: 'exp_3', title: 'Mandap Floral Architecture & Courtyard Styling', category: 'Decoration', plannedAmount: 2400000, actualAmount: 2300000, paid: false, dueDate: '2026-10-10' },
      { id: 'exp_4', title: 'Fine-Art Photography & 4K Cinema Chronicle', category: 'Photography', plannedAmount: 1500000, actualAmount: 1500000, paid: true, dueDate: '2026-08-20' },
      { id: 'exp_5', title: 'Couture Parsi Gara & Velvet Achkan Outfits', category: 'Outfits & Jewellery', plannedAmount: 1100000, actualAmount: 950000, paid: true, dueDate: '2026-09-01' },
      { id: 'exp_6', title: 'Dhol Troupes, Live Strings & Sangeet Production', category: 'Entertainment', plannedAmount: 750000, actualAmount: 700000, paid: false, dueDate: '2026-11-01' },
      { id: 'exp_7', title: 'Priest Honorariums, Sacred Samagri & Havans', category: 'Rituals', plannedAmount: 300000, actualAmount: 280000, paid: false, dueDate: '2026-11-15' },
      { id: 'exp_8', title: 'Airport Transfers & Guest Chauffeur Fleet', category: 'Logistics', plannedAmount: 250000, actualAmount: 220000, paid: false, dueDate: '2026-11-20' }
    ]
  });

  // 6. Pre-populated Guest List (demo entries with diverse statuses)
  const guests = [
    { userId, name: 'Ratan Davar', email: 'ratan.d@example.com', side: 'Bride Side', rsvp: 'Attending', mealPreference: 'Non-Veg', accommodation: 'Arranged', tableNumber: 'Table 1 (Family Elders)', relationship: 'Father of the Bride' },
    { userId, name: 'Meher Davar', email: 'meher.d@example.com', side: 'Bride Side', rsvp: 'Attending', mealPreference: 'Non-Veg', accommodation: 'Arranged', tableNumber: 'Table 1 (Family Elders)', relationship: 'Mother of the Bride' },
    { userId, name: 'Harpreet Oberoi', email: 'harpreet.o@example.com', side: 'Groom Side', rsvp: 'Attending', mealPreference: 'Vegetarian', accommodation: 'Arranged', tableNumber: 'Table 2 (Family Elders)', relationship: 'Father of the Groom' },
    { userId, name: 'Simran Oberoi', email: 'simran.o@example.com', side: 'Groom Side', rsvp: 'Attending', mealPreference: 'Vegetarian', accommodation: 'Arranged', tableNumber: 'Table 2 (Family Elders)', relationship: 'Mother of the Groom' },
    { userId, name: 'Zubin Petit', email: 'zubin@example.com', side: 'Bride Side', rsvp: 'Attending', mealPreference: 'Non-Veg', accommodation: 'Arranged', tableNumber: 'Table 3', relationship: 'Cousin' },
    { userId, name: 'Rohit Gill', email: 'rohit.g@example.com', side: 'Groom Side', rsvp: 'Attending', mealPreference: 'Non-Veg', accommodation: 'Arranged', tableNumber: 'Table 4', relationship: 'Best Man' },
    { userId, name: 'Ananya Deshmukh', email: 'ananya@example.com', side: 'Joint', rsvp: 'Attending', mealPreference: 'Vegetarian', accommodation: 'Not Required', tableNumber: 'Table 5', relationship: 'College Friend' },
    { userId, name: 'Dr. Cyrus Wadia', email: 'cyrus.w@example.com', side: 'Bride Side', rsvp: 'Attending', mealPreference: 'Jain', accommodation: 'Arranged', tableNumber: 'Table 1', relationship: 'Uncle' },
    { userId, name: 'Jasleen Kaur', email: 'jasleen@example.com', side: 'Groom Side', rsvp: 'Pending', mealPreference: 'Vegetarian', accommodation: 'Required', tableNumber: 'Table 4', relationship: 'Cousin' },
    { userId, name: 'Vikram Malhotra', email: 'vikram.m@example.com', side: 'Joint', rsvp: 'Declined', mealPreference: 'Non-Veg', accommodation: 'Not Required', tableNumber: 'Unassigned', relationship: 'Colleague' }
  ];
  await Guest.insertMany(guests);

  // 7. Pre-populated Timeline Events
  const timelineEvents = [
    { userId, title: 'Welcoming Ceremony & Parsi Achu Michu Blessing', day: 'Day 1', date: '2026-11-27', startTime: '04:00 PM', endTime: '05:30 PM', venue: 'Palace Arched Courtyard', description: 'Traditional blessings with coconut water, vermilion, and auspicious floral garlands.', tradition: 'Parsi', attire: 'Ivory Handloom Silk', status: 'Scheduled', order: 1 },
    { userId, title: 'Imperial Sangeet & Folk Sufi Night', day: 'Day 1', date: '2026-11-27', startTime: '07:30 PM', endTime: '12:00 AM', venue: 'Lakeside Mirror Pavilion', description: 'High-energy celebration featuring dhol performance, couple dance, and live jazz ensemble.', tradition: 'Joint', attire: 'Velvet Black Tie & Jewel Lehengas', status: 'Scheduled', order: 2 },
    { userId, title: 'Sacred Anand Karaj Ceremony', day: 'Day 2', date: '2026-11-28', startTime: '09:30 AM', endTime: '11:45 AM', venue: 'Lake Pichola Water Pavilion', description: 'The four Laavan circumambulations around the sacred Sri Guru Granth Sahib Sahib.', tradition: 'Sikh Punjabi', attire: 'Pastel Peach Raw Silk & Turbans', status: 'Scheduled', order: 3 },
    { userId, title: 'Traditional Langar & Royal Luncheon', day: 'Day 2', date: '2026-11-28', startTime: '12:30 PM', endTime: '02:30 PM', venue: 'Pichola Promenade', description: 'Communal seated luncheon with authentic Punjabi dal makhani, kulchas, and regional sweets.', tradition: 'Joint', attire: 'Light Traditional', status: 'Scheduled', order: 4 },
    { userId, title: 'The Ashirvad & Vow Exchange Ceremony', day: 'Day 2', date: '2026-11-28', startTime: '05:00 PM', endTime: '06:30 PM', venue: 'Sunset Marble Gazebo', description: 'Solemn Zoroastrian blessing by Dasturjis followed by exchange of custom vows during golden hour.', tradition: 'Parsi', attire: 'Pearl White Gara & Achkan', status: 'Scheduled', order: 5 },
    { userId, title: 'The Grand Imperial Banquet & Ball', day: 'Day 2', date: '2026-11-28', startTime: '08:00 PM', endTime: '02:00 AM', venue: 'Grand Palace Ballroom', description: 'Multi-course banquet with wine pairing, live acoustic orchestra, and toasts.', tradition: 'Joint', attire: 'Couture Royal Regal', status: 'Scheduled', order: 6 }
  ];
  await Timeline.insertMany(timelineEvents);

  // 8. Pre-populated Destinations
  const destinations = [
    { name: 'The Oberoi Udaivilas & Lake Pichola', city: 'Udaipur', state: 'Rajasthan', location: 'Udaipur, Rajasthan', description: 'Regal lakeside palaces reflecting across shimmering waters with private boat arrivals.', cost: '₹1.2 Cr – ₹3.5 Cr', costNumeric: 20000000, capacity: '200–600 Guests', image: '/src/assets/dest_udaipur.jpg', highlights: ['Lakeside Ghat Arrival', 'Intricate Mewar Courtyards', 'Private Fireworks Over Lake'] },
    { name: 'City Palace & Samode Haveli Citadels', city: 'Jaipur', state: 'Rajasthan', location: 'Jaipur, Rajasthan', description: 'Ancient pink-stone ramparts and mirror-inlaid Sheesh Mahal pavilions.', cost: '₹95L – ₹2.8 Cr', costNumeric: 18000000, capacity: '250–800 Guests', image: '/src/assets/dest_jaipur.jpg', highlights: ['Elephant & Horse Baraat Paths', 'Historic Mirror Palace', 'Grand Courtyard Banquets'] },
    { name: 'Taj Fort Aguada & Clifftop Heritage Chapel', city: 'Goa', state: 'Goa', location: 'Sinquerim, Goa', description: 'Portuguese coastal ramparts with private clifftop promontories overlooking Arabian Sea sunsets.', cost: '₹70L – ₹2.2 Cr', costNumeric: 14000000, capacity: '150–500 Guests', image: '/src/assets/dest_goa.jpg', highlights: ['Sunset Beachfront Mandap', 'Portuguese Colonial Architecture', 'Open-Air Amphitheatre'] },
    { name: 'Kumarakom Backwaters Wooden Estate', city: 'Kumarakom', state: 'Kerala', location: 'Kerala', description: 'Serene backwater lotus groves with floating wooden pavilions and Nilavilakku brass lamps.', cost: '₹60L – ₹1.8 Cr', costNumeric: 12000000, capacity: '100–350 Guests', image: '/src/assets/dest_kerala.jpg', highlights: ['Houseboat Bridal Arrival', 'Traditional Sadya Banquet Halls', 'Jasmine Floating Canopy'] }
  ];
  await Destination.insertMany(destinations);

  // 9. Pre-populated Inquiries & Consultations
  await Enquiry.create({
    name: 'Nisha Pillai & Rohan Mehta',
    email: 'nisha.p@example.com',
    tradition: 'Malayali Hindu + Gujarati Jain',
    message: 'Seeking a dual-protocol wedding in Udaipur with strict separate Jain catering line and traditional morning Thali ceremony.',
    status: 'New'
  });

  await Consultation.create({
    name: 'Meera Iyer & Sean Sullivan',
    email: 'meera.s@example.com',
    phone: '+91 98200 11223',
    traditions: 'Tamil Brahmin + Irish Catholic',
    weddingDate: '2026-12-14',
    preferredDate: '2026-09-28',
    preferredTimeSlot: 'Evening (4 PM - 7 PM)',
    consultationType: 'Virtual Concierge',
    notes: 'Interested in dual ceremonies on the same day in Goa clifftop venue.',
    status: 'Confirmed'
  });

  console.log('[SEED] Demo seed data initialization completed successfully!');
}

module.exports = { seedDatabase };
