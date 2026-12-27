/**
 * AI CONCIERGE — Intelligent Rule-Based Wedding Planning Chatbot
 * Handles inquiries on rituals, cultures, vendors, budget, guests, destinations, and timelines.
 */

const KNOWLEDGE_RESPONSES = [
  {
    keywords: ['ritual', 'ceremony', 'pheras', 'anand karaj', 'muhurtham', 'nikah', 'vow', 'mandap'],
    category: 'rituals',
    reply: `In a cross-cultural celebration, our philosophy is 'Equal Sanctity, Dual Protocol'. Rather than shortening or diluting sacred rites, we schedule sequential or complementary ceremonies (such as a serene morning Anand Karaj or Muhurtham followed by an evening Pheras or Vow Exchange). We also create bespoke bilingual ceremony guides so guests from both traditions understand the profound spiritual meaning of every ritual.`
  },
  {
    keywords: ['culture', 'tradition', 'cross cultural', 'fusion', 'intercultural', 'religion', 'family'],
    category: 'cultures',
    reply: `Heritage & Harmony specializes in weaving diverse heritages seamlessly. We balance color palettes (e.g., Punjabi Saffron & Crimson with Tamil Kanjeevaram Gold & Ivory), curate bilingual stationery, and train our master of ceremonies to bridge cultural dialogues so both families feel deeply honoured and celebrated.`
  },
  {
    keywords: ['vendor', 'photographer', 'catering', 'caterer', 'decor', 'makeup', 'planner', 'music', 'dhol'],
    category: 'vendors',
    reply: `All vendors in our curated atelier are vetted for cross-cultural fluency. For catering, our culinary directors ensure strict separation of pure vegetarian/Jain lines alongside authentic regional delicacies. For photography, our dual-chronicle cinematographers understand the nuanced cues of every cultural milestone.`
  },
  {
    keywords: ['budget', 'cost', 'expense', 'price', 'lakh', 'crore', 'money', 'save'],
    category: 'budget',
    reply: `Our AI Budget & Timeline Optimizer typically allocates ~32% to Venue & Accommodations, ~26% to Multi-Cuisine Gastronomy, ~16% to Decor & Floral Architecture, and ~10% to High-Fashion Visual Documentation. We identify key savings through dual-purpose venue staging and consolidated production infrastructure without compromising on luxury.`
  },
  {
    keywords: ['guest', 'rsvp', 'seating', 'diet', 'meal', 'table', 'accommodation'],
    category: 'guests',
    reply: `Guest hospitality is paramount. Our system tracks detailed meal preferences (Jain, Pure Vegetarian, Halal, Vegan), side alliances (Bride Side, Groom Side, Joint), and rooming logistics. We recommend an amphitheatre or curved semi-circle seating plan to ensure every guest enjoys an unobstructed view of the sacred ceremony.`
  },
  {
    keywords: ['destination', 'udaipur', 'jaipur', 'goa', 'kerala', 'palace', 'venue', 'resort'],
    category: 'destinations',
    reply: `For royal heritage weddings, Udaipur's lakeside palaces and Jaipur's grand citadels provide unmatched historic majesty. For intimate coastal celebrations, Goa's heritage Portuguese estates offer beachside sunset vistas. Our destinations portfolio spans only five-star heritage properties equipped to handle dual-ceremony logistics.`
  },
  {
    keywords: ['timeline', 'schedule', 'flow', 'muhurtham', 'baraat', 'timing', 'duration'],
    category: 'timeline',
    reply: `A typical luxury cross-cultural wedding weekend spans 3 distinct chapters: Day 1 features intimate Pre-Wedding Rituals (Mehendi & Welcome Sangeet); Day 2 hosts the Sacred Ceremonies during auspicious morning and twilight Muhurtham windows; Day 3 concludes with the Imperial Grand Banquet & Ball.`
  },
  {
    keywords: ['hello', 'hi', 'hey', 'start', 'help', 'planning'],
    category: 'general',
    reply: `Greetings! I am your Heritage & Harmony Wedding Concierge. I am delighted to assist you with cultural fusion strategies, auspicious ritual timings, budget optimization, guest diplomacy, and royal destination curation. What aspect of your celebration may I illuminate today?`
  }
];

function processConciergeMessage(message = '', context = {}) {
  const clean = message.toLowerCase().trim();

  // Find best match by keyword frequency
  let bestMatch = null;
  let highestScore = 0;

  for (const item of KNOWLEDGE_RESPONSES) {
    let score = 0;
    for (const kw of item.keywords) {
      if (clean.includes(kw)) {
        score += 1;
      }
    }
    if (score > highestScore) {
      highestScore = score;
      bestMatch = item;
    }
  }

  if (!bestMatch || highestScore === 0) {
    return {
      message: `That is a wonderful consideration for your wedding. As India's premier Cross-Cultural Wedding Concierge, we approach every celebration with artistic reverence and logistical precision. Would you like guidance on ritual scheduling, vendor matching, budget allocation, or royal palace destinations?`,
      category: 'general',
      suggestions: [
        'How do we handle dual-ceremony timelines?',
        'What is the recommended budget breakdown?',
        'Suggest best venues in Udaipur for 400 guests',
        'How do we accommodate different dietary traditions?'
      ]
    };
  }

  const suggestionsMap = {
    rituals: ['Show auspicious muhurtham windows', 'Generate combined ritual itinerary', 'Explain sacred fire etiquette'],
    cultures: ['Explore Punjabi x Tamil fusion concept', 'How to design bilingual invitations?', 'Family elder diplomatic seating'],
    vendors: ['Recommend top cross-cultural photographers', 'Find multi-cuisine banquet caterers', 'Book verified wedding planner'],
    budget: ['Optimize budget with AI', 'View planned vs actual ledger', 'Where can we save on floral decor?'],
    guests: ['Check RSVP statistics', 'Generate seating layout', 'Filter guests by dietary preference'],
    destinations: ['Explore Lake Palace Udaipur', 'Compare Jaipur vs Goa costs', 'Book site visit consultation'],
    timeline: ['Auto-generate 3-day wedding schedule', 'Calculate baraat transit buffer', 'Check sunset golden hour'],
    general: ['How to start intercultural planning?', 'Explore 6 Cognitive Heritage Systems', 'Book consultation with Atelier']
  };

  return {
    message: bestMatch.reply,
    category: bestMatch.category,
    suggestions: suggestionsMap[bestMatch.category] || suggestionsMap.general
  };
}

module.exports = { processConciergeMessage };
