export const APP_NAME = 'FBLA Connect';

export const COLORS = {
  primaryNavy: '#0F2C6E',
  background: '#FFFFFF',
  mutedText: '#6B7A99',
  border: '#E6ECF5',
  secondaryBg: '#F2F5F9',
} as const;

export const STORAGE_KEYS = {
  token: 'orbit_token',
  user: 'orbit_user',
  onboardingComplete: 'orbit_onboarding_complete',
} as const;

export const ANIMATION = {
  fast: 200,
  normal: 320,
  slow: 420,
  progress: 350,
} as const;

export const ONBOARDING_STEP_COUNT = 4;

export const ROLE_OPTIONS = ['Member', 'Officer', 'Advisor'] as const;

export const INTEREST_OPTIONS = [
  'Competitive Events',
  'Meetings',
  'Workshops',
  'Fundraisers',
  'Service',
] as const;

export const STATE_ASSOCIATIONS = [
  'Alabama',
  'Alaska',
  'Arizona',
  'Arkansas',
  'California',
  'Colorado',
  'Connecticut',
  'Delaware',
  'Florida',
  'Georgia',
  'Hawaii',
  'Idaho',
  'Illinois',
  'Indiana',
  'Iowa',
  'Kansas',
  'Kentucky',
  'Louisiana',
  'Maine',
  'Maryland',
  'Massachusetts',
  'Michigan',
  'Minnesota',
  'Mississippi',
  'Missouri',
  'Montana',
  'Nebraska',
  'Nevada',
  'New Hampshire',
  'New Jersey',
  'New Mexico',
  'New York',
  'North Carolina',
  'North Dakota',
  'Ohio',
  'Oklahoma',
  'Oregon',
  'Pennsylvania',
  'Rhode Island',
  'South Carolina',
  'South Dakota',
  'Tennessee',
  'Texas',
  'Utah',
  'Vermont',
  'Virginia',
  'Washington',
  'West Virginia',
  'Wisconsin',
  'Wyoming',
] as const;

export const CHAPTERS_BY_STATE: Record<string, string[]> = {
  Arizona: ['Phoenix Union High FBLA', 'Mesa Academy FBLA', 'Tucson Central High FBLA'],
  Alabama: ['Birmingham East High FBLA', 'Huntsville STEM FBLA', 'Montgomery Central FBLA'],
  Arkansas: ['Little Rock Prep FBLA', 'Fayetteville High FBLA', 'Jonesboro Tech FBLA'],
  California: [
    'Lincoln High School FBLA',
    'Sunnyvale High School FBLA',
    'West Valley High School FBLA',
  ],
  Colorado: ['Denver West High FBLA', 'Aurora College Prep FBLA', 'Boulder Valley FBLA'],
  Connecticut: ['Hartford Academy FBLA', 'New Haven Tech FBLA', 'Bridgeport Central FBLA'],
  Delaware: ['Wilmington Charter FBLA', 'Dover Central FBLA', 'Newark STEM FBLA'],
  Florida: ['Orlando Central High FBLA', 'Tampa Bay Prep FBLA', 'South Ridge Academy FBLA'],
  Georgia: ['Peachtree High School FBLA', 'North Fulton High FBLA', 'Savannah Technical Academy FBLA'],
  Indiana: ['Indianapolis Metro FBLA', 'Fort Wayne North FBLA', 'South Bend Career FBLA'],
  Illinois: ['Chicago North High FBLA', 'Springfield High FBLA', 'Riverdale Academy FBLA'],
  Maryland: ['Baltimore City College FBLA', 'Rockville Central FBLA', 'Annapolis STEM FBLA'],
  Massachusetts: ['Boston Latin FBLA', 'Worcester Tech FBLA', 'Springfield North FBLA'],
  Michigan: ['Detroit Central FBLA', 'Grand Rapids North FBLA', 'Lansing Prep FBLA'],
  'New Jersey': ['Newark Academy FBLA', 'Jersey City High FBLA', 'Princeton West FBLA'],
  'New York': ['Brooklyn Tech FBLA', 'Queens Collegiate FBLA', 'Rochester Central FBLA'],
  'North Carolina': ['Charlotte Metro FBLA', 'Raleigh Magnet FBLA', 'Greensboro Central FBLA'],
  Ohio: ['Columbus North FBLA', 'Cleveland East FBLA', 'Cincinnati STEM FBLA'],
  Pennsylvania: ['Philadelphia Academy FBLA', 'Pittsburgh Central FBLA', 'Harrisburg STEM FBLA'],
  Tennessee: ['Nashville Collegiate FBLA', 'Memphis Tech FBLA', 'Knoxville Central FBLA'],
  Texas: ['Austin Prep FBLA', 'Lone Star High School FBLA', 'Houston West High FBLA'],
  Virginia: ['Richmond High FBLA', 'Fairfax Central FBLA', 'Blue Ridge Academy FBLA'],
  Washington: ['Seattle North FBLA', 'Tacoma Central FBLA', 'Spokane Valley FBLA'],
  Wisconsin: ['Milwaukee Central FBLA', 'Madison Tech FBLA', 'Green Bay East FBLA'],
};

export const DEFAULT_PROFILE = {
  name: '',
  stateAssociation: '',
  localChapter: '',
  graduationYear: '',
  role: '',
  interests: [] as string[],
};
