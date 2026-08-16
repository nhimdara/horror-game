import { ChapterInfo, InventoryItem, NoteDocument, RadioStation, HidingSpot } from '../types';

export const GAME_CHAPTERS: ChapterInfo[] = [
  {
    id: 1,
    title: 'The Return to the Village',
    titleKhmer: 'ការត្រឡប់មកកាន់ភូមិកំណើត',
    subtitle: 'Arrive at the deserted village and investigate your family house.',
    objectives: [
      { id: 'c1_house', text: 'Enter Dara\'s family stilt house', textKhmer: 'ចូលទៅក្នុងផ្ទះឈើគ្រួសាររបស់ដារ៉ា', completed: false },
      { id: 'c1_fuse', text: 'Find the electrical fuse and restore generator power', textKhmer: 'ស្វែងរកឌុយភ្លើង និងជួសជុលម៉ាស៊ីនភ្លើង', completed: false },
      { id: 'c1_phone', text: 'Listen to Sreyneang\'s voicemail on the old phone', textKhmer: 'ស្តាប់សារជាសំឡេង ១៧ វិនាទីរបស់ស្រីនាងលើទូរស័ព្ទ', completed: false },
    ],
  },
  {
    id: 2,
    title: 'Echoes in the Rice Fields',
    titleKhmer: 'ស្រមោលនៅវាលស្រែ និងភូមិស្ងាត់',
    subtitle: 'Search the abandoned wooden village for clues about Sreyneang\'s disappearance.',
    objectives: [
      { id: 'c2_radio', text: 'Tune the vintage Khmer radio to hear the emergency broadcast', textKhmer: 'សារ៉េវិទ្យុបុរាណដើម្បីស្តាប់ការផ្សាយ', completed: false },
      { id: 'c2_notebook', text: 'Find Sreyneang\'s dropped school notebook in the pavilion', textKhmer: 'ស្វែងរកសៀវភៅកំណត់ហេតុរបស់ស្រីនាងក្នុងសាលាឆទាន', completed: false },
      { id: 'c2_gate', text: 'Locate the ancient archway path leading to the Old Pagoda', textKhmer: 'ស្វែងរកខ្លោងទ្វារបុរាណដែលនាំទៅកាន់វត្តចាស់', completed: false },
    ],
  },
  {
    id: 3,
    title: 'The Old Pagoda (វត្តចាស់)',
    titleKhmer: 'អាថ៌កំបាំងនៅវត្តចាស់',
    subtitle: 'Infiltrate the haunted temple and discover the ancient bell curse.',
    objectives: [
      { id: 'c3_key', text: 'Find the rusted iron key near the bell tower', textKhmer: 'ស្វែងរកសោដែកចាស់នៅជិតប៉មជួង', completed: false },
      { id: 'c3_bells', text: 'Ring the 3 sacred temple bells in resonance order (Low, High, Med)', textKhmer: 'ទូងជួងទាំង ៣ តាមលំដាប់លំដោយសំឡេងសក្ការៈ', completed: false },
      { id: 'c3_monk_journal', text: 'Read the Abbott\'s forbidden chronicle in the monk quarters', textKhmer: 'អានកំណត់ត្រាព្រះចៅអធិការក្នុងកុដិបុរាណ', completed: false },
    ],
  },
  {
    id: 4,
    title: 'The Forest Cemetery (ឈាបនដ្ឋាន)',
    titleKhmer: 'ទីបញ្ចុះសពក្នុងព្រៃជ្រៅ',
    subtitle: 'Brave the pitch-black forest to honor the 3 forgotten ancestral stupas.',
    objectives: [
      { id: 'c4_offerings', text: 'Collect the 3 sacred offerings (Lotus, Incense, Candle)', textKhmer: 'ប្រមូលតង្វាយទាំង ៣ (ផ្កាឈូក ធូប ទៀន)', completed: false },
      { id: 'c4_stupas', text: 'Place offerings at Neang Srey\'s ancestral grave in the cemetery', textKhmer: 'ដាក់តង្វាយនៅមុខចេតិយបុរាណរបស់នាងស្រី', completed: false },
      { id: 'c4_diary', text: 'Retrieve Sreyneang\'s hidden confession diary', textKhmer: 'យកកំណត់ហេតុសម្ងាត់ចុងក្រោយរបស់ស្រីនាង', completed: false },
    ],
  },
  {
    id: 5,
    title: 'The Underground Sanctum',
    titleKhmer: 'បន្ទប់សម្ងាត់ក្រោមកម្រាលថ្មវត្ត',
    subtitle: 'Confront Neang Srey\'s spirit beneath the altar and seal your destiny.',
    objectives: [
      { id: 'c5_enter_sanctum', text: 'Unlock the secret floor stone door beneath the golden Buddha', textKhmer: 'បើកទ្វារថ្មសម្ងាត់ក្រោមព្រះពុទ្ធបដិមា', completed: false },
      { id: 'c5_trinity_puzzle', text: 'Align the 3 sacred Angkorian seal glyphs (Sun, Lotus, Moon)', textKhmer: 'តម្រឹមនិមិត្តសញ្ញាបុរាណទាំង ៣ (ព្រះអាទិត្យ ផ្កាឈូក ព្រះចន្ទ)', completed: false },
      { id: 'c5_destiny', text: 'Make your final choice to resolve the 50-year-old curse', textKhmer: 'សម្រេចជម្រើសចុងក្រោយដើម្បីបញ្ចប់បណ្តាសា', completed: false },
    ],
  },
];

export const INITIAL_ITEMS: InventoryItem[] = [
  {
    id: 'flashlight',
    name: 'Heavy Steel Flashlight',
    nameKhmer: 'ពិលដែកធន់',
    description: 'An old waterproof flashlight. Press [F] to toggle. Beware: lights attract the wandering spirit.',
    category: 'TOOL',
    icon: 'flashlight',
    usable: true,
  },
  {
    id: 'battery_1',
    name: 'Spare Battery (2x)',
    nameKhmer: 'ថ្មពិល ២ គ្រាប់',
    description: 'Standard rechargeable batteries found in Dara\'s backpack.',
    category: 'BATTERY',
    icon: 'battery-charging',
    usable: true,
  },
];

export const STORY_DOCUMENTS: Record<string, NoteDocument> = {
  voicemail: {
    id: 'voicemail',
    title: 'Sreyneang\'s 17s Voicemail',
    titleKhmer: 'សារសំឡេង ១៧ វិនាទីពីស្រីនាង',
    dateOrSource: 'Received: Friday, 11:43 PM',
    content: '"Brother... don\'t come to the village... the pagoda isn\'t empty. She walks when the bell tolls three times. If you are hearing this... forgive me, brother... [Static & deep breathing]... don\'t go to the old pagoda after midnight..."',
    contentKhmer: '"បងប្រុស... កុំមកភូមិអី... វត្តចាស់មិនមែនទទេស្អាតទេ... នាងដើររាល់ពេលជួងទូង ៣ ដង។ បើបងបានឮសារនេះ... អភ័យទោសឱ្យប្អូនផង... [សំឡេងរលកវិទ្យុ និងដង្ហើមធ្ងន់]... កុំទៅវត្តចាស់ក្រោយពាក់កណ្តាលអធ្រាត្រឱ្យសោះ..."',
    discoveredAt: 'Dara\'s Family House - Desk Phone',
  },
  monk_diary: {
    id: 'monk_diary',
    title: 'Abbott Venerable Sot\'s 1974 Chronicle',
    titleKhmer: 'កំណត់ត្រាសង្ឃ ព្រះតេជគុណ សុត (ឆ្នាំ ១៩៧៤)',
    dateOrSource: 'Ancient parchment tied in saffron cloth',
    content: 'Neang Srey was a devout dancer whose family was unjustly condemned during the dark turmoil. Her spirit refused to leave the sacred sanctum. We carved the Three Sacred Seals (Sun of Wisdom, Lotus of Purity, Moon of Release) under the Great Buddha to calm her agony. Whoever rings the three bronze bells from lowest pitch to highest, then middle harmonic, shall awaken the hidden seal.',
    contentKhmer: 'នាងស្រី គឺជាអ្នករបាំដ៏ស្មោះត្រង់ ដែលត្រូវបានគេធ្វើបាបដោយអយុត្តិធម៌ក្នុងសម័យសង្គ្រាមដ៏ខ្មៅងងឹត។ វិញ្ញាណនាងមិនព្រមចាកចេញពីទីសក្ការៈនេះឡើយ។ ពួកយើងបានចារឹកនិមិត្តសញ្ញាសក្ការៈទាំង ៣ (ព្រះអាទិត្យ ផ្កាឈូក ព្រះចន្ទ) ក្រោមព្រះពុទ្ធធំដើម្បីរម្ងាប់ទុក្ខវេទនារបស់នាង។ អ្នកណាដែលទូងជួងសំរិទ្ធទាំងបី ពីសំឡេងទាប ទៅខ្ពស់ ហើយកណ្តាល នឹងបើកទ្វារអាថ៌កំបាំង។',
    discoveredAt: 'Old Pagoda Monk Quarters',
  },
  sister_notebook: {
    id: 'sister_notebook',
    title: 'Sreyneang\'s Missing Diary Page',
    titleKhmer: 'ទំព័រកំណត់ហេតុរហែករបស់ស្រីនាង',
    dateOrSource: 'Pencil on yellowed paper with teardrops',
    content: 'I saw her standing under the Champa tree behind the cemetery. She wasn\'t angry... she was weeping. She pointed at the pagoda floor. She kept murmuring: "Return the offerings to the three stupas, and release my soul from the darkness."',
    contentKhmer: 'ខ្ញុំបានឃើញនាងឈរនៅក្រោមដើមផ្កាចម្ប៉ាក្រោយឈាបនដ្ឋាន។ នាងមិនបានខឹងទេ... នាងកំពុងយំ។ នាងចង្អុលទៅកាន់កម្រាលវត្ត។ នាងខ្សឹបប្រាប់ខ្ញុំថា៖ "ចូរយកតង្វាយទៅដាក់នៅចេតិយទាំងបី ហើយរំដោះព្រលឹងខ្ញុំពីភាពងងឹតផង"។',
    discoveredAt: 'Village Spirit Pavilion',
  },
};

export const RADIO_STATIONS: RadioStation[] = [
  {
    frequency: 680,
    name: 'Radio Phnom Penh Archives (AM 680)',
    content: '[A vintage 1960s Cambodian ballad "Champa Battambang" plays softly through warm analog static, occasionally skipping.]',
    contentKhmer: '[សំឡេងបទចម្រៀងបុរាណ "ចម្ប៉ាបាត់ដំបង" បន្លឺឡើងតាមរលកវិទ្យុបុរាណ មានសំឡេងរលកជ្រៀតជ្រែកយ៉ាងស្រទន់]',
    type: 'NORMAL_BROADCAST',
  },
  {
    frequency: 920,
    name: 'Rural Dhamma Broadcast (AM 920)',
    content: '[Venerable monks chanting the Metta Sutta (Chant of Loving-Kindness) with rhythmic wooden fish clicks and deep brass bowls.]',
    contentKhmer: '[សំឡេងព្រះសង្ឃសូត្រធម៌មេត្តាសូត្រ ផ្សាយសេចក្តីសុខ ជាមួយសំឡេងគោះត្រឡោកឈើ និងកណ្ដឹងស្ពាន់]',
    type: 'BUDDHIST_CHANT',
  },
  {
    frequency: 1340,
    name: 'Unknown Frequency (Ghost EVP - AM 1340)',
    content: '[Static suddenly shifts to icy breathing] "Dara... ហេតុអ្វីបានជាអ្នកមកទីនេះ?... វត្តចាស់... ក្រោមកម្រាលថ្ម... Don\'t trust the shadows... they are watching you from the ceiling..."',
    contentKhmer: '[សំឡេងរលកវិទ្យុប្រែជាត្រជាក់ស្រេង] "ដារ៉ា... ហេតុអ្វីបានជាបងមកទីនេះ?... វត្តចាស់... ក្រោមកម្រាលថ្ម... កុំទុកចិត្តស្រមោលអី... ពួកវាកំពុងសម្លឹងមើលបងពីលើពិតាន..."',
    type: 'GHOST_EVP',
  },
];

export const HIDING_SPOTS_DATA: HidingSpot[] = [
  { id: 'house_wardrobe', name: 'Teak Wooden Wardrobe (Dara\'s House)', position: { x: -8, y: 1.2, z: -6 }, type: 'WARDROBE' },
  { id: 'village_stilt_bed', name: 'Underneath Bamboo Bed (Village Hut 2)', position: { x: 12, y: 0.6, z: 4 }, type: 'BED' },
  { id: 'pagoda_monk_alcove', name: 'Monk Shrine Storage Alcove (Pagoda)', position: { x: 0, y: 1.2, z: -38 }, type: 'ALCOVE' },
];
