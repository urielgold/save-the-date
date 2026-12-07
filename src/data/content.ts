// Site copy — taken verbatim from savethedate-israel.com (only obvious typos fixed).

export const contact = {
  name: 'Davina',
  role: 'Event Manager',
  tel: '+972 (0) 545478858',
  telHref: 'tel:+972545478858',
  email: 'Davina@savethedate-israel.com',
  whatsapp: 'https://wa.me/972545478858',
  instagram: 'https://www.instagram.com/savethedatebydavina',
  facebook: 'https://www.facebook.com/SavetheDatebyDavina',
}

export const nav = [
  { label: 'HOME', to: '/' },
  { label: 'ABOUT US', to: '/about' },
  {
    label: 'OUR SERVICES', to: '/services',
    children: [
      { label: 'All Inclusive', to: '/services#all-inclusive' },
      { label: 'The Day of your event', to: '/services#day-of' },
      { label: 'Concept event', to: '/services#concept' },
    ],
  },
  {
    label: 'GALLERY', to: '/gallery',
    children: [
      { label: 'Weddings', to: '/weddings' },
      { label: 'Bar/Bat Mitsva', to: '/bar-bat-mitsva' },
      { label: 'Concept Event', to: '/concept-event' },
    ],
  },
  { label: 'BLOG', to: '/blog' },
  { label: 'CONTACT US', to: '/contact' },
]

export const categories = [
  { key: 'wedding', label: 'Weddings', to: '/weddings', viewAll: 'View All Wedding Images', cover: 'gallery-header' },
  { key: 'mitzvah', label: 'Bar/Bat Mitsva', to: '/bar-bat-mitsva', viewAll: 'View All Bar/Bat Mitsva Images', cover: 'svc-3' },
  { key: 'concept', label: 'Concept Event', to: '/concept-event', viewAll: 'View All Concept Event Images', cover: 'services-band' },
] as const

export const home = {
  heroCta: 'Make Your Vision a Reality',
  meetTitle: 'MEET THE EVENT PLANNER',
  meet: [
    'Save The Date is a professional and experienced event planning and production team led by Davina Konig.',
    'Our team will provide you with the best possible service in order to make the most out of your event in Israel.',
    'Featuring excellent organizational skills, attention to details, and nearly 10 years of experience, Davina and her team thrive at working under pressure and delivering the best possible experience.',
    'We get to know our clients and take the time to listen to them, to ensure that we fully understand their requests, tastes and their vision for their event. We help them establish the planning process, using our experience and knowledge of the Israeli events industry to ensure that they get the best quality of service for their money.',
    'Established in 2012, the company has already produced a wide variety of successful custom-designed events. We believe every event is one-of-a-kind. Our expertise is working with your requirements and vision -- and then making your dreams come true.',
  ],
  meetMore: 'Want to know more about us',
  meetBtn: 'See Details',
  servicesTitle: 'OUR SERVICES',
  services: [
    {
      n: '1', name: 'All Inclusive', to: '/services#all-inclusive',
      text: ['Your dream event, expertly managed from start to finish. Handling everything with your vision in mind.', "With our dedicated team by your side, you'll enjoy not only the day of the event but all the preparation", 'Let us transform your dreams into unforgettable moments.'],
    },
    {
      n: '2', name: 'The Day of your event', to: '/services#day-of',
      text: ['In order to realize your dreams, and letting you enjoy your day, knowing that someone will take care of everything you prepared,', 'I will be there for you as a coordinator on the event Day.', 'We will help you though your special Day.'],
    },
    {
      n: '3', name: 'Concept Event', to: '/services#concept',
      text: ['You want to organize a very special event, with a special concept. You have an idea in mind, or you a searching for a new concept?', 'We will help you built this vision from A to Z and make every details fit into that vision.'],
    },
  ],
  galleryTitle: 'GALLERY',
  readMore: 'Read more',
}

export const service = {
  title: 'Our Services',
  trio: [
    { n: '1', name: 'All Inclusive', to: '#all-inclusive', text: ['Every event is one-of-a-kind.', 'In order to realize your dream, I will be by your side as a Professional Event Consultant all the way, from the beginning, until everything is perfectly plan. I will also be there as an Event day Coordinator.'] },
    { n: '2', name: 'The Day of your event', to: '#day-of', text: ['You put a lot of thoughts in your event!', 'put together a lots of details!', 'You want to enjoy your Day and be sure that the person responsible on the D day will take care of everything without forgetting a thing and with the attention to details, We will help you though your special Day.'] },
    { n: '3', name: 'Concept Event', to: '#concept', text: ['You want to organize a very special event, with a special concept.You have an idea in mind, or you a searching for a new concept? We will help you built this vision from A to Z and make every details fit into that vision.'] },
  ],
  sections: [
    {
      id: 'all-inclusive', title: 'All Inclusive', img: 'svc-1',
      intro: ['In order to realize your dream, I will be there for you as a Professional Event Consultant and also as an Event day Coordinator.'],
      lead: 'My role includes:',
      items: [
        'Consultation with the families via face-to-face meeting / phone / email / Whatsapp determining your needs, tastes and your vision for their event before your event.',
        'Assistance in budget determination and breakdown as needed, and establishment of payment itinerary',
        'Selection, with you, of the perfect venue for your event.',
        'Research of event professionals in the categories: Decoration, photographer and bands or DJ, singer, welcome packages, Rabbi, etc. that fit your event style and budget and to provide you with suggestions and guidance in making the final selections',
        'Contract review and negotiation.',
        'Discussion of theme, colors, style and complete event design and theme.',
        'Help with the Rabbinical procedure, and other rituals, if needed.',
        'Attendance at all vendors appointments of your choice, with or without you.',
        'Professional in-person consultation time throughout the planning process. Regular and punctual progress communications. You will receive all the checklist, tables and forms to keep it all organized.',
        'Tours, transportation, accommodations and others event logistics (VIP airport, hotels, activities for your guests)',
        'Development of a detailed event timeline and floor plan (by the decorator)',
        'Follow up telephone calls to all contracted vendors 1 week before the event day',
        'Full event on-site attendance from the set up until the last course has been served, for coordination and on the day of your event. We deal with the venue and suppliers, resolving any issues that arise and making sure the timeline are respected.',
        'A team of event coordinators, accordingly to the number of guests announced (approx. one for each hundred guest) will be on site the day of the event and will welcome the guests and manage the timing of the event letting you enjoying at the maximum your event.',
      ],
      outro: { strong: 'Our team', rest: 'will provide you with the best possible service in order to make the most out of your event in Israel.', line: 'We believe every event is one-of-a-kind. Our expertise is working with your requirements and vision - and then making your dreams come true' },
    },
    {
      id: 'day-of', title: 'The Day of your event', img: 'svc-2',
      intro: ['You put a lot of thoughts in your event, put together a lots of details, but finally you want to enjoy your day and be sure that the person responsible on the D day will take care of everything without forgetting a thing and with the attention to details, And even because you want a professional to take over.', 'We are here for you!'],
      lead: 'As an Event Coordinator day my role will includes:',
      items: [
        'Visit to ceremony and reception sites prior your event.',
        'Development of a detailed event timeline',
        'Follow up telephone calls to all contracted vendors 1 week before event day',
        'Full event on-site attendance from the set up until the last course has been served, for coordination and on the day of your event.',
        'A team of event coordinators accordingly to the number of guests announced (approx. one for each hundred guest) on site, the day of the event.',
      ],
    },
    {
      id: 'concept', title: 'Concept event', img: 'svc-3',
      intro: ['You want to realize a Dream, you have a concept in mind or searching for one. We are here to help you built this concept from the beginning and making your dream come true thought every details of the event.'],
      lead: 'My role includes:',
      items: [
        'Consultation with you via face-to-face meeting / phone / email / Whatsapp determining your vision and needs for the event.',
        'Contract review and negotiation',
        'Discussion of theme, colors, style and complete event design.',
        'A team of event coordinators (accordingly to the number of guests announced (approx. one for each hundred guest) on site, the day of the event will welcome the guests and manage the timing.',
      ],
    },
  ],
}

export const about = {
  title: 'About Us',
  quote: '"I love to create, to plan and to organize and live for that amazing moment when I can see my months of hard work all coming together in yet another unique and gorgeous event."',
  meTitle: "I'm Davina",
  me: [
    'In 2012, I created "Save the Date".',
    'Beforehand, I was an investment manager for 10 years.',
    'This is how I nurtured organizational skills, attention to detail, strong communication and negotiation skills with international partners and clients.',
    'In 2012, I decided to put my expertise, knowledge, ability to manage budgets and solve problems, my diplomacy and my capacity to work under pressure at your service to provide you with the best experience for your events here in Israel.',
    'Born in the USA and grown up in France, I have spent a great deal of my time, since my Aliya almost two decades ago, helping English and French speaking clients living both in Israel and abroad to plan the weddings and other special events of their dreams.',
    "Being multi tasking, when I'm not planning event, I love planning for my family, my husband and my four wonderful kids.",
    'I love my job, because it allows me to bring to life the beautiful events you had in mind and taking care of all the little details. I love to create, to plan and to organize and live for that amazing moment when I can see my months of hard work all coming together in yet another unique and gorgeous event.',
  ],
  serviceTitle: 'Concerning your event and my service for you:',
  service: [
    'We will get to know you well and take the time to listen to you, to ensure we fully understand your demands, needs, tastes, traditions and your vision for your event.',
    'We will help you imagine your event and set up a planning process which will provide you with the best possible service to make the most out of your event in Israel.',
    'We will use our experience and knowledge of the Israeli events industry to ensure that you get the quality of service that you deserve.',
    'We know how to work under pressure, and we will deliver to you the best possible experience.',
    'The company has already produced a wide variety of successful custom-designed events.',
    'We believe every event is one-of-a-kind.',
    'Our expertise is working with your requirements and vision in order to make your dreams come true.',
  ],
  whyTitle: 'Why choosing SavetheDate?',
  why: [
    'We are dedicated to your event’s success',
    'We will not stop until each detail is as perfect as you dreamt it',
    'We will help you create your vision',
    'We will help though the Israeli industry market which is our specialty',
    'We will help you keep your budget',
    'With us you will receive personal and attentive service throughout the stages',
    'We really care about you!',
    'And we do all of it because we love what we do',
  ],
  closing: 'We believe that planning your event should be a fun and enjoyable process for you and we are here to help you !',
}

export const form = {
  title: 'AT YOUR SERVICE',
  lead: ['Tell me a little about your event so I can', 'begin the creation process and see how', 'I can help you realize your dream'],
  name: 'Name', email: 'Email', phone: 'Phone', date: 'Event Date', service: 'Choose your service:', message: 'Message',
  services: ['All Inclusive', 'The Day of your event', 'Concept event'],
  send: 'Send Message',
  ok: ['Thank you for contacting us.', 'We will get back to you as soon as possible'],
  err: ['Oops, there was an error sending your message.', 'Please try again later'],
}

export const footer = {
  email: 'YOUR EMAIL ADDRESS',
  question: 'ASK US A QUESTION',
  submit: 'SUBMIT',
}

export const pages = {
  gallery: 'Gallery',
  blog: 'Blog',
  contact: 'Contact Us',
  viewMore: 'View more',
  readMore: 'Read More',
  previous: 'Previous',
  next: 'Next',
}
