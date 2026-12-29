// src/lib/guides.ts
//
// Written guides at /guides/<slug> (SEO, 12 Dec 2026). The trade pages rank
// for "<trade> contractors in Mumbai"; these go after the questions people
// search before that, e.g. "how to check a contractor" or "when to do
// waterproofing in Mumbai", and link through to the trade pages.
//
// Same rules as src/lib/trade-guides.ts: practical and true, no prices, no
// made-up figures, and nothing about what (kalm) checks beyond the three
// checks on the homepage (GSTIN on the GST portal, speaking with the
// contractor, speaking with developers they've worked with). Where a rule or
// approval applies, word it as advice to check, not as legal advice.
// To add a guide, add an entry here; the page, the /guides list, the
// sitemap and the links from trade pages pick it up.

export type GuideSection = {
  heading: string;
  paras?: string[];
  list?: string[];
  /** Trade names (as in src/lib/trade-types.ts) to link to from this section. */
  trades?: string[];
};

export type Guide = {
  slug: string;
  /** The page heading and Google title. Keep under 60 characters. */
  title: string;
  /** Shown under the link in Google. Under 160 characters. */
  description: string;
  published: string; // YYYY-MM-DD
  updated: string; // YYYY-MM-DD
  intro: string;
  sections: GuideSection[];
  /** Trade pages this guide belongs to: linked at the end, and listed on those trade pages. */
  relatedTrades: string[];
};

export const GUIDES: Guide[] = [
  {
    slug: 'how-to-check-a-contractor-in-mumbai',
    title: 'How to check a contractor before you hire in Mumbai',
    description:
      'Three checks to run before you hire a contractor in Mumbai: their GSTIN, a direct conversation, and a call to developers they have worked with.',
    published: '2026-12-12',
    updated: '2026-12-12',
    intro:
      "Most contractor problems start before the work does: a name picked from a WhatsApp forward, an advance paid on a handshake, a scope nobody wrote down. A few hours of checking up front can save months of trouble. These are the checks our team runs before a contractor is marked Verified on (kalm), and you can run every one of them yourself.",
    sections: [
      {
        heading: '1. Check their GSTIN on the GST portal',
        paras: [
          'Ask for their GSTIN (GST number). On the GST portal, services.gst.gov.in, use Search Taxpayer to look it up. You don\'t need to log in.',
        ],
        list: [
          'The legal name or trade name matches the business you are talking to.',
          'The status is Active.',
          'The principal place of business matches what they told you.',
        ],
      },
      {
        heading: '',
        paras: [
          'A small contractor may not be registered for GST. That is not automatically a problem, but the other checks matter more, and you may not be able to claim input tax credit on their bills. Ask your CA if that matters for your project.',
        ],
      },
      {
        heading: '2. Speak with them directly',
        paras: [
          'Call or meet the owner, or the person who will actually run your site, not only a salesperson or a middleman. Useful questions:',
        ],
        list: [
          'Who will supervise the site day to day?',
          'Is the labour your own, or subcontracted?',
          'Which other sites are you running right now?',
          'How do you plan around the monsoon?',
        ],
      },
      {
        heading: "3. Speak with developers they've worked with",
        paras: [
          'Ask for one or two developers or housing societies they have worked for recently, and call them. A contractor who won\'t share a single past client has given you an answer.',
        ],
        list: [
          'Did they finish on time? If not, why not?',
          'Did the final bill match the quote?',
          'How did they deal with problems and defects after handover?',
          'Would you hire them again?',
        ],
      },
      {
        heading: '4. See finished work',
        paras: [
          'Photos are a start. A finished site you can visit is better, ideally one close in size and type to yours.',
        ],
      },
      {
        heading: '5. Put it in writing',
        paras: ['Before you pay anything, get these in writing:'],
        list: [
          'Scope of work, including materials or brands, and what is excluded.',
          'Payments tied to stages of work, not a large advance up front.',
          'A timeline, and what happens if it slips.',
          'What the guarantee covers, for how long, and what would void it.',
        ],
      },
      {
        heading: 'Warning signs',
        list: [
          'Pressure to pay a large advance before work starts.',
          'No written quote, or a quote far below everyone else with no explanation.',
          "Won't share past clients or finished sites.",
          "A GSTIN that isn't Active, or a name that doesn't match.",
        ],
      },
      {
        heading: 'How (kalm) helps',
        paras: [
          'On (kalm), a contractor is marked Verified only after our team has checked their GSTIN on the GST portal, spoken with them directly, and spoken with developers they have worked with. Until all three are done they stay Pending. You will still want to see their work for yourself and put the job in writing.',
        ],
      },
    ],
    relatedTrades: [],
  },
  {
    slug: 'waterproofing-in-mumbai-when-to-book',
    title: 'Waterproofing in Mumbai: when to book it, what to ask',
    description:
      'Planning terrace, basement or bathroom waterproofing in Mumbai? When to do it before the monsoon, the main systems, and four questions to ask a contractor.',
    published: '2026-12-12',
    updated: '2026-12-12',
    intro:
      'Most leaks in Mumbai show up in the monsoon, but the work that stops them has to happen months earlier. Here is how to plan it.',
    sections: [
      {
        heading: 'When to book',
        paras: [
          'The monsoon usually runs from June to September. Waterproofing needs dry surfaces and time to test the work, so the useful window is roughly October to May.',
          'Good contractors often fill up from around February, as everyone tries to finish before the rains, and work rushed through in May is where many leaks start. Booking in winter gives you a better choice of contractors and time to do the job properly.',
        ],
      },
      {
        heading: 'The main systems',
        paras: [
          'No single product suits every surface. These are the common systems, and they are not interchangeable:',
        ],
        list: [
          'Membranes (bituminous or synthetic sheets), often used on terraces and podiums.',
          'Crystalline treatments, which work within the concrete, often used for basements and water tanks.',
          'Polyurethane (PU) coatings, often used on exposed terraces.',
          'Cementitious coatings, often used in toilets, balconies and other wet areas.',
        ],
      },
      {
        heading: '',
        paras: ['A good contractor recommends a system for your surface and can explain why that one.'],
      },
      {
        heading: 'Four questions to ask any waterproofing contractor',
        list: [
          'Which system do you recommend here, and why that one?',
          'How do you treat joints, pipe openings and the corners where floor meets wall?',
          'Will you do a ponding test, and how long will it run?',
          'What exactly does your guarantee cover, and is it in writing?',
        ],
      },
      {
        heading: 'Why the ponding test matters',
        paras: [
          'On flat areas like terraces and bathrooms, a ponding test holds water on the treated surface for a set time, often a day or more, before tiles or protection go on top. It shows a leak while it is still cheap to fix.',
        ],
      },
      {
        heading: 'Get the guarantee in writing',
        paras: [
          'Ask whether it covers materials, labour or both, for how many years, and what would void it, such as later drilling or tiling by someone else. If the answers are vague, keep looking.',
        ],
      },
    ],
    relatedTrades: ['Waterproofing & Roofing'],
  },
  {
    slug: 'contractors-for-redevelopment-in-mumbai',
    title: 'Redevelopment in Mumbai: which contractors, and when',
    description:
      'The trades a Mumbai redevelopment project needs, in the order they usually come on site, from demolition and piling to lifts, painting and amenities.',
    published: '2026-12-12',
    updated: '2026-12-12',
    intro:
      'A redevelopment project brings dozens of contractors onto one plot over several years. Knowing who comes when lets you line up the next one before the last one finishes. Every project is different; this is the usual order.',
    sections: [
      {
        heading: '1. Clearing and preparing the site',
        paras: [
          'Demolition of the old building, then excavation, piling, shoring and dewatering. On tight plots with neighbours close by, this needs careful planning and monitoring.',
        ],
        trades: ['Site & Groundworks'],
      },
      {
        heading: '2. The structure',
        paras: [
          'Foundations, columns, slabs and walls. Many Mumbai towers use aluminium (Mivan) formwork. Steel structures, canopies and sheds come in where the design needs them.',
        ],
        trades: ['Civil & RCC', 'Structural Steel & Fabrication'],
      },
      {
        heading: '3. Services, while the structure rises',
        paras: [
          'Conduits, pipes, sleeves and ducts go in floor by floor, before plaster and flooring close everything up. Getting these trades in early avoids breaking finished work later.',
        ],
        trades: ['Electrical', 'Plumbing & Sanitation', 'Fire & Life Safety', 'HVAC & Ventilation'],
      },
      {
        heading: '4. Keeping the water out',
        paras: [
          'Basement, podium, terrace and wet-area waterproofing, then the facade, windows and doors. Waterproofing should be finished and tested before flooring goes on top of it.',
        ],
        trades: ['Waterproofing & Roofing', 'Facade & Glazing', 'Doors & Windows'],
      },
      {
        heading: '5. Finishes',
        paras: ['False ceilings and partitions, flooring and tiling, painting, then railings and signage.'],
        trades: ['Ceilings, Partitions & Interiors', 'Flooring & Tiling', 'Painting & Coatings', 'Metalwork, Railings & Signage'],
      },
      {
        heading: '6. Systems, outside works and handover',
        paras: [
          'Lifts and car parking systems, security and building automation, water and sewage treatment, then roads, drains, landscaping and amenities. Approvals such as the fire NOC and lift licences depend on this work being done to the rules, so ask each contractor about their experience with them.',
        ],
        trades: [
          'Lifts & Parking Systems',
          'ELV, Security & Automation',
          'Utilities & Treatment',
          'External Development',
          'Landscape & Irrigation',
          'Amenities',
        ],
      },
      {
        heading: 'Line up the next trade early',
        paras: [
          'Good contractors are booked ahead. Start talking to the next trade well before the current one finishes, and check that each one knows what the trade before and after them needs.',
        ],
      },
    ],
    relatedTrades: ['Site & Groundworks', 'Civil & RCC'],
  },
  {
    slug: 'hvac-and-ventilation-in-mumbai-buildings',
    title: 'HVAC and ventilation in Mumbai buildings: what to ask',
    description:
      'Planning HVAC or ventilation for a Mumbai building? What the work covers, when to bring the contractor in, and the questions to ask before you sign.',
    published: '2026-12-17',
    updated: '2026-12-17',
    intro:
      'In a Mumbai building, HVAC is more than air-conditioning. The same contractor often handles basement ventilation, smoke extraction, kitchen and toilet exhaust, and fresh air. Some of these are safety systems that the fire approvals depend on. Here is what to plan for, and what to ask.',
    sections: [
      {
        heading: 'What the work covers',
        list: [
          'Air-conditioning: split units, VRF / VRV systems, or central chilled water with AHUs and FCUs.',
          'Basement and car-park ventilation, to clear exhaust fumes.',
          'Smoke extraction, and in taller buildings often staircase and lift lobby pressurisation.',
          'Kitchen exhaust for restaurants, canteens and clubhouses.',
          'Toilet exhaust and fresh air for rooms with no openable windows.',
        ],
        trades: ['HVAC & Ventilation'],
      },
      {
        heading: 'Bring them in at the design stage',
        paras: [
          'Ducts, shafts, sleeves through slabs, and space for outdoor units, cooling towers and plant rooms all need to be in the drawings before the structure goes up. Cutting into finished slabs and beams later is slow, costly and can weaken the structure.',
          'HVAC also has to be coordinated with other trades. Smoke extraction and pressurisation work with the fire alarm, and the electrical design needs the full AC and fan load. Ask your fire consultant which systems your building needs, as this depends on its height and use.',
        ],
        trades: ['HVAC & Ventilation', 'Fire & Life Safety', 'Electrical'],
      },
      {
        heading: 'Choosing a system',
        paras: ['There is no single right answer. As a rough guide:'],
        list: [
          'Split units are simple and suit a few rooms.',
          'VRF / VRV runs many indoor units from shared outdoor units. It often suits offices and larger homes, and saves facade space.',
          'Central chilled water, with chillers, cooling towers and AHUs, is usually used in large commercial buildings, malls and hospitals.',
        ],
      },
      {
        heading: '',
        paras: [
          'A good contractor bases the choice on a heat load calculation for your building, not a rough tonnage per square foot, and can explain the running and maintenance costs of each option.',
        ],
      },
      {
        heading: 'Plan for Mumbai weather',
        list: [
          'Humidity: the system has to take moisture out of the air, not only heat, especially when it brings in fresh air.',
          'Condensate: AC units produce a lot of water in humid months. Plan where every drain goes, so it does not stain the facade or leak into ceilings.',
          'Salt air: near the sea, outdoor units can corrode faster. Ask about coil protection and where the units will sit.',
          'Monsoon: outdoor units, louvres and duct openings need to keep rain out.',
        ],
      },
      {
        heading: 'Questions to ask any HVAC contractor',
        list: [
          'Can we see the heat load calculation behind your sizing?',
          'Are you an authorised installer for this brand, and how does that affect the warranty?',
          'Who designs the basement ventilation and smoke extraction, and how will it be tested with the fire system?',
          'How will condensate be drained, floor by floor?',
          'What testing, balancing and commissioning will you do, and will we get the reports?',
          'What does the first-year service cover, and what would an AMC after that include?',
        ],
      },
      {
        heading: 'At handover',
        paras: ['Before the final payment, ask for:'],
        list: [
          'Testing and balancing reports, showing each room gets the air it was designed for.',
          'As-built drawings of ducts, piping and drains.',
          'Operation and maintenance manuals.',
          'Equipment warranties registered in the owner\'s or society\'s name.',
        ],
      },
    ],
    relatedTrades: ['HVAC & Ventilation'],
  },
  {
    slug: 'elv-security-and-automation-in-mumbai-buildings',
    title: 'ELV, security and automation in Mumbai buildings',
    description:
      'Planning CCTV, access control, intercom, networking or BMS for a Mumbai building? What ELV covers, when to plan it, and what to ask the contractor.',
    published: '2026-12-21',
    updated: '2026-12-21',
    intro:
      'ELV (extra-low voltage) covers the low-power systems that make a building secure, connected and easier to run: CCTV, access control, intercom, networking, public address and building management. They are often left until the end of a project, which is when they are hardest to do well. Here is what to plan for, and what to ask.',
    sections: [
      {
        heading: 'What ELV covers',
        list: [
          'Security: CCTV, access control, boom barriers and perimeter security.',
          'Communication: video door phones and intercom, public address, and MATV / IPTV for television.',
          'Networking: structured cabling and Wi-Fi for the common areas and, if you offer it, the flats.',
          'Building management: a BMS that monitors pumps, lifts, DG sets and other services from one place.',
          'Home automation in the flats, if the project offers it.',
        ],
        trades: ['ELV, Security & Automation'],
      },
      {
        heading: 'Plan it at the design stage',
        paras: [
          'ELV is mostly cabling, and cabling needs a route. Conduits in slabs and walls, sleeves through slabs, a riser or shaft for the cables, and a room for the racks and recorders are all easier to build in than to add later. Adding them after plastering usually means chasing walls or running surface conduit.',
          'Keep ELV cables apart from power cables, as running them together can cause interference. Agree the routes with the electrical contractor early.',
        ],
        trades: ['ELV, Security & Automation', 'Electrical'],
      },
      {
        heading: 'How it connects to other systems',
        paras: [
          'Several ELV systems have to work with other trades. Access-controlled doors on escape routes usually need to release when the fire alarm goes off, and a BMS needs signals from pumps, lifts, DG sets and HVAC equipment. Ask your fire consultant which doors and systems must be linked to the fire alarm, and make sure each contractor knows who provides which signal.',
        ],
        trades: ['Fire & Life Safety', 'Lifts & Parking Systems', 'HVAC & Ventilation'],
      },
      {
        heading: 'Plan for Mumbai conditions',
        list: [
          'Monsoon: outdoor cameras, junction boxes and cable entries need to keep rain out. Ask about the protection rating of anything mounted outside.',
          'Salt air: near the sea, outdoor equipment and fixings can corrode faster. Ask what the contractor uses outdoors.',
          'Power cuts: decide which systems must keep running during a cut, and plan UPS or DG backup for them.',
          'Basements: low-lying basements can flood, so keep racks and recorders out of areas that take water.',
        ],
      },
      {
        heading: 'Questions to ask any ELV contractor',
        list: [
          'Can we see a single drawing showing every camera, reader, intercom point and cable route?',
          'Which brands do you propose, and are you an authorised partner for them? How does that affect the warranty?',
          'How long will CCTV footage be kept, and how much storage does that need?',
          'Will the systems work on an open standard, or are we tied to one brand for future additions?',
          'Who sets up the network, the passwords and remote access, and how will they be handed over?',
          'What testing will you do, and what does the first-year service and any AMC after that include?',
        ],
      },
      {
        heading: 'At handover',
        paras: ['Before the final payment, ask for:'],
        list: [
          'As-built drawings of cable routes, racks and every device.',
          'A list of devices with locations, network addresses and serial numbers.',
          'All admin usernames and passwords, changed from the factory defaults and handed to the owner or society.',
          'Operation manuals and equipment warranties in the owner\'s or society\'s name.',
          'Basic training for the facility manager or security staff.',
        ],
      },
    ],
    relatedTrades: ['ELV, Security & Automation'],
  },
  {
    slug: 'facade-contractors-in-mumbai-repair-before-monsoon',
    title: 'Facade contractors in Mumbai: repairs before the monsoon',
    description:
      'Planning facade repair, cladding or glazing on a Mumbai building? What to check before the monsoon, which contractor does what, and what to ask them.',
    published: '2026-12-29',
    updated: '2026-12-29',
    intro:
      'A facade keeps rain out, and in Mumbai it also faces heat, humidity and, near the sea, salt air. Small faults such as a cracked sealant joint or loose plaster are easier to deal with in the dry months than in July. Here is what to look for, who does the work, and what to ask before you hire.',
    sections: [
      {
        heading: 'Start in the dry months',
        paras: [
          'The monsoon usually runs from June to September. External repairs need dry surfaces and safe access, so plan to have the outside work finished before the rain starts.',
          'The repair itself is only part of the time. Inspection, quotes, society approvals, scaffolding and material orders all come first, so a society that starts looking in winter has more room than one that starts in April.',
        ],
      },
      {
        heading: 'What to look for',
        list: [
          'Cracks in external plaster, and plaster that sounds hollow when tapped.',
          'Exposed or rusting steel, or concrete breaking away around it.',
          'Damp patches inside flats, especially around windows and on outside walls.',
          'Sealant that has cracked, hardened or pulled away from the glass, frame or stone.',
          'Cladding panels or stones that are loose, stained at the fixings or out of line.',
          'Blocked drainage holes in window and curtain wall frames.',
        ],
      },
      {
        heading: '',
        paras: [
          'If anything looks loose, keep people away from the area below and get it looked at straight away, whatever the season. Exposed steel or breaking concrete can be a structural matter, so ask a structural engineer to see it before anyone plasters over it.',
        ],
        trades: ['Consultancy Services'],
      },
      {
        heading: 'Which contractor does what',
        paras: ['"Facade work" covers several trades, and one contractor may not do them all:'],
        list: [
          'Curtain walls, structural glazing, ACP, stone cladding and louvres: a facade and glazing contractor.',
          'External plaster and structural repair: a civil contractor.',
          'Leaks through outside walls: a waterproofing contractor, once the cause is known.',
          'External painting: a painting contractor, after the repairs are done and dry.',
          'Leaks at window frames: a window contractor, or whoever installed them if they are still under warranty.',
        ],
        trades: [
          'Facade & Glazing',
          'Civil & RCC',
          'Waterproofing & Roofing',
          'Painting & Coatings',
          'Doors & Windows',
        ],
      },
      {
        heading: 'Find the cause before the cure',
        paras: [
          'Water often enters in one place and shows up in another. Fresh paint or a new line of sealant can hide a leak for a while without fixing it. Ask the contractor to show you where the water is getting in and how they know, for example from a close inspection or a controlled water spray test.',
        ],
      },
      {
        heading: 'If you are building a new facade',
        list: [
          'Bring the facade contractor or consultant in while the structure is still being designed, as brackets and inserts may need to be fixed to the slabs.',
          'Ask who is responsible for the wind load calculations and the shop drawings, and who checks them.',
          'Ask for a mock-up, and agree what water and air tests it has to pass before full production starts.',
          'Discuss fire early. Ask your fire consultant about the cladding material and how the gap between the slab edge and the facade will be sealed.',
          'Plan how the facade will be cleaned and how broken glass will be replaced, before the design is final.',
        ],
        trades: ['Facade & Glazing', 'Fire & Life Safety'],
      },
      {
        heading: 'Questions to ask any facade contractor',
        list: [
          'Can we visit a building you finished a few monsoons ago, and speak with the owner or society?',
          'Do you fabricate and install with your own team, or subcontract either part?',
          'Which glass, panels, sealant and fixings do you propose, and can we see the technical data sheets?',
          'What will you use for brackets and fixings to resist corrosion, especially near the sea?',
          'How will your team reach the work: scaffolding, a gondola or rope access? Who checks it is safe?',
          'How will you protect residents, cars and passers-by below?',
          'What insurance do you carry for work at height?',
        ],
      },
      {
        heading: 'Approvals',
        paras: [
          'Some external repairs, scaffolding over a public footpath or changes to how a building looks may need permission. The rules depend on the building and the work, and heritage buildings may have extra ones. Check with your architect or structural consultant before work starts.',
        ],
      },
      {
        heading: 'At handover',
        paras: ['Before the final payment, ask for:'],
        list: [
          'Photos of the repairs at each stage, including what was under the finished surface.',
          'Results of any water tests, with leaks fixed and tested again.',
          'As-built drawings, and the make and type of glass, panels and sealant used.',
          'A few spare panels, tiles or stones from the same batch, where that is practical.',
          'Written warranties that say what is covered, for how long, and what would void them.',
          'A cleaning and inspection plan for the years ahead.',
        ],
      },
    ],
    relatedTrades: ['Facade & Glazing'],
  },
];

const BY_SLUG = new Map(GUIDES.map((g) => [g.slug, g]));

export function guideBySlug(slug: string): Guide | null {
  return BY_SLUG.get(slug) ?? null;
}

/** Guides that list this trade (by name) in relatedTrades or in a section. */
export function guidesForTrade(trade: string): Guide[] {
  return GUIDES.filter(
    (g) => g.relatedTrades.includes(trade) || g.sections.some((s) => s.trades?.includes(trade)),
  );
}
