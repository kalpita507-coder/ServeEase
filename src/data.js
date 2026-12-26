// ── ServeEase seed data / constants ──────────────────────────────────────────
// Frontend-only stand-in for the future REST API (see README API map).

const img = (id, w = 1000) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const SLOTS = ['09:00 AM', '11:00 AM', '01:00 PM', '03:00 PM', '05:00 PM', '07:00 PM'];

export const STATUSES = ['Requested', 'Accepted', 'In Progress', 'Completed', 'Rejected', 'Cancelled'];

// Valid lifecycle transitions (enforced in UI + would be enforced server-side)
export const TRANSITIONS = {
  Requested: ['Accepted', 'Rejected', 'Cancelled'],
  Accepted: ['In Progress', 'Cancelled'],
  'In Progress': ['Completed'],
  Completed: [],
  Rejected: [],
  Cancelled: [],
};

export const CATEGORIES = [
  { id: 'Electrical', name: 'Electrical', tagline: 'Wiring, fans, switches & full-home safety checks', icon: 'zap', img: img('photo-1621905251189-08b45d6a269e', 700), jobs: '2,400+' },
  { id: 'Plumbing', name: 'Plumbing', tagline: 'Leaks, blockages, taps, tanks & pipeline repair', icon: 'droplet', img: img('photo-1607472586893-edb57bdc0e39', 700), jobs: '1,900+' },
  { id: 'Cleaning', name: 'Cleaning', tagline: 'Deep cleaning, kitchens, bathrooms & move-in cleans', icon: 'sparkles', img: img('photo-1581578731548-c64695cc6952', 700), jobs: '3,100+' },
  { id: 'Appliance Repair', name: 'Appliance Repair', tagline: 'AC, washing machine, fridge, geyser & RO service', icon: 'wrench', img: img('photo-1556911220-bff31c812dba', 700), jobs: '1,600+' },
  { id: 'Painting', name: 'Painting', tagline: 'Fresh coats, touch-ups, texture & waterproofing', icon: 'brush', img: img('photo-1562259949-e8e7689d7828', 700), jobs: '980+' },
  { id: 'Carpentry', name: 'Carpentry', tagline: 'Doors, furniture repair, fittings & custom work', icon: 'hammer', img: img('photo-1504148455328-c376907d081c', 700), jobs: '870+' },
];

const SERVICE_TEMPLATES = {
  Electrical: [
    ['Fan / Light Installation', 'Fitting and wiring for ceiling fans, lights, chandeliers and switches.', 499, '45–60 min'],
    ['Switchboard & MCB Repair', 'Fault finding, MCB replacement and complete switchboard servicing.', 649, '60–90 min'],
    ['Full Home Safety Check', 'Load audit, earthing test and breaker inspection for the whole home.', 999, '2 hrs'],
    ['Inverter & Backup Setup', 'Inverter installation, battery health check and changeover wiring.', 799, '90 min'],
  ],
  Plumbing: [
    ['Leak Detection & Repair', 'Tracing hidden leaks in pipes, joints and fittings, sealed same visit.', 399, '45–60 min'],
    ['Tap, Shower & Fitting Fix', 'Replacement of taps, mixers, flush valves and health faucets.', 349, '30–45 min'],
    ['Blockage Clearing', 'Drain and pipeline blockage removal with machine-assisted clearing.', 599, '60–90 min'],
    ['Water Tank & Motor Service', 'Tank cleaning, float valve repair and pump/motor servicing.', 899, '2 hrs'],
  ],
  Cleaning: [
    ['Full Home Deep Clean', 'Kitchen, bathrooms, balconies and floors — a complete top-to-bottom clean.', 1999, '4–5 hrs'],
    ['Kitchen Deep Cleaning', 'Degreasing chimney, hob, sink, tiles and cabinets, inside-out.', 999, '2–3 hrs'],
    ['Bathroom Deep Cleaning', 'Descaling, grout scrubbing and sanitisation of floors and fittings.', 599, '60–90 min'],
    ['Move-in / Move-out Clean', 'Empty-home cleaning for handovers, deposits and fresh starts.', 1499, '3–4 hrs'],
  ],
  'Appliance Repair': [
    ['AC Service & Repair', 'Filter wash, gas check, cooling coil clean and fault repair.', 449, '45–60 min'],
    ['Washing Machine Repair', 'Motor, drum, drain and control-board diagnosis and repair.', 399, '60 min'],
    ['Fridge & Geyser Service', 'Cooling fault repair, thermostat and heating-element replacement.', 499, '60–90 min'],
    ['Chimney & Hob Servicing', 'Deep degreasing, burner service and auto-clean function check.', 699, '75 min'],
  ],
  Painting: [
    ['1BHK Fresh Paint', 'Two-coat emulsion painting with putty touch-up for a 1BHK.', 8999, '2 days'],
    ['Wall Touch-up & Texture', 'Spot repair, texture matching and accent-wall finishing.', 1499, '3–4 hrs'],
    ['Waterproofing Coat', 'External wall and terrace waterproofing with 2-year support.', 2499, '1 day'],
  ],
  Carpentry: [
    ['Door Repair & Alignment', 'Hinge, latch and alignment fixes for wooden and flush doors.', 449, '45–60 min'],
    ['Furniture Repair', 'Broken legs, loose joints, polish touch-up and re-finish.', 799, '90 min'],
    ['Wardrobe & Fitting Work', 'Channel, hinge and shutter fitting with hardware replacement.', 999, '2 hrs'],
  ],
};

const servicesFor = (category, base, salt) =>
  SERVICE_TEMPLATES[category].map(([title, desc, price, dur], i) => ({
    id: `${salt}-${i + 1}`,
    title,
    desc,
    price: Math.max(199, Math.round((price * base) / 10) * 10),
    duration: dur,
    active: true,
  }));

const mk = (p) => ({
  ...p,
  services: servicesFor(p.category, p.mult, p.id),
});

export const SEED_PROVIDERS = [
  mk({ id: 'p1', name: 'Rahul Verma', business: 'Verma Electric Works', category: 'Electrical', area: 'Koramangala, Bengaluru', state: 'Karnataka', city: 'Bengaluru', areas: ['Koramangala', 'HSR Layout', 'BTM Layout', 'Indiranagar'], rating: 4.9, reviewCount: 212, jobsDone: 540, priceFrom: 499, mult: 1, experience: '8 years', verified: true, approved: true, responseTime: '~15 min', avatar: 'https://randomuser.me/api/portraits/men/11.jpg', img: img('photo-1621905251189-08b45d6a269e'), bio: 'Certified electrician specialising in home wiring, switchboard faults and safety audits. Every visit ends with a full load test and a clear bill — no surprises, pay only after the work is done.' }),
  mk({ id: 'p2', name: 'Amit Singh', business: 'Singh Plumbing', category: 'Plumbing', area: 'HSR Layout, Bengaluru', state: 'Karnataka', city: 'Bengaluru', areas: ['HSR Layout', 'Koramangala', 'Bellandur', 'Marathahalli'], rating: 4.8, reviewCount: 187, jobsDone: 610, priceFrom: 399, mult: 0.95, experience: '10 years', verified: true, approved: true, responseTime: '~20 min', avatar: 'https://randomuser.me/api/portraits/men/12.jpg', img: img('photo-1607472586893-edb57bdc0e39'), bio: 'Master plumber for leaks, blockages and bathroom fittings. Carries genuine spare parts and guarantees fitting work for 90 days.' }),
  mk({ id: 'p3', name: 'Sneha Patel', business: 'Patel Home Cleaners', category: 'Cleaning', area: 'Indiranagar, Bengaluru', state: 'Karnataka', city: 'Bengaluru', areas: ['Indiranagar', 'Ulsoor', 'Koramangala', 'Whitefield'], rating: 4.9, reviewCount: 326, jobsDone: 920, priceFrom: 599, mult: 1.1, experience: '5 years', verified: true, approved: true, responseTime: '~10 min', avatar: 'https://randomuser.me/api/portraits/women/15.jpg', img: img('photo-1581578731548-c64695cc6952'), bio: 'Trained deep-cleaning crew with eco-friendly chemicals safe for kids and pets. Kitchen degreasing is our most-booked service.' }),
  mk({ id: 'p4', name: 'Vikram Rao', business: 'Rao Appliance Repairs', category: 'Appliance Repair', area: 'Whitefield, Bengaluru', state: 'Karnataka', city: 'Bengaluru', areas: ['Whitefield', 'Marathahalli', 'KR Puram', 'Kadugodi'], rating: 4.7, reviewCount: 154, jobsDone: 430, priceFrom: 449, mult: 1, experience: '7 years', verified: true, approved: true, responseTime: '~30 min', avatar: 'https://randomuser.me/api/portraits/men/7.jpg', img: img('photo-1556911220-bff31c812dba'), bio: 'Authorised-service background technician for AC, fridge, washing machine and geyser repair with genuine spares and warranty card.' }),
  mk({ id: 'p5', name: 'Arjun Mehta', business: 'Mehta Electricians', category: 'Electrical', area: 'Andheri West, Mumbai', state: 'Maharashtra', city: 'Mumbai', areas: ['Andheri West', 'Versova', 'Jogeshwari', 'Goregaon'], rating: 4.8, reviewCount: 198, jobsDone: 705, priceFrom: 549, mult: 1.2, experience: '9 years', verified: true, approved: true, responseTime: '~25 min', avatar: 'https://randomuser.me/api/portraits/men/58.jpg', img: img('photo-1504917595217-d4dc5ebe6122'), bio: 'Commercial and residential electrician — society AMC work, load balancing and inverter setups across western Mumbai.' }),
  mk({ id: 'p6', name: 'Kavita Joshi', business: 'Joshi Plumbing Works', category: 'Plumbing', area: 'Powai, Mumbai', state: 'Maharashtra', city: 'Mumbai', areas: ['Powai', 'Chandivali', 'Vikhroli', 'Kanjurmarg'], rating: 4.9, reviewCount: 241, jobsDone: 580, priceFrom: 429, mult: 1.05, experience: '6 years', verified: true, approved: true, responseTime: '~15 min', avatar: 'https://randomuser.me/api/portraits/women/26.jpg', img: img('photo-1585704032915-c3400ca199e7'), bio: 'Plumbing and sanitary work with transparent quotations before any part is replaced. Known for same-day leak closures.' }),
  mk({ id: 'p7', name: 'Neha Gupta', business: 'Gupta Home Cleaners', category: 'Cleaning', area: 'Sector 62, Noida', state: 'Uttar Pradesh', city: 'Noida', areas: ['Sector 62', 'Sector 18', 'Vaishali', 'Indirapuram'], rating: 4.6, reviewCount: 132, jobsDone: 390, priceFrom: 499, mult: 0.9, experience: '4 years', verified: false, approved: true, responseTime: '~40 min', avatar: 'https://randomuser.me/api/portraits/women/38.jpg', img: img('photo-1528740561666-dc2479dc08ab'), bio: 'Apartment deep-cleaning and move-in cleans across Noida and East Delhi with our own trained 3-member crew.' }),
  mk({ id: 'p8', name: 'Rohan Das', business: 'Das Appliance Services', category: 'Appliance Repair', area: 'Salt Lake, Kolkata', state: 'West Bengal', city: 'Kolkata', areas: ['Salt Lake', 'New Town', 'Rajarhat', 'Tangra'], rating: 4.7, reviewCount: 169, jobsDone: 460, priceFrom: 399, mult: 0.9, experience: '8 years', verified: true, approved: true, responseTime: '~20 min', avatar: 'https://randomuser.me/api/portraits/men/56.jpg', img: img('photo-1626806787461-102c1bfaaea1'), bio: 'Appliance diagnostics-first approach: we quote the exact repair cost after inspection and only proceed with your approval.' }),
  mk({ id: 'p9', name: 'Farhan Ahmed', business: 'Ahmed Painting Works', category: 'Painting', area: 'HSR Layout, Bengaluru', state: 'Karnataka', city: 'Bengaluru', areas: ['HSR Layout', 'Koramangala', 'BTM Layout', 'Electronic City'], rating: 4.8, reviewCount: 143, jobsDone: 280, priceFrom: 899, mult: 1, experience: '11 years', verified: true, approved: true, responseTime: '~1 hr', avatar: 'https://randomuser.me/api/portraits/men/35.jpg', img: img('photo-1562259949-e8e7689d7828'), bio: 'Fresh painting, texture walls and waterproofing with dust-free masking. Free colour consultation and site visit before booking.' }),
  mk({ id: 'p10', name: 'Deepa Nair', business: 'Nair Furniture Works', category: 'Carpentry', area: 'Kakkanad, Kochi', state: 'Kerala', city: 'Kochi', areas: ['Kakkanad', 'Edappally', 'Kadavanthra', 'Aluva'], rating: 4.9, reviewCount: 176, jobsDone: 340, priceFrom: 649, mult: 1.05, experience: '9 years', verified: true, approved: true, responseTime: '~35 min', avatar: 'https://randomuser.me/api/portraits/women/57.jpg', img: img('photo-1504148455328-c376907d081c'), bio: 'Fine carpentry for doors, wardrobes and furniture restoration. Custom polish and laminate work with finish guarantee.' }),
  mk({ id: 'p11', name: 'Sanjay Kumar', business: 'Kumar Plumbing', category: 'Plumbing', area: 'Rohini, Delhi', state: 'Delhi', city: 'New Delhi', areas: ['Rohini', 'Pitampura', 'Shalimar Bagh'], rating: 4.5, reviewCount: 98, jobsDone: 260, priceFrom: 349, mult: 0.85, experience: '5 years', verified: false, approved: true, responseTime: '~50 min', avatar: 'https://randomuser.me/api/portraits/men/48.jpg', img: img('photo-1585704032915-c3400ca199e7'), bio: 'Plumbing services in North Delhi. Documents under verification with the ServeEase team.' }),
  mk({ id: 'p12', name: 'Pooja Sharma', business: 'Sharma Cleaners', category: 'Cleaning', area: 'Malviya Nagar, Jaipur', state: 'Rajasthan', city: 'Jaipur', areas: ['Malviya Nagar', 'C-Scheme', 'Vaishali Nagar'], rating: 4.7, reviewCount: 121, jobsDone: 310, priceFrom: 449, mult: 0.85, experience: '3 years', verified: false, approved: true, responseTime: '~45 min', avatar: 'https://randomuser.me/api/portraits/women/1.jpg', img: img('photo-1581578731548-c64695cc6952'), bio: 'Eco-friendly home cleaning crew in Jaipur. Awaiting ServeEase verification visit.' }),
  mk({ id: 'p13', name: 'Arun Prakash', business: 'Prakash Electricians', category: 'Electrical', area: 'Anna Nagar, Chennai', state: 'Tamil Nadu', city: 'Chennai', areas: ['Anna Nagar', 'Velachery', 'Porur', 'T. Nagar', 'Adyar', 'Ambattur'], rating: 4.8, reviewCount: 164, jobsDone: 410, priceFrom: 499, mult: 1, experience: '7 years', verified: true, approved: true, responseTime: '~20 min', avatar: 'https://randomuser.me/api/portraits/men/38.jpg', img: img('photo-1621905251189-08b45d6a269e'), bio: 'Chennai-based electrician for home wiring, MCB faults and safety audits across Anna Nagar, Velachery and Porur. Transparent pricing, pay after service.' }),
  mk({ id: 'p14', name: 'Divya Shankar', business: 'Shankar Plumbing', category: 'Plumbing', area: 'Nungambakkam, Chennai', state: 'Tamil Nadu', city: 'Chennai', areas: ['Nungambakkam', 'Mylapore', 'Tambaram', 'Ambattur', 'Vadapalani'], rating: 4.9, reviewCount: 203, jobsDone: 520, priceFrom: 429, mult: 1.05, experience: '6 years', verified: true, approved: true, responseTime: '~15 min', avatar: 'https://live.staticflickr.com/90/239272036_661c3f7ed1_q.jpg', img: img('photo-1607472586893-edb57bdc0e39'), bio: 'Leak detection and bathroom fitting specialist serving central Chennai — Nungambakkam, Mylapore and Tambaram with 90-day fitting guarantee.' }),
  mk({ id: 'p15', name: 'Karthik Raja', business: 'Raja Appliance Repairs', category: 'Appliance Repair', area: 'RS Puram, Coimbatore', state: 'Tamil Nadu', city: 'Coimbatore', areas: ['RS Puram', 'Peelamedu', 'Saibaba Colony', 'Gandhipuram', 'Saravanampatti'], rating: 4.7, reviewCount: 141, jobsDone: 380, priceFrom: 449, mult: 0.95, experience: '8 years', verified: true, approved: true, responseTime: '~25 min', avatar: 'https://randomuser.me/api/portraits/men/39.jpg', img: img('photo-1626806787461-102c1bfaaea1'), bio: 'AC, washing machine and fridge repair in Coimbatore with genuine spares and warranty. Diagnosis-first quotes before any repair.' }),
  mk({ id: 'p16', name: 'Ravi Chandran', business: 'Chandran Painters', category: 'Painting', area: 'Anna Nagar, Chennai', state: 'Tamil Nadu', city: 'Chennai', areas: ['Anna Nagar', 'Velachery', 'Adyar', 'Porur', 'Mogappair'], rating: 4.8, reviewCount: 132, jobsDone: 260, priceFrom: 899, mult: 1, experience: '9 years', verified: true, approved: true, responseTime: '~30 min', avatar: 'https://randomuser.me/api/portraits/men/37.jpg', img: img('photo-1562259949-e8e7689d7828'), bio: 'Home painting, texture walls and waterproofing in Chennai with dust-free masking and free colour consultation.' }),
  mk({ id: 'p17', name: 'Muthu Kumar', business: 'Muthu Carpentry', category: 'Carpentry', area: 'Tambaram, Chennai', state: 'Tamil Nadu', city: 'Chennai', areas: ['Tambaram', 'Velachery', 'Ambattur', 'Porur', 'Chromepet'], rating: 4.9, reviewCount: 158, jobsDone: 310, priceFrom: 649, mult: 1.05, experience: '11 years', verified: true, approved: true, responseTime: '~25 min', avatar: 'https://randomuser.me/api/portraits/men/47.jpg', img: img('photo-1504148455328-c376907d081c'), bio: 'Carpentry for doors, wardrobes and furniture repair across south Chennai. Custom polish and laminate work with finish guarantee.' }),
  mk({ id: 'p18', name: 'Sowmya Rani', business: 'Sowmya Home Cleaners', category: 'Cleaning', area: 'Velachery, Chennai', state: 'Tamil Nadu', city: 'Chennai', areas: ['Velachery', 'Adyar', 'T. Nagar', 'Nungambakkam', 'Perumbakkam'], rating: 4.8, reviewCount: 219, jobsDone: 540, priceFrom: 599, mult: 1.1, experience: '5 years', verified: true, approved: true, responseTime: '~12 min', avatar: 'https://randomuser.me/api/portraits/women/13.jpg', img: img('photo-1581578731548-c64695cc6952'), bio: 'Trained deep-cleaning crew in Chennai with eco-friendly chemicals safe for kids and pets. Kitchen and bathroom specialists.' }),
  mk({ id: 'p19', name: 'Asif Shaikh', business: 'Shaikh Electric Works', category: 'Electrical', area: 'Madhapur, Hyderabad', state: 'Telangana', city: 'Hyderabad', areas: ['Madhapur', 'Kukatpally', 'Kondapur', 'Hitech City', 'Manikonda'], rating: 4.8, reviewCount: 176, jobsDone: 470, priceFrom: 529, mult: 1.15, experience: '8 years', verified: true, approved: true, responseTime: '~20 min', avatar: 'https://randomuser.me/api/portraits/men/45.jpg', img: img('photo-1621905251189-08b45d6a269e'), bio: 'Residential and commercial electrician in Hyderabad — societies, apartments and villas across the western corridor.' }),
  mk({ id: 'p20', name: 'Venkatesh Goud', business: 'Goud Plumbing', category: 'Plumbing', area: 'Secunderabad, Hyderabad', state: 'Telangana', city: 'Hyderabad', areas: ['Secunderabad', 'Dilsukhnagar', 'LB Nagar', 'Begumpet', 'Malakpet'], rating: 4.7, reviewCount: 149, jobsDone: 390, priceFrom: 419, mult: 1, experience: '7 years', verified: true, approved: true, responseTime: '~25 min', avatar: 'https://randomuser.me/api/portraits/men/20.jpg', img: img('photo-1607472586893-edb57bdc0e39'), bio: 'Same-day leak repair and bathroom fittings in Hyderabad with transparent quotes before any part is replaced.' }),
  mk({ id: 'p21', name: 'Pooja Desai', business: 'Desai Home Cleaners', category: 'Cleaning', area: 'Hinjewadi, Pune', state: 'Maharashtra', city: 'Pune', areas: ['Hinjewadi', 'Koregaon Park', 'Baner', 'Wakad', 'Viman Nagar'], rating: 4.8, reviewCount: 247, jobsDone: 610, priceFrom: 549, mult: 1.05, experience: '4 years', verified: true, approved: true, responseTime: '~15 min', avatar: 'https://randomuser.me/api/portraits/women/46.jpg', img: img('photo-1581578731548-c64695cc6952'), bio: 'Apartment deep-cleaning crew for Pune IT corridor homes — Hinjewadi, Baner and Wakad move-in cleans are our specialty.' }),
  mk({ id: 'p22', name: 'Nikhil Pawar', business: 'Pawar Appliances', category: 'Appliance Repair', area: 'Wakad, Pune', state: 'Maharashtra', city: 'Pune', areas: ['Wakad', 'Viman Nagar', 'Hadapsar', 'Kothrud', 'Aundh'], rating: 4.6, reviewCount: 118, jobsDone: 300, priceFrom: 439, mult: 0.95, experience: '6 years', verified: true, approved: true, responseTime: '~35 min', avatar: 'https://randomuser.me/api/portraits/men/5.jpg', img: img('photo-1556911220-bff31c812dba'), bio: 'AC, washing machine and chimney service in Pune with genuine spares and service warranty card.' }),
  mk({ id: 'p23', name: 'Rakesh Yadav', business: 'Yadav Painting Works', category: 'Painting', area: 'Rohini, New Delhi', state: 'Delhi', city: 'New Delhi', areas: ['Rohini', 'Pitampura', 'Dwarka', 'Karol Bagh', 'Rajouri Garden'], rating: 4.7, reviewCount: 164, jobsDone: 340, priceFrom: 849, mult: 1, experience: '10 years', verified: true, approved: true, responseTime: '~40 min', avatar: 'https://randomuser.me/api/portraits/men/50.jpg', img: img('photo-1562259949-e8e7689d7828'), bio: 'Fresh painting and waterproofing across Delhi — free site visit, colour consultation and dust-free masking.' }),
  mk({ id: 'p24', name: 'Subrata Mondal', business: 'Mondal Carpentry', category: 'Carpentry', area: 'Salt Lake, Kolkata', state: 'West Bengal', city: 'Kolkata', areas: ['Salt Lake', 'Dum Dum', 'Behala', 'Jadavpur', 'Barasat'], rating: 4.8, reviewCount: 137, jobsDone: 290, priceFrom: 629, mult: 1, experience: '9 years', verified: true, approved: true, responseTime: '~30 min', avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&crop=faces&w=160&h=160&q=80', img: img('photo-1504148455328-c376907d081c'), bio: 'Door, wardrobe and furniture carpentry in Kolkata with polish touch-ups and hardware replacement in a single visit.' }),
  mk({ id: 'p25', name: 'Ankita Sen', business: 'Sen Home Cleaners', category: 'Cleaning', area: 'Park Street, Kolkata', state: 'West Bengal', city: 'Kolkata', areas: ['Park Street', 'Ballygunge', 'New Town', 'Salt Lake', 'Gariahat'], rating: 4.9, reviewCount: 231, jobsDone: 560, priceFrom: 579, mult: 1.05, experience: '5 years', verified: true, approved: true, responseTime: '~18 min', avatar: 'https://randomuser.me/api/portraits/women/22.jpg', img: img('photo-1581578731548-c64695cc6952'), bio: 'Eco-friendly deep cleaning for Kolkata homes — kitchens, bathrooms and move-in cleans by our trained crew.' }),
];

export const AREAS = [...new Set(SEED_PROVIDERS.flatMap((p) => p.areas))].sort();

const dayLabel = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
};
export const futureDays = (n = 7) => Array.from({ length: n }, (_, i) => dayLabel(i + 1));
export const todayLabel = dayLabel(0);
export const tomorrowLabel = dayLabel(1);

export const SEED_REVIEWS = [
  { id: 'r1', providerId: 'p1', customer: 'Kavya Reddy', rating: 5, service: 'Switchboard & MCB Repair', date: '12 Dec 2026', text: 'Fixed our tripping MCB in one visit and explained the load issue clearly. Very professional, charged exactly the quoted amount.' },
  { id: 'r2', providerId: 'p1', customer: 'Arun Kumar', rating: 5, service: 'Fan / Light Installation', date: '28 Nov 2026', text: 'Installed 6 lights and 2 fans. Clean work, no mess left behind. Highly recommended.' },
  { id: 'r3', providerId: 'p3', customer: 'Meera Nair', rating: 5, service: 'Kitchen Deep Cleaning', date: '5 Dec 2026', text: 'Chimney and tiles look brand new. The team brought their own equipment and finished on time.' },
  { id: 'r4', providerId: 'p2', customer: 'Suresh Menon', rating: 4, service: 'Leak Detection & Repair', date: '18 Nov 2026', text: 'Found a hidden leak two other plumbers missed. Slight delay in arrival but quality work.' },
  { id: 'r5', providerId: 'p4', customer: 'Divya Reddy', rating: 5, service: 'AC Service & Repair', date: '2 Dec 2026', text: 'AC cooling improved immediately after service. Genuine spare fitted with warranty card.' },
  { id: 'r6', providerId: 'p6', customer: 'Sunita Patil', rating: 5, service: 'Tap, Shower & Fitting Fix', date: '22 Nov 2026', text: 'Transparent pricing before replacing parts. Bathroom fittings look and work perfectly now.' },
];

const hist = (...items) => items.map(([status, at]) => ({ status, at }));

export const SEED_BOOKINGS = []; // Clean slate: only bookings requested after login are stored (see createBooking)

export const SEED_BOOKING_REVIEWS = [];

export const SEED_NOTIFICATIONS = [];

export const SEED_COMPLAINTS = [];

// Demo credentials — SALTED SHA-256 digests only (hash = SHA256(`${salt}:demo1234`)).
// Plaintext passwords are never stored. Production must use bcrypt/argon2id server-side.
export const SEED_CREDENTIALS = [
  { email: 'provider@demo.com', salt: 'se-salt-provider-9c1e', hash: 'f8f276a1541c96317cef7185bd082a8ad93efd627beba280cb9aa06633628b98' },
  { email: 'admin@serveease.com', salt: 'se-salt-admin-4b8d', hash: '83bd1090160bf447a583a38e7d7e8d5c46f362b7cc464d80b897764c23f128cb' },
];

export const SEED_USERS = []; // Populated by registrations after launch

export const FAQ_ITEMS = [
  { q: 'How does booking work on ServeEase?', a: 'Pick a verified provider, choose a fixed slot that suits you, and confirm your address. The provider accepts or declines within a short window, and you can track every status change — Requested, Accepted, In Progress, Completed — from your dashboard.' },
  { q: 'When do I pay?', a: 'ServeEase follows a Pay After Service model for the initial scope. You pay the provider directly once the work is completed and you are satisfied. Online payments are a planned optional extension.' },
  { q: 'Can I cancel a booking?', a: 'Yes. Customers can cancel while a booking is Requested or Accepted, and providers can cancel an Accepted booking if they are genuinely unavailable. The status history always shows who changed what and when.' },
  { q: 'What if two customers pick the same slot?', a: 'A slot can hold only one Accepted booking per provider. If a provider accepts one request, overlapping requests for the same slot are automatically blocked — including simultaneous acceptance attempts.' },
  { q: 'How do reviews work?', a: 'Exactly one review per completed booking, only from the customer who booked it. Reviews power the ratings you see on every provider profile.' },
];

export const inr = (n) => '₹' + Number(n).toLocaleString('en-IN');
