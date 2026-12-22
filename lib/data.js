// Public contact address for all enquiries.
export const CONTACT_EMAIL = 'cea.civil@psgtech.ac.in';

// Student coordinators and secretaries are shown by role only; their personal
// details are not published in this repository.
export const COORDINATOR_NAME = 'Student Coordinator';
export const SECRETARY_NAME = 'Secretary';
export const PLACEHOLDER_PHONE = '+91 XXXXX XXXXX';

export const SECRETARIES = [
  { name: SECRETARY_NAME, phone: PLACEHOLDER_PHONE },
  { name: SECRETARY_NAME, phone: PLACEHOLDER_PHONE }
];

export const DEVELOPER = { name: 'Jafer Sathik B', email: '24i464@psgtech.ac.in' };

export const PAYMENT_LINK = 'https://events.psginstitutions.in/EMS/register/A9777630110';

// Both deadlines can be moved with environment variables (for example to try
// the flows locally after the event); the defaults are the Yutira 2026 dates.
export const REGISTRATION_CLOSE_ISO =
  process.env.NEXT_PUBLIC_REGISTRATION_CLOSE_ISO || '2026-03-26T23:59:00+05:30';
export const EVENT_COUNTDOWN_TARGET_ISO = '2026-03-27T09:00:00+05:30';

export const events = [
  {
    eventName: 'Survey Smarts',
    category: '',
    one_line_desc: 'Measure with Precision, Build with Vision!',
    description:
      'Survey Smarts is a hands-on technical event designed to test participants\' surveying accuracy, problem-solving skills, and teamwork. In teams of 2-3, participants will engage in two rounds that challenge their ability to measure and compute with precision.',
    round_title_1: 'Measurement Task',
    round_desc_1:
      'This round requires teams to set up and use a theodolite to measure angles and a measuring tape to determine plot dimensions within a strict time frame. Judging is based on the accuracy of measurements and proper methodology.',
    round_title_2: 'Calculation task',
    round_desc_2:
      'This round puts participants analytical skills to the test, as they use their recorded data to compute the plot\u2019s area using mathematical techniques such as triangulation or polygonal formulas. Teams are evaluated on how closely their calculated area matches the actual pre-measured area. With strict time limits, equipment handling rules, and a strong emphasis on fair play, this event promises an exciting and intellectually stimulating experience for all civil engineering enthusiasts.',
    eventId: 'EVNT0001',
    contact_name_1: COORDINATOR_NAME,
    contact_mobile_1: PLACEHOLDER_PHONE,
    contact_name_2: COORDINATOR_NAME,
    contact_mobile_2: PLACEHOLDER_PHONE,
    hall: 'Survey Lab, K Block Ground Floor',
    eventRules:
      '• Equipment Provided: One theodolite and one measuring tape per team.\n• Time Limits: Strictly follow time allocations\u2014late submissions incur a 5% penalty per minute.\n• No External Tools: Only calculators are allowed; mobile phones and software are prohibited.\n• Fair Play: Any malpractice results in immediate disqualification.',
    teamSize: '2-3',
    date: '27',
    month: 'Mar',
    timing: '10:00 AM - 12:00 PM',
    prizes: { winner: 3000, first_runner_up: 1500, second_runner_up: 1000 }
  },
  {
    eventName: 'Build Bound Challenge - Elevate Expectations',
    category: '',
    one_line_desc: 'Design Smart, Bid Sharp!',
    description:
      'Get ready for an electrifying competition that will put your design and construction skills to the test in two thrilling rounds! Students will embark on an exhilarating journey through the dynamic world of civil engineering, where innovation meets real-world challenges.',
    round_title_1: 'Blueprint Blitz',
    round_desc_1:
      'Prepare to unleash your creativity and engineering prowess! Teams will be tasked with tackling unique plot areas, each presenting its own set of complexities. Within the allocated time, participants must craft compelling approval plans, showcasing - "Innovative 2D plans and elevations, Effective space allocation for optimal functionality, Sustainable design solutions, Compliance with regulations with creative twists"',
    round_title_2: 'Vision to Execution',
    round_desc_2:
      'The excitement continues as teams transition to the high-stakes world of tender quoting! In this fast-paced round, participants will step into the shoes of project managers and estimators. Teams must prepare detailed and competitive quotes for their proposed projects, considering factors such as material costs, labor, timelines, and profit margins. With the clock ticking, teams must harness their negotiation skills and business acumen to present persuasive proposals that stand out from the competition.',
    eventId: 'EVNT0002',
    contact_name_1: COORDINATOR_NAME,
    contact_mobile_1: PLACEHOLDER_PHONE,
    contact_name_2: COORDINATOR_NAME,
    contact_mobile_2: PLACEHOLDER_PHONE,
    hall: 'Civil UG Computer Lab, K Block 1st Floor',
    eventRules:
      '• Usage of blocks and importing drawings is strictly prohibited. Participants can bring their own laptop and charger (if required).\n• For team events, every member of the team is required to register for the event and pay the general registration fee.',
    teamSize: '2-3',
    date: '27',
    month: 'Mar',
    timing: '01:00 PM - 04:00 PM',
    prizes: { winner: 4000, first_runner_up: 3000, second_runner_up: 1500 }
  },
  {
    eventName: 'Cipher Craft: Unlocking IS 456:2000',
    category: '',
    one_line_desc: 'Decode the Code, Engineer the Future!',
    description:
      '"Cipher Craft" is a dynamic and engaging event designed for civil engineering students to put their analytical and problem-solving skills to the test. The event\'s focus is to decode and crack the IS 456 code, which pertains to the design and construction of reinforced concrete structures.',
    round_title_1: 'Bidding Blitz',
    round_desc_1:
      'A set of 50 questions will be presented one by one to the participants, who will engage in a bidding process. The team with the highest bid gets to answer. The top 10 teams with the highest points advance to Round 2.',
    round_title_2: 'QR Code Quest',
    round_desc_2:
      'Ten cardboard boxes containing QR codes will be placed in a hall. Teams follow clues, scan QR codes, enter passwords, answer IS 456 questions, and finally solve a crossword. The first three teams to complete the crossword will be awarded.',
    eventId: 'EVNT0003',
    contact_name_1: COORDINATOR_NAME,
    contact_mobile_1: PLACEHOLDER_PHONE,
    contact_name_2: COORDINATOR_NAME,
    contact_mobile_2: PLACEHOLDER_PHONE,
    hall: 'J-313, J-314',
    eventRules:
      'ROUND 1:\n• Each team will be allocated 200 points.\n• Bidding time for each question will be 30 seconds.\n• Teams will begin bidding with a base amount of 10 points, with a bidding increment of 5 points.\n• Teams must answer within 20 seconds after bidding concludes.\n• The top 10 teams with the highest points at the end of the round will progress to the next stage.',
    teamSize: '2-3',
    date: '28',
    month: 'Mar',
    timing: '09:00 AM - 12:00 PM',
    prizes: { winner: 4000, first_runner_up: 3000, second_runner_up: 1500 }
  },
  {
    eventName: 'Build Battle',
    category: '',
    one_line_desc: 'Craft, Construct, Conquer!',
    description:
      'Get ready for a fast-paced, action-packed competition where speed, knowledge, and strategy collide in the Build Battle! This event challenges participants to demonstrate their quick-thinking abilities and civil engineering expertise.',
    round_title_1: 'Quick build and Brainy Bytes',
    round_desc_1:
      'Teams pick a chit with a QR code that opens a Google Form containing a hands-on task and a civil engineering quiz. Teams must complete both within the time limit.',
    round_title_2: 'Material Mystery & Block Battle',
    round_desc_2:
      'Teams select a material and block another team from answering questions on that material. Each team answers 5 questions about their selected material.',
    round_title_3: 'Truss Triumph & Load Test',
    round_desc_3:
      'Teams build a truss using ice cream sticks and glue and undergo load testing. Judges evaluate load capacity, creativity, stability, and functionality.',
    eventId: 'EVNT0004',
    contact_name_1: COORDINATOR_NAME,
    contact_mobile_1: PLACEHOLDER_PHONE,
    contact_name_2: COORDINATOR_NAME,
    contact_mobile_2: PLACEHOLDER_PHONE,
    hall: 'J-313, J-314',
    eventRules:
      '• Each team must consist of 2 members.\n• For team events, every member of the team is required to register and pay the general registration fee.\n• Use of mobile phones is prohibited after scanning the QR code in Round 1 unless permitted by organizers.\n• Misconduct leads to disqualification. The decision of judges and organizers is final.',
    teamSize: '2',
    date: '28',
    month: 'Mar',
    timing: '01:00 PM - 03:00 PM',
    prizes: { winner: 3000, first_runner_up: 1500, second_runner_up: 1000 }
  }
];

export const paperPresentation = {
  ppid: 'PRPN0003',
  eventName: 'Paper Presentation',
  eventMail: 'cea.civil@psgtech.ac.in',
  topic:
    '• Structural Engineering\n• Construction materials\n• Geotechnical and Pavement Engineering\n• Environmental Engineering',
  rules:
    '• Participants can form teams of 2 from the same college.\n• The Participants must select a problem statement from the provided topics.\n• Participants must not indulge in any plagiarism.\n• The shortlisted teams will present their paper on Campus.',
  date: '27',
  month: 'Mar',
  time: '10:00 AM - 04:00 PM',
  deadlineISO: process.env.NEXT_PUBLIC_PAPER_DEADLINE_ISO || '2026-03-22T23:59:00+05:30',
  teamSize: '2',
  hall: 'Civil Department Seminar Hall, K-Block 1st Floor',
  contact1: [COORDINATOR_NAME, PLACEHOLDER_PHONE],
  contact2: [COORDINATOR_NAME, PLACEHOLDER_PHONE]
};

export const workshop = {
  wid: 'WKSP0001',
  workName: 'OpenBIM and Intelligent Building Modelling',
  alteredFee: 200,
  actualFee: 200,
  date: '28',
  month: 'Mar',
  time: '09:00 AM - 01:00 PM',
  hall: 'Seminar Hall, K-Block 1st Floor',
  c1Name: COORDINATOR_NAME,
  c1Num: PLACEHOLDER_PHONE,
  c2Name: COORDINATOR_NAME,
  c2Num: PLACEHOLDER_PHONE,
  presentedBy: 'Dr. Simon Jayasingh and Team, Yatzar Creations Private Limited',
  desc:
    'This workshop introduces participants to OpenBIM as a structured way of understanding buildings, rather than as a software-driven activity, and focuses on developing conceptual clarity for professionals and students who are new to BIM. Participants will understand why BIM exists, how buildings are modelled digitally, how information is structured and exchanged, and how building data can be extracted and evaluated for multiple use cases using code. The sessions move from fundamentals to hands-on modelling and data-driven evaluation, using open standards and neutral workflows.',
  sessions: [
    { title: 'OpenBIM and Use Cases' },
    { title: 'Use of AI for Concept Design' },
    { title: 'Integrated Building Modelling' },
    { title: 'Library Creation' },
    { title: 'OpenBIM Standard Deliverables' },
    { title: 'Data Extraction and Evaluation Using Code' }
  ],
  learningOutcome:
    'Participants develop the ability to interpret digital building models as structured information, understand OpenBIM-based workflows, and recognise how building data supports analysis, coordination, and informed decision-making.'
};

export const fees = {
  general_psg: 100,
  general_other: 150,
  workshop: 200
};

export const psgEmailSuffix = '@psgtech.ac.in';

export const externalParticipantNotice =
  'External participants must bring their ID card and Bonafide certificate from their institution.';

export const titleSponsors = [
  { name: 'ESR Engineers & Builders', logo: '/sponsors/rsk.jpeg' },
  { name: 'RSK Blocks and Pavers', logo: '/sponsors/esr.jpeg' }
];
