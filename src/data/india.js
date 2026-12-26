// ── India geography: State → City/Town/Village → Areas ─────────────────────
// Metro cities carry real locality lists; other cities fall back to generic
// zones (Central/North/South/East/West) so the cascade always works.

const c = (name, areas) => ({ name, areas });
const zones = (name) => [`${name} Central`, `${name} North`, `${name} South`, `${name} East`, `${name} West`];

export const GEO = [
  { state: 'Andhra Pradesh', cities: [
    c('Visakhapatnam', ['MVP Colony', 'Madhurawada', 'Gajuwaka', 'Seethammadhara', 'Simhachalam', 'One Town', 'Rushikonda', 'Arilova']),
    c('Vijayawada', ['Laboripet', 'Benz Circle', 'Patamata', 'Gandhi Nagar', 'Near Kanaka Durga Temple']),
    c('Guntur'), c('Nellore'), c('Tirupati', ['KT Road', 'Leela Mahal Circle', 'Korlagunta', 'Airport Road']),
    c('Kakinada'), c('Rajamahendravaram'), c('Anakapalli'), c('Eluru'), c('Ongole'), c('Machilipatnam'),
    c('Chittoor'), c('Anantapur'), c('Kadapa'), c('Kurnool'), c('Vizianagaram'), c('Srikakulam'), c('Bhimavaram'), c('Tenali'), c('Proddatur'),
  ]},
  { state: 'Arunachal Pradesh', cities: [c('Itanagar'), c('Naharlagun'), c('Tawang'), c('Pasighat'), c('Roing'), c('Bomdila'), c('Ziro'), c('Namsai'), c('Tezu')] },
  { state: 'Assam', cities: [
    c('Guwahati', ['Fancy Bazar', 'Paltan Bazar', 'Ganeshguri', 'Maligaon', 'Zoo Road', 'Six Mile', 'Narangi', 'Beltola']),
    c('Silchar'), c('Dibrugarh'), c('Nagaon'), c('Tinsukia'), c('Jorhat'), c('Bongaigaon'), c('Dhubri'),
    c('Diphu'), c('Goalpara'), c('Karimganj'), c('Lakhimpur'), c('Sivasagar'), c('Barpeta'), c('Morigaon'), c('Nalbari'), c('Kokrajhar'), c('Golaghat'),
  ]},
  { state: 'Bihar', cities: [
    c('Patna', ['Boring Road', 'Hathwa Market', 'Rajendra Nagar', 'Kankarbagh', 'Patliputra Colony', 'Bailey Road', 'Danapur', 'Gandhi Maidan']),
    c('Gaya'), c('Muzaffarpur'), c('Bhagalpur'), c('Purnia'), c('Darbhanga'), c('Arrah'), c('Begusarai'),
    c('Katihar'), c('Kishanganj'), c('Munger'), c('Saharsa'), c('Hajipur'), c('Sasaram'), c('Bettiah'), c('Motihari'), c('Siwan'), c('Samastipur'),
  ]},
  { state: 'Chhattisgarh', cities: [c('Raipur'), c('Bhilai'), c('Durg'), c('Bilaspur'), c('Rajnandgaon'), c('Jagdalpur'), c('Ambikapur'), c('Korba'), c('Raigarh'), c('Kanker'), c('Dhamtari'), c('Mahasamund')] },
  { state: 'Goa', cities: [
    c('Panaji', ['Miramar', 'Taligaon', 'Santa Cruz', 'St Inez']),
    c('Margao'), c('Vasco da Gama'), c('Ponda'), c('Mapusa'), c('Bicholim'), c('Valpoi'), c('Curchorem'), c('Quepem'), c('Sanguem'), c('Pernem'),
  ]},
  { state: 'Gujarat', cities: [
    c('Ahmedabad', ['Maninagar', 'Satellite', 'Vastrapur', 'Navrangpura', 'Bopal', 'SG Highway', 'Chandkheda', 'Ghatlodia', 'Odhav', 'Vatva', 'Thaltej', 'Prahlad Nagar']),
    c('Surat', ['Vesu', 'Adajan', 'Athwa', 'Katargam', 'Varachha', 'Udhna', 'Ring Road']),
    c('Vadodara', ['Alkapuri', 'Fatehgunj', 'Manjalpur', 'Karelibaug', 'Gotri', 'Nizampura']),
    c('Rajkot'), c('Bhavnagar'), c('Jamnagar'), c('Junagadh'), c('Gandhinagar', ['Sector 21', 'Sector 11', 'Infocity', 'Kudasan']),
    c('Anand'), c('Bharuch'), c('Mehsana'), c('Porbandar'), c('Godhra'), c('Vapi'), c('Navsari'), c('Palanpur'), c('Patan'), c('Bhuj'),
  ]},
  { state: 'Haryana', cities: [
    c('Gurugram', ['Sector 29', 'Sector 56', 'DLF Phase 1', 'MG Road', 'Sohna Road', 'Sector 47', 'Udyog Vihar']),
    c('Faridabad', ['Sector 15', 'NIT', 'Old Faridabad', 'Sector 21', 'Ballabhgarh']),
    c('Panipat'), c('Yamunanagar'), c('Rohtak'), c('Hisar'), c('Karnal'), c('Sonipat'), c('Ambala'), c('Sirsa'),
    c('Bhiwani'), c('Jhajjar'), c('Palwal'), c('Kaithal'), c('Kurukshetra'), c('Rewari'), c('Jind'),
  ]},
  { state: 'Himachal Pradesh', cities: [c('Shimla'), c('Manali'), c('Dharamshala'), c('Solan'), c('Mandi'), c('Kullu'), c('Hamirpur'), c('Una'), c('Bilaspur'), c('Chamba'), c('Kangra'), c('Palampur'), c('Nahan'), c('Sundernagar')] },
  { state: 'Jharkhand', cities: [
    c('Ranchi', ['Bariatu', 'Lalpur', 'Doranda', 'Hatia', 'Argora', 'Bistupur Road']),
    c('Jamshedpur', ['Bistupur', 'Sakchi', 'Kadma', 'Jugsalai', 'Mango']),
    c('Dhanbad', ['Bank More', 'Hirapur', 'Katras', 'Jharia']),
    c('Bokaro'), c('Giridih'), c('Hazaribagh'), c('Deoghar'), c('Dumka'), c('Jamtara'), c('Godda'), c('Chatra'), c('Koderma'), c('Gumla'), c('Khunti'), c('Chaibasa'),
  ]},
  { state: 'Karnataka', cities: [
    c('Bengaluru', ['Koramangala', 'HSR Layout', 'Indiranagar', 'Whitefield', 'Electronic City', 'Marathahalli', 'BTM Layout', 'Bellandur', 'Hebbal', 'Yelahanka', 'Rajajinagar', 'Malleshwaram', 'JP Nagar', 'Peenya', 'Yeshwanthpur']),
    c('Mysuru', ['Vijayanagar', 'Kuvempunagar', 'VV Mohalla', 'Hebbal', 'Saraswathipuram']),
    c('Mangaluru', ['Bejai', 'Kankanady', 'Kadri', 'Hampankatta', 'Surathkal']),
    c('Hubballi'), c('Belagavi'), c('Kalaburagi'), c('Davanagere'), c('Ballari'), c('Vijayapura'), c('Shivamogga'),
    c('Tumakuru'), c('Raichur'), c('Udupi'), c('Hassan'), c('Mandya'), c('Chitradurga'), c('Bidar'), c('Gadag'), c('Bagalkot'),
  ]},
  { state: 'Kerala', cities: [
    c('Kochi', ['Kakkanad', 'Edappally', 'Vyttila', 'Aluva', 'Fort Kochi', 'Kadavanthra', 'Palarivattom', 'Thrippunithura']),
    c('Thiruvananthapuram', ['Kowdiar', 'Vazhuthacaud', 'Palayam', 'Kazhakkoottam', 'Attingal', 'Neyyattinkara']),
    c('Kozhikode', ['Mavoor Road', 'Puthiyara', 'Beypore', 'Koyilandy']),
    c('Thrissur'), c('Kollam'), c('Palakkad'), c('Alappuzha'), c('Malappuram'), c('Kannur'), c('Kasaragod'),
    c('Pathanamthitta'), c('Kottayam'), c('Kalpetta'), c('Idukki'), c('Thodupuzha'), c('Chalakudy'),
  ]},
  { state: 'Madhya Pradesh', cities: [
    c('Indore', ['Vijay Nagar', 'Palasia', 'Rajwada', 'Bhawarkua', 'Scheme 78', 'Sudama Nagar']),
    c('Bhopal', ['Arera Colony', 'Kolar Road', 'Hoshangabad Road', 'MP Nagar', 'Bairagarh', 'Gulmohar Colony']),
    c('Jabalpur'), c('Gwalior'), c('Ujjain'), c('Sagar'), c('Dewas'), c('Satna'), c('Ratlam'), c('Rewa'),
    c('Burhanpur'), c('Khandwa'), c('Chhindwara'), c('Khargone'), c('Shivpuri'), c('Vidisha'), c('Betul'), c('Panna'),
  ]},
  { state: 'Maharashtra', cities: [
    c('Mumbai', ['Andheri West', 'Powai', 'Bandra', 'Borivali', 'Thane West', 'Mulund', 'Dadar', 'Malad', 'Goregaon', 'Vikhroli', 'Kanjurmarg', 'Versova', 'Jogeshwari', 'Colaba', 'Kurla']),
    c('Pune', ['Koregaon Park', 'Kothrud', 'Hinjewadi', 'Wakad', 'Viman Nagar', 'Aundh', 'Baner', 'Hadapsar', 'Kharadi', 'Pimpri']),
    c('Nagpur'), c('Nashik', ['College Road', 'Gangapur Road', 'Nashik Road', 'Satpur']),
    c('Thane', ['Naupada', 'Ghodbunder Road', 'Majiwada', 'Kasarvadavli']),
    c('Aurangabad'), c('Solapur'), c('Kolhapur'), c('Amravati'), c('Sangli'), c('Satara'), c('Jalgaon'),
    c('Akola'), c('Latur'), c('Dhule'), c('Ahmednagar'), c('Chandrapur'), c('Gondia'), c('Ratnagiri'),
  ]},
  { state: 'Manipur', cities: [c('Imphal'), c('Thoubal'), c('Kakching'), c('Ukhrul'), c('Churachandpur'), c('Senapati'), c('Tamenglong'), c('Bishnupur')] },
  { state: 'Meghalaya', cities: [c('Shillong'), c('Tura'), c('Jowai'), c('Nongstoin'), c('Williamnagar'), c('Baghmara'), c('Resubelpara')] },
  { state: 'Mizoram', cities: [c('Aizawl'), c('Lunglei'), c('Champhai'), c('Saiha'), c('Kolasib'), c('Serchhip'), c('Lawngtlai'), c('Mamit')] },
  { state: 'Nagaland', cities: [c('Kohima'), c('Dimapur'), c('Mokokchung'), c('Tuensang'), c('Zunheboto'), c('Phek'), c('Wokha'), c('Mon'), c('Peren')] },
  { state: 'Odisha', cities: [
    c('Bhubaneswar', ['Saheed Nagar', 'Patia', 'Khandagiri', 'IRC Village', 'Unit 4', 'Chandrasekharpur', 'Nayapalli']),
    c('Cuttack'), c('Rourkela'), c('Berhampur'), c('Sambalpur'), c('Puri'), c('Balasore'), c('Baripada'),
    c('Bhawanipatna'), c('Bargarh'), c('Bolangir'), c('Jeypore'), c('Keonjhar'), c('Paradeep'), c('Rayagada'), c('Sundargarh'), c('Talcher'),
  ]},
  { state: 'Punjab', cities: [
    c('Ludhiana'), c('Amritsar', ['Model Town', 'Ranjit Avenue', 'Hall Bazar', 'Gumtala']),
    c('Jalandhar', ['Model Town', 'Goraya', 'Civil Lines', 'Basti Sheikh']),
    c('Patiala'), c('Bathinda'), c('Mohali', ['Sector 70', 'Phase 7', 'Phase 11', 'Kharar']),
    c('Firozpur'), c('Hoshiarpur'), c('Pathankot'), c('Moga'), c('Sangrur'), c('Kapurthala'), c('Tarn Taran'),
  ]},
  { state: 'Rajasthan', cities: [
    c('Jaipur', ['Malviya Nagar', 'Vaishali Nagar', 'C-Scheme', 'Jagatpura', 'Sanganer', 'Raja Park', 'Bani Park', 'Mansarovar', 'Ajmer Road', 'Tonk Road', 'Sitapura']),
    c('Jodhpur'), c('Udaipur', ['Fateh Sagar', 'Sector 4', 'Hiran Magri', 'Old City']),
    c('Kota'), c('Bikaner'), c('Ajmer'), c('Alwar'), c('Bharatpur'), c('Sikar'), c('Pali'), c('Bhilwara'), c('Barmer'), c('Jhunjhunu'), c('Churu'), c('Dausa'), c('Tonk'),
  ]},
  { state: 'Sikkim', cities: [c('Gangtok'), c('Namchi'), c('Gyalshing'), c('Mangan'), c('Soreng'), c('Pakyong')] },
  { state: 'Tamil Nadu', cities: [
    c('Chennai', ['Anna Nagar', 'Adyar', 'Velachery', 'T. Nagar', 'Nungambakkam', 'Mylapore', 'Tambaram', 'Porur', 'Ambattur', 'Avadi', 'Perambur', 'Vadapalani', 'Alwarpet', 'Egmore', 'Triplicane', 'Besant Nagar', 'Sholinganallur', 'Perumbakkam', 'Medavakkam', 'Pallikaranai', 'Thiruvanmiyur', 'Mogappair', 'Royapuram', 'Kotturpuram']),
    c('Coimbatore', ['RS Puram', 'Peelamedu', 'Gandhipuram', 'Saibaba Colony', 'Saravanampatti', 'Ukkadam', 'Town Hall', 'Ramanathapuram']),
    c('Madurai', ['Anna Nagar', 'Goripalayam', 'Tallakulam', 'Simmakkal', 'Thirupparankundram', 'Madurai Main']),
    c('Tiruchirappalli', ['Srirangam', 'Thillai Nagar', 'K.K. Nagar', 'Cantonment', 'Palakkarai']),
    c('Salem'), c('Tirunelveli'), c('Thanjavur'), c('Vellore'), c('Erode'), c('Tiruppur'), c('Hosur'),
    c('Nagercoil'), c('Kanchipuram'), c('Cuddalore'), c('Dindigul'), c('Karur'), c('Sivakasi'), c('Kumbakonam'),
    c('Nagapattinam'), c('Ramanathapuram'), c('Thoothukudi'), c('Villupuram'), c('Chengalpattu'), c('Chidambaram'),
    c('Pudukkottai'), c('Virudhunagar'), c('Krishnagiri'), c('Dharmapuri'), c('Namakkal'), c('Perambalur'),
    c('Ariyalur'), c('Udhagamandalam (Ooty)'), c('Kodaikanal'), c('Pollachi'), c('Palani'), c('Mayiladuthurai'),
    c('Karaikudi'), c('Sivaganga'), c('Panruti'), c('Arcot'), c('Ambur'), c('Vaniyambadi'), c('Gudiyattam'),
  ]},
  { state: 'Telangana', cities: [
    c('Hyderabad', ['Banjara Hills', 'Jubilee Hills', 'Hitech City', 'Madhapur', 'Kukatpally', 'Secunderabad', 'Dilsukhnagar', 'LB Nagar', 'Begumpet', 'Kondapur', 'Gachibowli', 'Miyapur', 'Uppal', 'Malakpet', 'Ameerpet', 'Mehdipatnam', 'Nampally', 'Koti', 'Tolichowki', 'Manikonda']),
    c('Warangal'), c('Nizamabad'), c('Khammam'), c('Karimnagar'), c('Mahbubnagar'), c('Adilabad'),
    c('Medak'), c('Sangareddy'), c('Siddipet'), c('Jagitial'), c('Peddapalli'), c('Nalgonda'), c('Ramnagaram'),
  ]},
  { state: 'Tripura', cities: [c('Agartala'), c('Dharmanagar'), c('Udaipur'), c('Khowai'), c('Ambassa'), c('Belonia'), c('Santirbazar'), c('Sonamura')] },
  { state: 'Uttar Pradesh', cities: [
    c('Lucknow', ['Hazratganj', 'Aliganj', 'Indira Nagar', 'Rajajipuram', 'Aishbagh', 'Jankipuram', 'Jankipuram Extension', 'Aminabad']),
    c('Kanpur'), c('Agra', ['Tajganj', 'Kamla Nagar', 'Sanjay Place', 'Bodla']),
    c('Varanasi'), c('Prayagraj'), c('Meerut'), c('Bareilly'), c('Aligarh'), c('Moradabad'), c('Gorakhpur'),
    c('Noida', ['Sector 62', 'Sector 18', 'Sector 76', 'Noida Expressway', 'Sector 137', 'Sector 50', 'Sector 34']),
    c('Ghaziabad', ['Raj Nagar', 'Indirapuram', 'Vaishali', 'Crossings Republik', 'Kavi Nagar']),
    c('Jhansi'), c('Ayodhya'), c('Mathura'), c('Saharanpur'), c('Muzaffarnagar'), c('Shahjahanpur'), c('Budaun'), c('Rampur'),
  ]},
  { state: 'Uttarakhand', cities: [c('Dehradun'), c('Haridwar'), c('Roorkee'), c('Haldwani'), c('Nainital'), c('Kashipur'), c('Rishikesh'), c('Kotdwar'), c('Pithoragarh'), c('Almora'), c('Pauri'), c('Tehri'), c('Rudrapur'), c('Srinagar')] },
  { state: 'West Bengal', cities: [
    c('Kolkata', ['Salt Lake', 'New Town', 'Park Street', 'Ballygunge', 'Dum Dum', 'Barasat', 'Howrah', 'Gariahat', 'Behala', 'Shyambazar', 'Rajarhat', 'Jadavpur', 'Tollygunge', 'Barrackpore']),
    c('Howrah'), c('Siliguri'), c('Durgapur'), c('Asansol'), c('Darjeeling'), c('Jalpaiguri'), c('Malda'),
    c('Burdwan'), c('Krishnanagar'), c('Berhampore'), c('Midnapore'), c('Cooch Behar'), c('Raiganj'), c('Kalimpong'),
  ]},
  { state: 'Andaman and Nicobar Islands', cities: [c('Port Blair'), c('Diglipur'), c('Mayabunder'), c('Rangat'), c('Hut Bay')] },
  { state: 'Chandigarh', cities: [c('Chandigarh', ['Sector 17', 'Sector 22', 'Sector 34', 'Sector 35', 'Sector 47', 'Sector 8', 'Sector 9', 'Manimajra'])] },
  { state: 'Dadra and Nagar Haveli and Daman and Diu', cities: [c('Silvassa'), c('Daman'), c('Diu'), c('Khanvel'), c('Amli')] },
  { state: 'Delhi', cities: [
    c('New Delhi', ['Connaught Place', 'Karol Bagh', 'Rohini', 'Pitampura', 'Dwarka', 'Laxmi Nagar', 'Rajouri Garden', 'Saket', 'Hauz Khas', 'Lajpat Nagar', 'Preet Vihar', 'Mayur Vihar', 'Shalimar Bagh', 'Vasant Kunj', 'Malviya Nagar']),
  ]},
  { state: 'Jammu and Kashmir', cities: [
    c('Srinagar', ['Lal Chowk', 'Rajbagh', 'Hazratbal', 'Bemina', 'Hyderpora']),
    c('Jammu', ['Gandhi Nagar', 'Trikuta Nagar', 'Channi Himmat', 'Talab Tillo']),
    c('Anantnag'), c('Baramulla'), c('Kathua'), c('Rajouri'), c('Poonch'), c('Udhampur'), c('Doda'), c('Kishtwar'),
  ]},
  { state: 'Ladakh', cities: [c('Leh'), c('Kargil'), c('Diskit'), c('Padum')] },
  { state: 'Lakshadweep', cities: [c('Kavaratti'), c('Amini'), c('Andrott'), c('Kalpeni'), c('Minicoy'), c('Agatti')] },
  { state: 'Puducherry', cities: [
    c('Puducherry', ['White Town', 'Lawspet', 'Muthialpet', 'Ariyankuppam', 'Ozhukarai', 'Villianur', 'Kottakuppam']),
    c('Karaikal'), c('Mahe'), c('Yanam'),
  ]},
];

export const STATE_NAMES = GEO.map((g) => g.state);

export function getCities(state) {
  return GEO.find((g) => g.state === state)?.cities || [];
}

export function getAreas(state, city) {
  const found = getCities(state).find((x) => x.name === city);
  if (!found) return [];
  return found.areas?.length ? found.areas : zones(city);
}

/** Flat place search across states, cities and areas. */
export function searchPlaces(query, limit = 9) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const out = [];
  for (const g of GEO) {
    if (g.state.toLowerCase().includes(q)) {
      out.push({ type: 'state', state: g.state, label: g.state, path: 'State' });
    }
    for (const city of g.cities) {
      if (city.name.toLowerCase().includes(q)) {
        out.push({ type: 'city', state: g.state, city: city.name, label: city.name, path: `${g.state}` });
      }
      for (const area of getAreas(g.state, city.name)) {
        if (area.toLowerCase().includes(q)) {
          out.push({ type: 'area', state: g.state, city: city.name, area, label: area, path: `${city.name} • ${g.state}` });
        }
      }
    }
  }
  const rank = { state: 0, city: 1, area: 2 };
  return out
    .sort((a, b) => rank[a.type] - rank[b.type] || a.label.localeCompare(b.label))
    .slice(0, limit);
}
