// Categories shown in the browse chips and the seller listing form.
// "kind" tells us whether the listing is a product or a service.
export const CATEGORIES = [
  { id: 'food', label: 'Food & Drinks', kind: 'product', icon: 'Utensils' },
  { id: 'thrift', label: 'Thrift & Fashion', kind: 'product', icon: 'Shirt' },
  { id: 'books', label: 'Books & Stationery', kind: 'product', icon: 'BookOpen' },
  { id: 'electronics', label: 'Gadgets & Electronics', kind: 'product', icon: 'Smartphone' },
  { id: 'printing', label: 'Printing & Binding', kind: 'service', icon: 'Printer' },
  { id: 'beauty', label: 'Braiding & Beauty', kind: 'service', icon: 'Scissors' },
  { id: 'laundry', label: 'Laundry', kind: 'service', icon: 'WashingMachine' },
  { id: 'tutoring', label: 'Tutoring', kind: 'service', icon: 'GraduationCap' },
]

// Areas are used for the browse filter. Hostels belong to one area each.
export const AREAS = [
  { id: 'halls', name: 'On-campus halls' },
  { id: 'gaza', name: 'Gaza & Campus Gate' },
  { id: 'kotei', name: 'Kotei' },
  { id: 'bomso', name: 'Bomso & Kentinkrono' },
  { id: 'ayeduase', name: 'Ayeduase' },
  { id: 'other', name: 'Other areas near campus' },
]

// Halls and hostels where students live. "areaId" links to an area above.
export const HOSTELS = [
  // On-campus halls
  { id: 'unity-hall', name: 'Unity Hall (Conti)', areaId: 'halls' },
  { id: 'queens-hall', name: 'Queen Elizabeth II Hall (Queens)', areaId: 'halls' },
  { id: 'independence-hall', name: 'Independence Hall (Indece)', areaId: 'halls' },
  { id: 'university-hall', name: 'University Hall (Katanga)', areaId: 'halls' },
  { id: 'republic-hall', name: 'Republic Hall', areaId: 'halls' },
  { id: 'africa-hall', name: 'Africa Hall', areaId: 'halls' },

  // Gaza & Campus Gate
  { id: 'georgia-hostel', name: 'Georgia Hostel', areaId: 'gaza' },
  { id: 'gaza-hostel', name: 'Gaza Hostel', areaId: 'gaza' },
  { id: 'wilkado-hostel', name: 'Wilkado Hostel', areaId: 'gaza' },
  { id: 'afirim-hostel', name: 'Afirim Hostel', areaId: 'gaza' },
  { id: 'nyberg-hostel', name: 'Nyberg Hostel (Rising Star)', areaId: 'gaza' },
  { id: 'p3-hostel', name: 'P3 Hostel', areaId: 'gaza' },

  // Kotei
  { id: 'shepherds-ville-hostel', name: 'Shepherds Ville Hostel', areaId: 'kotei' },
  { id: 'victory-towers-hostel', name: 'Victory Towers Hostel', areaId: 'kotei' },
  { id: 'providence-hostel', name: 'Providence Hostel', areaId: 'kotei' },
  { id: 'nevada-hostel', name: 'Nevada Hostel Limited', areaId: 'kotei' },

  // Bomso & Kentinkrono
  { id: 'standard-hostel', name: 'Standard Hostel', areaId: 'bomso' },
  { id: 'qwes-confy-hostel', name: 'QWES Confy Hostel', areaId: 'bomso' },
  { id: 'evandy-hostel', name: 'Evandy Hostel', areaId: 'bomso' },
  { id: 'lienda-ville-hostel', name: 'Lienda Ville Hostel', areaId: 'bomso' },

  // Other areas near campus (area still to be confirmed)
  { id: 'st-theresas-hostel', name: "St. Theresa's Hostel", areaId: 'other' },
  { id: 'westend-hostel', name: 'WestEnd Hostel', areaId: 'other' },
  { id: 'golden-paradise-hostel', name: 'Golden Paradise Hostel', areaId: 'other' },
  { id: 'morning-star-palace', name: 'Morning Star Palace', areaId: 'other' },
  { id: 'wagyingo-main-hostel', name: 'Wagyingo Main Hostel', areaId: 'other' },
]

// Public spots where buyer and seller can safely hand over an item.
export const MEETUP_POINTS = [
  { id: 'hostel-gate', name: "Your hostel's main gate", note: 'Security or other residents nearby' },
  { id: 'library', name: 'Main Library entrance', note: 'Busy and well lit during the day' },
  { id: 'great-hall', name: 'Great Hall front steps', note: 'Open area with lots of foot traffic' },
  { id: 'commercial', name: 'Commercial Area', note: 'Shops and security nearby' },
]