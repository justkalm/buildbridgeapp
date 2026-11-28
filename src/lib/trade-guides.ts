// src/lib/trade-guides.ts
//
// The written part of each trade page (/trades/<slug>), SEO 28 Nov 2026:
// the short summary Google shows under the link (kept under 160 characters,
// or Google cuts it off), and a short buyer's guide for developers and
// housing societies hiring that trade in Mumbai. The contractor list stays
// the main thing on the page; this is what makes it worth ranking.
//
// Keep it practical and true: no prices (they change and vary by site) and
// no claims about what (kalm) checks beyond GSTIN and a direct conversation.
// Where the law requires a licence or approval, say so, worded as advice to
// the buyer. Every trade in src/lib/trade-types.ts must have an entry
// (src/lib/trade-guides.test.ts checks this).

export type TradeGuide = {
  /** Shown under the link in Google. Under 160 characters. */
  description: string;
  /** Two or three sentences: what the trade covers on Mumbai projects. */
  intro: string;
  /** What to look for in a contractor. */
  choose: string[];
  /** Questions to ask before hiring. */
  ask: string[];
  faqs: { q: string; a: string }[];
};

export const TRADE_GUIDES: Record<string, TradeGuide> = {
  'site-and-groundworks': {
    description:
      'Verified site and groundworks contractors in Mumbai: demolition, excavation, piling, shoring and dewatering. See past projects and request quotes.',
    intro:
      'Groundworks set up everything that follows: demolition, excavation, piling, shoring and dewatering. On tight Mumbai plots, with old buildings next door and a monsoon water table, this work needs careful planning and monitoring.',
    choose: [
      'Experience on plots like yours: depth of excavation, soil and rock conditions, and how close the neighbouring buildings are.',
      'A clear method statement for shoring and dewatering, especially if work will run into the monsoon.',
      'Their own equipment (rigs, breakers, pumps) or reliable hire arrangements, so the work doesn\'t stall.',
      'A safety record and site supervision you can see on a visit, not just on paper.',
    ],
    ask: [
      'How will you protect and monitor the neighbouring buildings during excavation?',
      'What is your plan if the excavation fills with water during the monsoon?',
      'Who arranges the permissions and debris disposal for demolition?',
      'Can we visit a site where you did similar piling or shoring?',
    ],
    faqs: [
      {
        q: 'When should excavation start in Mumbai?',
        a: 'Ideally early enough that basement excavation and the foundations are done before the monsoon. Open excavations in June to September need strong dewatering and shoring plans.',
      },
      {
        q: 'Do I need a geotechnical report before piling?',
        a: 'Yes. Your structural consultant designs the piles from a soil investigation report, and the piling contractor works to that design. Ask to see their pile test records from earlier jobs.',
      },
    ],
  },

  'civil-and-rcc': {
    description:
      'Verified civil and RCC contractors in Mumbai: RCC frames, Mivan formwork, post-tensioning, masonry and plaster. See past projects and request quotes.',
    intro:
      'Civil and RCC contractors build the structure: foundations, columns, slabs, walls and plaster. It is usually the biggest package on a project, so the right contractor decides your timeline as much as your quality.',
    choose: [
      'Projects of a similar height and size, ideally ones you can visit or speak to the developer about.',
      'Their slab cycle on recent jobs, and whether they have worked with conventional or Mivan (aluminium) formwork.',
      'Quality control they actually do: cube tests, rebar checks against drawings, curing.',
      'Enough supervisors and labour for your schedule, without depending on a single gang.',
    ],
    ask: [
      'What slab cycle did you achieve on your last building, and with what formwork?',
      'How do you record cube tests and steel test certificates?',
      'Who is the site engineer, and how many sites do they handle at once?',
      'How do you handle work during the monsoon?',
    ],
    faqs: [
      {
        q: 'What is Mivan formwork?',
        a: 'An aluminium formwork system where walls and slabs are cast together. It is fast and gives a smooth finish, which suits repetitive high-rise floors. Conventional formwork is more flexible for varied layouts.',
      },
      {
        q: 'Who decides the concrete grade and steel?',
        a: 'Your structural consultant specifies them on the drawings. The contractor should follow the drawings and show test results; any change should be approved by the consultant in writing.',
      },
    ],
  },

  'structural-steel-and-fabrication': {
    description:
      'Verified structural steel and fabrication contractors in Mumbai: PEB, steel erection, staircases, canopies and MS work. See past projects and request quotes.',
    intro:
      'Steel contractors fabricate and erect structural frames, pre-engineered buildings, staircases, canopies and miscellaneous steelwork. Good fabrication drawings and protection against Mumbai\'s salty, humid air matter as much as the welding.',
    choose: [
      'Their own fabrication shop or yard, and the cranes and crew for erection.',
      'Fabrication drawings prepared and approved before cutting steel.',
      'Material test certificates for the steel they use.',
      'A clear surface treatment: blasting, primer and paint system, or galvanising, suited to a coastal city.',
    ],
    ask: [
      'Who prepares the shop drawings, and how long do they take?',
      'What paint or galvanising system do you propose, and how long should it last?',
      'How do you check welds before erection?',
      'What do you need from us on site for safe erection (access, crane space, power)?',
    ],
    faqs: [
      {
        q: 'Galvanised or painted steel in Mumbai?',
        a: 'Galvanising lasts longer against corrosion, which helps near the sea and in exposed areas. A good multi-coat paint system can also work if it is maintained. Ask the contractor to name the system and its expected life.',
      },
      {
        q: 'What is a PEB?',
        a: 'A pre-engineered building: a steel frame designed and fabricated as a kit, then bolted together on site. It is quick for warehouses, sheds and large open spaces.',
      },
    ],
  },

  'waterproofing-and-roofing': {
    description:
      'Verified waterproofing contractors in Mumbai for terraces, basements, podiums and wet areas. See their finished work and request quotes directly.',
    intro:
      'In Mumbai, waterproofing is tested every monsoon. Terraces, basements, podiums, toilets and external walls each need the right system, laid on a properly prepared surface, before the rains.',
    choose: [
      'A system chosen for the area: membranes, crystalline, PU or cementitious coatings are not interchangeable.',
      'Surface preparation they explain clearly: cleaning, repairing cracks, slopes and corners.',
      'Testing before handover, such as a ponding (flood) test on terraces and wet areas.',
      'A written guarantee that says what is covered, for how long, and who repairs a leak.',
    ],
    ask: [
      'Which system do you recommend here, and why that one?',
      'How do you treat joints, pipe openings and the corners where floor meets wall?',
      'Will you do a ponding test, and how long will it run?',
      'What exactly does your guarantee cover, and is it in writing?',
    ],
    faqs: [
      {
        q: 'When is the best time to waterproof in Mumbai?',
        a: 'Between October and May, when surfaces are dry. Book early: contractors get busy from February, and work rushed just before June is where most failures start.',
      },
      {
        q: 'Can a leak be fixed without breaking the tiles?',
        a: 'Sometimes. Injection grouting can seal cracks and joints from inside. If the original layer has failed across the area, it usually has to be redone properly.',
      },
    ],
  },

  'facade-and-glazing': {
    description:
      'Verified facade and glazing contractors in Mumbai: curtain walls, structural glazing, ACP and stone cladding. See past projects and request quotes.',
    intro:
      'Facade contractors design, fabricate and install the building\'s outer skin: curtain walls, glazing, cladding and louvres. In Mumbai the facade has to handle high-rise wind loads and driving monsoon rain.',
    choose: [
      'Facades of a similar height, with a visit or reference if possible.',
      'In-house design for wind loads and brackets, or a named facade consultant.',
      'Their sources for aluminium systems, glass and sealants, and the documents they hand over.',
      'A plan for access (scaffolding, gondola) and for later maintenance and cleaning.',
    ],
    ask: [
      'Will you build a mock-up or visual sample before full production?',
      'How do you test for water-tightness on site?',
      'What warranty do you give on sealants and glass units?',
      'How will the facade be cleaned and maintained after handover?',
    ],
    faqs: [
      {
        q: 'Unitised or stick curtain wall?',
        a: 'Unitised panels are made in a factory and installed floor by floor, which is faster and better controlled on tall buildings. Stick systems are assembled on site and suit smaller or irregular facades.',
      },
      {
        q: 'What is DGU glass?',
        a: 'A double glazed unit: two panes with a sealed gap. It cuts heat and noise compared with single glass, which helps with air-conditioning and traffic noise.',
      },
    ],
  },

  'doors-and-windows': {
    description:
      'Verified door and window contractors in Mumbai: aluminium and UPVC windows, wooden and fire-rated doors, hardware and shutters. Request quotes.',
    intro:
      'Doors and windows are what residents touch every day, and in Mumbai windows are also the first place monsoon water gets in. Section quality, hardware and installation all matter.',
    choose: [
      'The system or brand they install and the profile sizes, not just "aluminium" or "UPVC".',
      'Installation details: sealing around the frame, sill slopes and drainage holes.',
      'For fire-rated doors, a certificate for the tested door assembly, including frame and hardware.',
      'A sample window installed and approved before bulk orders.',
    ],
    ask: [
      'Which system and hardware brand are you quoting?',
      'How do you seal the gap between the frame and the wall?',
      'Can you show the fire rating certificate for these doors?',
      'What is your lead time per floor once the sample is approved?',
    ],
    faqs: [
      {
        q: 'Aluminium or UPVC windows in Mumbai?',
        a: 'Both work. UPVC insulates well and needs little upkeep; aluminium allows slimmer frames and larger openings. The bigger factor is a good system installed with proper sealing.',
      },
      {
        q: 'Why do sliding windows leak in heavy rain?',
        a: 'Usually from poor sealing around the frame, blocked drainage holes, or a track that holds water. A good installer checks all three.',
      },
    ],
  },

  'flooring-and-tiling': {
    description:
      'Verified flooring contractors in Mumbai: vitrified tiles, marble, granite, wooden, epoxy and industrial floors. See their finished work and request quotes.',
    intro:
      'Flooring contractors lay tiles, stone, wooden, epoxy and industrial floors, plus the screed beneath. A good floor depends on levels, joints and protection after laying, not just the material.',
    choose: [
      'Finished floors you can see in person, in the material you plan to use.',
      'A sample panel laid and approved before the full area.',
      'How they handle levels, slopes in wet areas and joint widths.',
      'Skilled teams for stone work: cutting, polishing and matching marble patterns.',
    ],
    ask: [
      'What adhesive or bedding method will you use for this tile or stone?',
      'How will you protect finished floors from other trades?',
      'Who supplies the material, and who is responsible for wastage?',
      'How do you handle expansion joints on large areas?',
    ],
    faqs: [
      {
        q: 'Should tiles be laid with adhesive or cement mortar?',
        a: 'Large vitrified tiles and stone are usually laid with tile adhesive for better bonding and fewer hollow spots. Your contractor should say which they use and why.',
      },
      {
        q: 'Where does epoxy flooring make sense?',
        a: 'Parking, plant rooms, kitchens and industrial areas, where a seamless, chemical-resistant floor is easy to clean.',
      },
    ],
  },

  'painting-and-coatings': {
    description:
      'Verified painting contractors in Mumbai: interior and exterior painting, texture, putty, and fire-retardant and anti-corrosion coatings. Request quotes.',
    intro:
      'Painting contractors finish interiors and exteriors and apply protective coatings. In Mumbai, exterior paint faces heavy rain and humidity, so surface preparation and timing decide how long it lasts.',
    choose: [
      'A clear specification: brand, product, number of coats and coverage.',
      'Proper preparation: repairing cracks, treating damp patches and using primer.',
      'Scaffolding or rope access arranged safely for exterior work.',
      'Recent exterior jobs that have been through at least one monsoon.',
    ],
    ask: [
      'Which products and how many coats are you quoting?',
      'How do you treat cracks and damp walls before painting?',
      'Will materials come sealed to site, so we can check the products used?',
      'Is there a warranty on the exterior work?',
    ],
    faqs: [
      {
        q: 'When should a building be painted in Mumbai?',
        a: 'In the dry months, roughly October to May. Walls need to dry out after the monsoon before painting, or the paint can blister and peel.',
      },
      {
        q: 'Why do new paint jobs peel so quickly?',
        a: 'Usually from moisture in the wall or poor preparation, not the paint. Fix leaks and dampness first.',
      },
    ],
  },

  'ceilings-partitions-and-interiors': {
    description:
      'Verified interior contractors in Mumbai: false ceilings, drywall and glass partitions, carpentry, modular kitchens and full fit-outs. Request quotes.',
    intro:
      'Interior contractors build false ceilings, partitions, carpentry and complete fit-outs for homes, offices and amenities. Good interiors depend on coordination with electrical, plumbing and HVAC work hidden behind them.',
    choose: [
      'Completed interiors of a similar type and budget you can see.',
      'Detailed drawings and a material schedule before work starts.',
      'Moisture-resistant boards in wet areas, and fire-rated materials where required.',
      'A site supervisor who coordinates with the MEP contractors.',
    ],
    ask: [
      'Where will you leave access panels for services above the ceiling?',
      'Which board, laminate and hardware brands are included in your quote?',
      'How do you handle changes during the work, and how are they priced?',
      'What is the warranty on carpentry and hardware?',
    ],
    faqs: [
      {
        q: 'Gypsum or POP false ceiling?',
        a: 'Gypsum board ceilings are faster, cleaner and more consistent. POP is made on site and allows custom shapes, but takes longer and depends more on the workers\' skill.',
      },
      {
        q: 'What is a turnkey fit-out?',
        a: 'One contractor handles the whole interior: design coordination, civil changes, ceilings, carpentry, electrical and finishes, with a single point of responsibility.',
      },
    ],
  },

  electrical: {
    description:
      'Verified electrical contractors in Mumbai: HT and LT works, panels, wiring, DG sets, lighting, solar and EV charging. See past projects and request quotes.',
    intro:
      'Electrical contractors handle everything from substations and panels to internal wiring, lighting, backup power, solar and EV charging. Safety, approvals and a clean handover with drawings matter as much as the installation.',
    choose: [
      'A valid electrical contractor licence in Maharashtra, needed for this work.',
      'Experience with approvals from the supply company for your area (BEST, Adani Electricity, Tata Power or MSEDCL).',
      'Testing before handover: insulation resistance, earthing and panel checks, with written results.',
      'As-built drawings and a list of installed equipment at the end.',
    ],
    ask: [
      'Who handles the meter and supply applications with the power company?',
      'Which cable, switchgear and panel brands are in your quote?',
      'What tests will you do before handover, and will we get the reports?',
      'Can you take on the AMC (maintenance contract) afterwards?',
    ],
    faqs: [
      {
        q: 'Does an electrical contractor need a licence?',
        a: 'Yes. In Maharashtra, electrical installation work must be done by a licensed electrical contractor with qualified supervisors. Ask to see the licence and check it is current.',
      },
      {
        q: 'Can EV charging be added to an existing building?',
        a: 'Usually, if the building\'s load allows it. An electrical contractor can check the available load and plan chargers in the parking area.',
      },
    ],
  },

  'plumbing-and-sanitation': {
    description:
      'Verified plumbing contractors in Mumbai: water supply, drainage, sanitary fixtures, tanks, pumps and rainwater harvesting. Request quotes directly.',
    intro:
      'Plumbing contractors install water supply, drainage, sanitary fixtures, tanks and pumps. Hidden pipework is expensive to fix later, so pressure testing and correct slopes before closing walls and floors are essential.',
    choose: [
      'A BMC-licensed plumber in the team if you need water connection or drainage applications with the municipality.',
      'Pressure testing of supply lines before walls and floors are closed.',
      'Correct slopes and access points (cleanouts) on drainage lines.',
      'Named pipe and fitting brands, and a clear plan for sleeves through slabs and walls.',
    ],
    ask: [
      'Will you pressure test the lines, and can we witness it?',
      'Which pipe materials and brands are you quoting for supply and drainage?',
      'Who handles the BMC water connection and drainage paperwork?',
      'How will you avoid leaks where pipes pass through waterproofed areas?',
    ],
    faqs: [
      {
        q: 'Do I need a licensed plumber in Mumbai?',
        a: 'For BMC water connection and drainage applications, the work usually has to go through a BMC-licensed plumber. Ask who in the contractor\'s team holds the licence.',
      },
      {
        q: 'Is rainwater harvesting required?',
        a: 'Many new buildings in Mumbai must provide rainwater harvesting as part of approvals. Your architect will confirm what applies to your plot.',
      },
    ],
  },

  'fire-and-life-safety': {
    description:
      'Verified fire safety contractors in Mumbai: hydrants, sprinklers, fire alarms, pumps and testing. See their past projects and request quotes directly.',
    intro:
      'Fire contractors install and maintain hydrants, sprinklers, pumps, alarms and smoke control. In Maharashtra this work is regulated, and a building cannot be occupied without the fire approvals.',
    choose: [
      'A licence as a fire agency under the Maharashtra Fire Prevention and Life Safety Measures Act, 2006.',
      'Experience getting systems approved and through fire brigade inspections.',
      'Equipment brands with the required approvals, named in the quote.',
      'Testing and commissioning records at handover, plus an offer for ongoing maintenance.',
    ],
    ask: [
      'Can we see your licence as a fire agency?',
      'Have you taken a building like ours through the fire brigade\'s inspection?',
      'Who issues the Form B certificate after installation, and every six months after that?',
      'What maintenance contract do you offer?',
    ],
    faqs: [
      {
        q: 'What is the Form B certificate?',
        a: 'A certificate from a licensed fire agency that a building\'s fire systems are in working order. In Maharashtra, buildings submit it to the fire department twice a year, in January and July.',
      },
      {
        q: 'Who designs the fire system?',
        a: 'Usually an MEP or fire consultant, based on the building\'s height and use. The contractor installs to that design and the approved drawings.',
      },
    ],
  },

  'hvac-and-ventilation': {
    description:
      'Verified HVAC contractors in Mumbai: VRF and central AC, chillers, ducting, basement ventilation and smoke extraction. See past projects and request quotes.',
    intro:
      'HVAC contractors design and install air-conditioning, ventilation, basement and kitchen exhaust, and smoke extraction. Correct sizing and good installation keep running costs down for years.',
    choose: [
      'A heat load calculation, not a rough tonnage estimate.',
      'Authorisation from the equipment brand they install, which often affects the warranty.',
      'Pressure and leak testing of refrigerant piping, and well-planned condensate drains.',
      'Testing and balancing at handover, so every room gets the air it was designed for.',
    ],
    ask: [
      'Can we see the heat load calculation behind your sizing?',
      'Are you an authorised installer for this brand?',
      'How will condensate be drained without leaks or smells?',
      'What is covered in the first-year service and the AMC after that?',
    ],
    faqs: [
      {
        q: 'VRF or split ACs?',
        a: 'VRF systems run many indoor units from shared outdoor units, which suits offices and larger homes and saves facade space. Splits are simpler and cheaper for a few rooms.',
      },
      {
        q: 'Why does basement ventilation matter?',
        a: 'Basements with parking need fresh air and smoke extraction for safety. The system is designed to the building\'s fire and approval requirements.',
      },
    ],
  },

  'lifts-and-parking-systems': {
    description:
      'Verified lift and parking system contractors in Mumbai: passenger, fire and car lifts, escalators, stack and automated parking. Request quotes directly.',
    intro:
      'Lift and parking contractors supply, install and maintain lifts, escalators and mechanical parking. In Maharashtra, lifts need government permissions, and the maintenance contract matters as much as the installation.',
    choose: [
      'An authorised installer for the lift brand, or the manufacturer directly.',
      'Experience handling the state lift inspectorate\'s permissions and inspections.',
      'A local service team that responds quickly, with spares available.',
      'For parking systems, references from buildings that have used them for a few years.',
    ],
    ask: [
      'Who obtains the lift permissions and licence to operate?',
      'What is included in the warranty, and in the maintenance contract after it?',
      'How quickly does your team respond to a breakdown?',
      'Are spare parts stocked locally?',
    ],
    faqs: [
      {
        q: 'Do lifts need government approval in Maharashtra?',
        a: 'Yes. Lifts and escalators are regulated by the state, and need permission to install and a licence to operate, with periodic inspection. Your lift contractor usually handles the paperwork.',
      },
      {
        q: 'What is stack parking?',
        a: 'Mechanical parking that lifts cars to stack two or more in one bay. It increases parking on tight plots, but needs regular maintenance.',
      },
    ],
  },

  'elv-security-and-automation': {
    description:
      'Verified ELV and security contractors in Mumbai: CCTV, access control, intercoms, networking, BMS and home automation. Request quotes directly.',
    intro:
      'ELV contractors install the low-voltage systems: CCTV, access control, intercoms, networking, public address, BMS and home automation. These systems work best when planned with the building, not added later.',
    choose: [
      'A design that shows device locations, cabling routes and how the systems connect.',
      'Named brands for cameras, recorders and controllers, with local support.',
      'Structured cabling done neatly, labelled and tested.',
      'Training for the facility team and clear documentation at handover.',
    ],
    ask: [
      'How many days of CCTV recording does your storage give?',
      'Can the systems you propose work together (CCTV, access control, intercom)?',
      'Will the cabling be tested and labelled, with drawings at handover?',
      'What does your maintenance contract cover?',
    ],
    faqs: [
      {
        q: 'What does BMS do?',
        a: 'A building management system monitors and controls equipment like pumps, HVAC and lighting from one place, and raises alarms when something goes wrong.',
      },
      {
        q: 'When should ELV cabling be planned?',
        a: 'During construction, with the electrical work. Running conduits before plaster and ceilings is far cheaper than adding them later.',
      },
    ],
  },

  'utilities-and-treatment': {
    description:
      'Verified utilities contractors in Mumbai: STP, WTP, RO, organic waste converters, garbage chutes and gas piping. See past projects and request quotes.',
    intro:
      'Utilities contractors install sewage and water treatment, waste handling and gas piping. Many larger buildings need these systems for approvals, and they have to keep running long after handover.',
    choose: [
      'Treatment plants sized to the building\'s actual occupancy and water use.',
      'Experience with the approvals and pollution control consents your plant needs.',
      'An operation and maintenance plan, including who runs the plant after handover.',
      'For gas piping, experience with Mahanagar Gas (PNG) connections or the safety approvals for an LPG bank.',
    ],
    ask: [
      'What capacity do you propose, and how did you calculate it?',
      'What will the plant cost to run each month (power, chemicals, staff)?',
      'Do you offer operation and maintenance after handover?',
      'Can we visit a plant you installed that has been running for a while?',
    ],
    faqs: [
      {
        q: 'Does my building need an STP?',
        a: 'Larger residential and commercial projects often need one as part of their approvals. Your architect or MEP consultant will confirm what applies to your project.',
      },
      {
        q: 'What is an organic waste converter?',
        a: 'A machine that turns wet kitchen waste into compost on site. Larger housing societies in Mumbai are expected to process their wet waste themselves.',
      },
    ],
  },

  'external-development': {
    description:
      'Verified external development contractors in Mumbai: internal roads, paver blocks, compound walls, external drainage and street lighting. Request quotes.',
    intro:
      'External development covers everything outside the building: internal roads, paving, compound walls, gates, drainage and lighting. It is the first thing residents and visitors see, and it has to cope with the monsoon.',
    choose: [
      'A levels and drainage plan, so water runs off the site and doesn\'t pool.',
      'Paving and road build-up strong enough for the loads, including fire tender access.',
      'Coordination with underground services before paving, to avoid digging it up later.',
      'Finished campuses you can walk around and inspect.',
    ],
    ask: [
      'How will storm water drain from the roads and paved areas?',
      'What thickness and grade of paver blocks are you quoting?',
      'Are all services laid and tested before paving starts?',
      'How long will paving take before areas can be used?',
    ],
    faqs: [
      {
        q: 'Why do paver blocks sink or come loose?',
        a: 'Usually from a weak base, poor compaction or water collecting underneath. The base layers matter more than the blocks.',
      },
      {
        q: 'When should external work be done?',
        a: 'Near the end of the project, but before the monsoon if possible, after heavy vehicles and cranes have left the site.',
      },
    ],
  },

  'landscape-and-irrigation': {
    description:
      'Verified landscape contractors in Mumbai: podium and terrace gardens, softscape, hardscape, irrigation, green walls and tree transplantation. Request quotes.',
    intro:
      'Landscape contractors create gardens on the ground, podiums and terraces, along with hardscape, irrigation and green walls. Gardens on slabs must work with the waterproofing below them.',
    choose: [
      'Plant choices suited to Mumbai\'s heat, salt air and monsoon.',
      'Root barriers, drainage layers and soil depth for gardens on podiums and terraces.',
      'An irrigation system that suits the plants and is easy to run.',
      'A maintenance period after planting, with replacement of plants that fail.',
    ],
    ask: [
      'How will the garden protect the waterproofing on the podium?',
      'Which plants do you suggest, and why for this site?',
      'How long will you maintain the garden after handover?',
      'Do you handle tree transplantation and the permission it needs?',
    ],
    faqs: [
      {
        q: 'Do I need permission to cut or transplant a tree in Mumbai?',
        a: 'Yes. Cutting or transplanting trees needs permission from the BMC\'s Tree Authority. Plan for it early, because it can affect the project timeline.',
      },
      {
        q: 'What is a green wall?',
        a: 'A vertical garden on a wall, with plants in panels or pockets and built-in drip irrigation. It needs regular maintenance to stay healthy.',
      },
    ],
  },

  amenities: {
    description:
      'Verified amenities contractors in Mumbai: swimming pools, clubhouse fit-outs, gyms, sports courts, play areas and water features. Request quotes directly.',
    intro:
      'Amenities contractors build the shared spaces residents use every day: pools, clubhouses, gyms, sports courts and play areas. Safety, durability and easy maintenance matter more than looks alone.',
    choose: [
      'Completed amenities in buildings that have been in use for a while.',
      'Pool contractors who handle waterproofing, filtration and the plant room together.',
      'Safety-tested equipment and surfaces for play areas and gyms.',
      'Training and a maintenance plan for the society or facility team.',
    ],
    ask: [
      'What filtration system do you propose for the pool, and what does it cost to run?',
      'How is the pool waterproofed and tested before tiling?',
      'Which equipment brands are included, and what is the warranty?',
      'Will you train our maintenance staff?',
    ],
    faqs: [
      {
        q: 'Rooftop or podium pool?',
        a: 'Either can work if the structure is designed for the load. Your structural consultant must confirm it, and waterproofing below the pool is critical.',
      },
      {
        q: 'What surfaces suit kids\' play areas?',
        a: 'Shock-absorbing surfaces such as rubber flooring or EPDM, laid to the right thickness under equipment.',
      },
    ],
  },

  'metalwork-railings-and-signage': {
    description:
      'Verified metalwork contractors in Mumbai: SS and MS railings, glass balustrades, grills and building signage. See their finished work and request quotes.',
    intro:
      'Metalwork contractors make railings, balustrades, grills, decorative metal and signage. In Mumbai\'s salty, humid air, material grade and finish decide whether metalwork stays clean or rusts within a few years.',
    choose: [
      'The right steel grade for the location; SS 316 holds up better than 304 near the sea.',
      'Toughened laminated glass for glass railings, with tested fixings.',
      'Railing heights and gaps that meet safety rules, especially where children live.',
      'Finished jobs that have been outside through a few monsoons.',
    ],
    ask: [
      'Which steel grade and finish are you quoting?',
      'What glass and fixings do you use for glass railings?',
      'How do you anchor railings to the slab or wall?',
      'Do you design and get approval for building signage?',
    ],
    faqs: [
      {
        q: 'Why does stainless steel rust in Mumbai?',
        a: 'Lower grades like 304 can show rust stains in salty air near the sea. Grade 316 resists it better, and all stainless steel needs occasional cleaning.',
      },
      {
        q: 'Are glass railings safe?',
        a: 'Yes, when made with toughened laminated glass and proper fixings, so the glass stays in place even if it cracks.',
      },
    ],
  },

  'consultancy-services': {
    description:
      'Verified construction consultants in Mumbai: structural, architectural, MEP, PMC, quantity surveying, structural audits and approvals. Request quotes.',
    intro:
      'Consultants plan, design and check the work: structural and MEP engineers, architects, project managers, quantity surveyors and approval specialists. The right consultant prevents expensive mistakes before work starts.',
    choose: [
      'Registration and licences their role needs, such as a licensed structural engineer or architect.',
      'Projects of a similar type and scale, with references.',
      'A written scope: what they deliver, how many site visits, and what is extra.',
      'Professional indemnity insurance for design work.',
    ],
    ask: [
      'What exactly is included in your fee, and what is charged extra?',
      'Who will actually work on our project, and how often will they visit the site?',
      'How long will drawings and approvals take?',
      'Can we speak to a developer or society you worked with recently?',
    ],
    faqs: [
      {
        q: 'When does a building need a structural audit?',
        a: 'Older buildings in Mumbai must have periodic structural audits by a registered structural engineer, and an audit is wise before redevelopment decisions or major repairs.',
      },
      {
        q: 'What does a PMC do?',
        a: 'A project management consultant manages the project for the owner: planning, contractor coordination, quality checks, cost control and schedules.',
      },
    ],
  },
};

export function tradeGuide(slug: string): TradeGuide | null {
  return TRADE_GUIDES[slug] ?? null;
}
