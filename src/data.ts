import { ChildProfile, CampaignGoal, PrayerPost, Donation, GoalType, MembershipRequest } from './types';

import sundaySchoolLocal from './assets/images/sunday_school_ethiopia_1783599204339.jpg';
import kidsLearningLocal from './assets/images/ethiopia_kids_learning_1783601893721.jpg';
import kidsMealsLocal from './assets/images/ethiopia_kids_meals_1783601906446.jpg';
import kidsChoirLocal from './assets/images/ethiopia_kids_choir_1783601918451.jpg';
import schoolBuildingLocal from './assets/images/christian_school_building_1783599220278.jpg';

// Real authentic photography of African & Ethiopian Sunday school children, learning, meals, and community
const sundaySchoolHeroImg = sundaySchoolLocal;
const christianSchoolImg = schoolBuildingLocal;
const ethiopiaKidsLearning = kidsLearningLocal;
const ethiopiaKidsMeals = kidsMealsLocal;
const ethiopiaKidsChoir = kidsChoirLocal;

// Extra authentic photos for the hero billboard rotation
const ethiopiaKidsClass = 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&q=80&w=1200';
const africaKidsSchool = 'https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&q=80&w=1200';
const childrenLearningClass = 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&q=80&w=1200';
const kidsReading = 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=1200';
const schoolKidsSmiling = 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=1200';
const childrenJoy = 'https://images.unsplash.com/photo-1503220317375-aaad61436b1b?auto=format&fit=crop&q=80&w=1200';
const notebookWriting = 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?auto=format&fit=crop&q=80&w=1200';
const africanChildren = 'https://images.unsplash.com/photo-1544717297-fa95b6ee9643?auto=format&fit=crop&q=80&w=1200';

export { 
  sundaySchoolHeroImg, 
  christianSchoolImg,
  ethiopiaKidsLearning,
  ethiopiaKidsMeals,
  ethiopiaKidsChoir,
  ethiopiaKidsClass,
  africaKidsSchool,
  childrenLearningClass,
  kidsReading,
  schoolKidsSmiling,
  childrenJoy,
  notebookWriting,
  africanChildren
};

// Plus Code for Ethiopia Meshualkiya Full Gospel Believer Local Church, Addis Ababa
export const CHURCH_PLUS_CODE = '2Q35+936';
export const CHURCH_MAPS_URL = 'https://maps.app.goo.gl/Hpj46aRXYJ5knuV29';

export const CAMPAIGN_GOALS: Record<GoalType, CampaignGoal> = {
  children: {
    id: 'children',
    title: 'Category 1: Direct Support for Our Children & Low-Income Families',
    shortTitle: 'Children & Family Care',
    subtitle: 'Equal pooled support divided for school lunch, tuition fees, clothes, and family assistance.',
    description: 'Many parents in our Meshualkia community live in extreme poverty and struggle to provide daily food or education. All money donated to this core category is pooled and divided directly among our Sunday school children. It ensures every child receives a hot school lunch, paid school fees, clean clothes and uniforms, and small financial/food assistance for their family at home.',
    targetAmount: 35000,
    currentRaised: 18200,
    keyNeeds: [
      { item: 'Daily School Lunch & Nutrition', cost: 15, period: 'per child / month' },
      { item: 'School Tuition & Registration Fees', cost: 120, period: 'per child / year' },
      { item: 'School Uniforms, Shoes & Clothing Kits', cost: 50, period: 'per child / year' },
      { item: 'Family Emergency Stipend & Food Basket', cost: 40, period: 'per family / month' }
    ]
  },
  school_build: {
    id: 'school_build',
    title: 'Category 2: Kingdom Academy & Discipleship Camp Build',
    shortTitle: 'School & Camp Build',
    subtitle: 'Land purchase & construction of a high-standard Christian school and camp for our kids.',
    description: 'Today’s secular schools make doctors who lack manners and ethics. Ethiopia Meshualkiya Full Gospel Believer Local Church is buying land and constructing a premier Christian Academy and Discipleship Camp for our kids, homeless youth, believers, and non-believers. We will raise doctors with godly manners, pastors who do not steal or take God’s credit, worship singers who do not show off, and preachers who preach Christ crucified and risen—raising soldiers of Christ with Peter’s bold faith, Paul’s kind heart, and Hannah’s unwavering trust in God!',
    targetAmount: 85000,
    currentRaised: 34500,
    keyNeeds: [
      { item: 'Land Acquisition & Legal Title (Phase 1)', cost: 35000, period: 'initial target' },
      { item: 'Classroom Block & Camp Facilities (Phase 2)', cost: 30000, period: 'building phase' },
      { item: 'High-Standard Kingdom Curriculum & Leadership Tools', cost: 10000, period: 'program setup' },
      { item: 'Talent Classes, Computer Labs & Music Setup', cost: 10000, period: 'equipment' }
    ]
  },
  classroom_renovation: {
    id: 'classroom_renovation',
    title: 'Category 3: Sunday School Classroom & Teaching Material Renovation',
    shortTitle: 'Classroom Renovation',
    subtitle: 'Urgent upgrade of current church classrooms, chairs, tables, PCs, and teaching materials.',
    description: 'Building the main school campus takes time, but right now our current church Sunday school rooms are not qualified or properly equipped for teaching. We urgently need to repair broken classrooms, buy study chairs, tables, computers/PCs, Bibles, textbooks, and teaching supplies so our children can learn God’s word and academics in a dignified environment today.',
    targetAmount: 18000,
    currentRaised: 9600,
    keyNeeds: [
      { item: 'Student Study Chairs & Tables (150 sets)', cost: 4500, period: 'one-time purchase' },
      { item: 'Learning Computers & PCs (10 units)', cost: 3500, period: 'one-time purchase' },
      { item: 'Classroom Renovation & Wall/Roof Repairs (4 rooms)', cost: 7000, period: 'repair work' },
      { item: 'Bibles, Textbooks & Teacher Material Kits', cost: 3000, period: 'annual supply' }
    ]
  },
  sunday_school: {
    id: 'sunday_school',
    title: 'Category 4: Kids and Teen Ministry',
    shortTitle: 'Kids & Teens',
    subtitle: 'Supporting 100+ children in Addis Ababa with Christian education, school supplies and uniforms, and running a government-accredited academy.',
    description: 'Every Sunday more than 100 children gather at Meshualkia for Christian education. We support them with school supplies and uniforms, and we run a government-accredited academy so their education is recognised by the state.',
    targetAmount: 12000,
    currentRaised: 5400,
    keyNeeds: [
      { item: 'Christian Education & Sunday School Materials', cost: 25, period: 'per child / month' },
      { item: 'School Supplies & Workbooks', cost: 35, period: 'per child / term' },
      { item: 'School Uniforms & Shoes', cost: 50, period: 'per child / year' },
      { item: 'Academy Registration & Accreditation Fees', cost: 2000, period: 'per year' }
    ]
  }
};

export const INITIAL_CHILDREN: ChildProfile[] = [
  {
    id: 'child-1',
    name: 'Yeabsera',
    age: 6,
    grade: 'Kindergarten',
    classCategory: 'Class Group 1 (Ages 2-5)',
    dream: 'Doctor with Godly Ethics',
    favoriteVerse: 'Jeremiah 29:11 - "For I know the plans I have for you," declares the LORD.',
    hobby: 'Singing Sunday school songs and drawing',
    story: 'Yeabsera is a cheerful 6-year-old who loves painting and singing. Her father is a day laborer whose income is highly irregular, making school fees a heavy burden for the family.',
    avatarSeed: 'yeab',
    sponsoredMonthly: false,
    needs: ['School fee assistance', 'Uniform & Shoes', 'Daily nutrition'],
    gradeAm: 'መዋዕለ ህፃናት',
    dreamAm: 'እግዚአብሔርን የሚፈራ ዶክተር',
    favoriteVerseAm: 'ኤርምያስ 29፡11 — «እኔ የማስበውን ሐሳብ አውቃለሁ» ይላል እግዚአብሔር።',
    hobbyAm: 'የሰንበት ትምህርት ቤት መዝሙሮችን መዘመርና መሳል',
    storyAm: 'የአብስራ 6 ዓመት ልጅ ስትሆን መሳልና መዘመር ትወዳለች። አባቷ የቀን ሠራተኛ ነው፤ ገቢው የተረጋጋ ስላልሆነ የትምህርት ክፍያ ለቤተሰቡ ከባድ ሸክም ነው።',
    needsAm: ['የትምህርት ክፍያ ድጋፍ', 'ዩኒፎርምና ጫማ', 'አመጋገብ']
  },
  {
    id: 'child-4',
    name: 'Kidus',
    age: 4,
    grade: 'Preschool',
    classCategory: 'Class Group 1 (Ages 2-5)',
    dream: 'Pilot & Missionary',
    favoriteVerse: 'Psalm 139:14 - "I praise you because I am fearfully and wonderfully made."',
    hobby: 'Running around with friends and building clay figures',
    story: 'Kidus is 4 years old and loves stories about airplanes. He lives in a one-room home with four siblings. Support allows him to begin preschool next term.',
    avatarSeed: 'kidus',
    sponsoredMonthly: false,
    needs: ['Preschool registration', 'Warm clothes', 'Sunday nutritional meals'],
    gradeAm: 'የህፃናት ክፍል',
    dreamAm: 'አውሮፕላን አብራሪና ሚስዮናዊ',
    favoriteVerseAm: 'መዝሙር 139፡14 — «በአስደናቂና በድንቅ መንገድ የተፈጠርኩና አደንቃለሁ» ብዬ አመሰግንሃለሁ።',
    hobbyAm: 'ከጓደኞቹ ጋር መሮጥና በሸክላ መጫወቻ መስራት',
    storyAm: 'ቂዱስ 4 ዓመት ነው፤ ስለ አውሮፕላን ታሪኮችን ይወዳል። ከአራት እህትና ወንድሞች ጋር በአንድ ክፍል ቤት ይኖራል። በመደገፍ በሚቀጥለው ሴሚስተር የህፃናት ክፍል መጀመር ይችላል።',
    needsAm: ['የህፃናት ክፍል ምዝገባ', 'ሞቅ ያለ ልብስ', 'የእሁድ ምግብ']
  },
  {
    id: 'child-7',
    name: 'Bethlehem',
    age: 5,
    grade: 'Pre-K',
    classCategory: 'Class Group 1 (Ages 2-5)',
    dream: 'Worship Leader',
    favoriteVerse: 'Psalm 118:24 - "This is the day that the LORD has made; let us rejoice and be glad in it."',
    hobby: 'Clapping hands to church choir tunes',
    story: 'Bethlehem loves reciting memory verses in front of the Sunday class. Her mother works selling Injera at local markets.',
    avatarSeed: 'beth',
    sponsoredMonthly: false,
    needs: ['Pre-K registration', 'Nutritional meals', 'Shoes'],
    gradeAm: 'ቅድመ ኪንደርጋርተን',
    dreamAm: 'የአምልኮ መሪ',
    favoriteVerseAm: 'መዝሙር 118፡24 — «ይህች እግዚአብሔር የሠራት ቀን ናት፤ በውስጧ ደስ እንይ እንሐሰር»',
    hobbyAm: 'ለቤተክርስቲያን መዘምራን ዜማዎች እጅ መደስደስ',
    storyAm: 'ቤተልሔም የመታሰቢያ ጥቅሶችን በክፍል ፊት መናገር ትወዳለች። እናቷ በአካባቢው ገበያ እንጀራ በመሸጥ ትሰራለች።',
    needsAm: ['የቅድመ ኪንደርጋርተን ምዝገባ', 'ምግብ', 'ጫማ']
  },
  {
    id: 'child-2',
    name: 'Nathaniel',
    age: 9,
    grade: 'Grade 3',
    classCategory: 'Class Group 2 (Ages 6-12)',
    dream: 'Civil Engineer',
    favoriteVerse: 'Philippians 4:13 - "I can do all things through Christ who strengthens me."',
    hobby: 'Building toy cars out of cardboard and playing soccer',
    story: 'Nathaniel lives with his grandmother. He is incredibly gifted in mathematics but often missed class due to a lack of basic textbooks and uniform clothing.',
    avatarSeed: 'nathan',
    sponsoredMonthly: true,
    sponsorName: 'Sarah K. (Dallas, TX)',
    needs: ['Textbooks & stationery', 'Lunch program'],
    gradeAm: '3ኛ ክፍል',
    dreamAm: 'የሲቪል መሐንዲስ',
    favoriteVerseAm: 'ፊልጵስዩስ 4፡13 — «ሁሉን በሚያበረታኝ በክርስቶስ እችላለሁ»',
    hobbyAm: 'ካርቶን በመጠቀም መኪና መስራትና እግር ኳስ መጫወት',
    storyAm: 'ናትናኤል ከአያቱ ጋር ይኖራል። በሒሳብ እጅግ ተሰጥኦ አለው፤ ነገር ግን መሰረታዊ መጻሕፍትና ዩኒፎርም ስለሌለው ብዙ ጊዜ ክፍል ይሳታል።',
    needsAm: ['የመማሪያ መጻሕፍትና ቁሳቁሶች', 'የምሳ ፕሮግራም']
  },
  {
    id: 'child-6',
    name: 'Yared',
    age: 11,
    grade: 'Grade 5',
    classCategory: 'Class Group 2 (Ages 6-12)',
    dream: 'Software Developer for Church Apps',
    favoriteVerse: 'Proverbs 3:5 - "Trust in the LORD with all your heart and lean not on your own understanding."',
    hobby: 'Solving puzzles and playing the Sunday school drum',
    story: 'Yared is extremely bright and fascinated by electronics. He loves drumming for the children’s choir. His family struggles with basic medical expenses.',
    avatarSeed: 'yared',
    sponsoredMonthly: true,
    sponsorName: 'Michael D. (Chicago, IL)',
    needs: ['School books', 'Family health support'],
    gradeAm: '5ኛ ክፍል',
    dreamAm: 'የቤተክርስቲያን መተግበሪያዎች ሶፍትዌር ገንቢ',
    favoriteVerseAm: 'ምሳሌ 3፡5 — «በሙሉ ልብህ በእግዚአብሔር ታመን፤ በራስህ ማስተዋል አትደገፍ»',
    hobbyAm: 'እንቆቅልሽ መፈታትና የሰንበት ትምህርት ቤት ከበሮ መጫወት',
    storyAm: 'ያሬድ እጅግ ጎበዝ ሲሆን በኤሌክትሮኒክስ ይማረካል። ለህፃናት መዘምራን ከበሮ መጫወት ይወዳል። ቤተሰቡ መሰረታዊ የህክምና ወጪ ይቸገራል።',
    needsAm: ['የትምህርት መጻሕፍት', 'የቤተሰብ ጤና ድጋፍ']
  },
  {
    id: 'child-8',
    name: 'Hannah',
    age: 8,
    grade: 'Grade 2',
    classCategory: 'Class Group 2 (Ages 6-12)',
    dream: 'Christian School Teacher',
    favoriteVerse: '1 Samuel 1:27 - "For this child I prayed, and the LORD has granted me my petition."',
    hobby: 'Reading Bible storybooks to her friends',
    story: 'Hannah is named after Hannah in the Bible. Her heart is filled with joy whenever she learns a new story from the Old Testament.',
    avatarSeed: 'hannah',
    sponsoredMonthly: false,
    needs: ['School uniform', 'Tuition help', 'Nutritional lunch'],
    gradeAm: '2ኛ ክፍል',
    dreamAm: 'የክርስትና ትምህርት ቤት መምህርት',
    favoriteVerseAm: '1 ሳሙኤል 1፡27 — «ለዚህች ልጅ ጸልያለሁ፤ እግዚአብሔር የጠየቅሁትን ሰጠኝ»',
    hobbyAm: 'ለጓደኞቿ የመጽሐፍ ቅዱስ ታሪኮችን ማንበብ',
    storyAm: 'ሐና የተባለችው በመጽሐፍ ቅዱስ ሐና ስም ነው። ከብሉይ ኪዳን አዲስ ታሪክ በተማረች ቁጥር ልቧ በደስታ ይሞላል።',
    needsAm: ['የትምህርት ቤት ዩኒፎርም', 'የትምህርት ክፍያ ድጋፍ', 'ምግብ']
  },
  {
    id: 'child-3',
    name: 'Eldana',
    age: 12,
    grade: 'Grade 6',
    classCategory: 'Class Group 3 (Ages 13-18)',
    dream: 'Elementary School Teacher',
    favoriteVerse: 'Joshua 1:9 - "Be strong and courageous. Do not be afraid; do not be discouraged."',
    hobby: 'Reading books and mentoring younger children in Sunday school',
    story: 'Eldana is a natural leader in Sunday school. She wants to become a teacher to educate her neighborhood. Her mother sells vegetables at the market.',
    avatarSeed: 'eldana',
    sponsoredMonthly: false,
    needs: ['Middle school textbooks', 'School tuition support', 'Hygiene kits'],
    gradeAm: '6ኛ ክፍል',
    dreamAm: 'የአንደኛ ደረጃ ትምህርት ቤት መምህርት',
    favoriteVerseAm: 'ኢያሱ 1፡9 — «ጠንካራ ሁን፤ አትፍራ፤ አትደንግጥ»',
    hobbyAm: 'መጻሕፍት ማንበብና በሰንበት ትምህርት ቤት ትናንሾቹን ማስተማር',
    storyAm: 'ኤልዳና በሰንበት ትምህርት ቤት ተፈጥሯዊ መሪ ናት። ሰፈሯን ለማስተማር መምህርት መሆን ትፈልጋለች። እናቷ በገበያ አትክልት ትሸጣለች።',
    needsAm: ['የሁለተኛ ደረጃ መጻሕፍት', 'የትምህርት ክፍያ ድጋፍ', 'የንጽህና እቃዎች']
  },
  {
    id: 'child-5',
    name: 'Selam',
    age: 14,
    grade: 'Grade 8',
    classCategory: 'Class Group 3 (Ages 13-18)',
    dream: 'Nurse & Healthcare Missionary',
    favoriteVerse: 'Isaiah 40:31 - "Those who hope in the LORD will renew their strength."',
    hobby: 'Helping care for the sick and playing basketball',
    story: 'Selam assists her single mother in caring for three younger siblings. Despite the difficult home environment, she is always first to arrive at Sunday school.',
    avatarSeed: 'selam',
    sponsoredMonthly: false,
    needs: ['High school scholarship', 'Bicycle for transit', 'School backpack & kits'],
    gradeAm: '8ኛ ክፍል',
    dreamAm: 'ነርስና የጤና ሚስዮናዊት',
    favoriteVerseAm: 'ኢሳይያስ 40፡31 — «እግዚአብሔርን የሚጠባበቁ ኃይላቸውን ያድሳሉ»',
    hobbyAm: 'ለታመሙ መርዳትና የቅርጫት ኳስ መጫወት',
    storyAm: 'ሰላም እናቷን ሶስት ታናናሾችን በመንከባከብ ትረዳለች። የቤት ሁኔታው አስቸጋሪ ቢሆንም ሁልጊዜ በሰንበት ትምህርት ቤት መጀመሪያ ትደርሳለች።',
    needsAm: ['የሁለተኛ ደረጃ ስኮላርሺፕ', 'የመጓጓዣ ብስክሌት', 'የትምህርት ቦርሳና ቁሳቁሶች']
  },
  {
    id: 'child-9',
    name: 'Samuel',
    age: 15,
    grade: 'Grade 9',
    classCategory: 'Class Group 3 (Ages 13-18)',
    dream: 'Uncompromised Pastor & Preacher',
    favoriteVerse: '1 Timothy 4:12 - "Don’t let anyone look down on you because you are young, but set an example."',
    hobby: 'Playing guitar and leading youth prayer circles',
    story: 'Samuel serves as youth choir guitar accompanist. He dreams of studying theology at Kingdom Academy and serving full-time in ministry.',
    avatarSeed: 'samuel',
    sponsoredMonthly: false,
    needs: ['Theology textbooks', 'High school tuition', 'Guitar strings'],
    gradeAm: '9ኛ ክፍል',
    dreamAm: 'ያልተበላሸ ፓስተርና ሰባኪ',
    favoriteVerseAm: '1 ጢሞቴዎስ 4፡12 — «ወጣት ስለሆንህ ማንም አይናቅህ፤ አርአያ ሁን»',
    hobbyAm: 'ጊታር መጫወትና የወጣቶች የጸሎት ክበብ መምራት',
    storyAm: 'ሳሙኤል የወጣቶች መዘምራን ጊታር አጃቢ ነው። በኪንግደም አካዳሚ ሥነ-መለኮት ተምሮ በሙሉ ጊዜ አገልግሎት መስራት ያልማል።',
    needsAm: ['የሥነ-መለኮት መጻሕፍት', 'የሁለተኛ ደረጃ ትምህርት ክፍያ', 'የጊታር ገመዶች']
  }
];

export const INITIAL_PRAYERS: PrayerPost[] = [
  {
    id: 'prayer-1',
    author: 'Yeabsira Mekbib',
    location: 'Ethiopia Meshualkiya Full Gospel Believer Local Church',
    message: 'We are so grateful for everyone standing with our Ethiopia Meshualkiya Sunday School. These 70-100 kids are the future of Ethiopia Meshualkiya Full Gospel Believer Local Church. May God bless every donor and prayer warrior!',
    messageAm: 'ከኢትዮጵያ መሿለኪያ ሰንበት ትምህርት ቤታችን ጋር ለሚቆሙ ሁሉ እናመሰግናለን። እነዚህ 70-100 ህፃናት የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን የወደፊት ናቸው። እግዚአብሔር ሁሉንም ለጋሾችና የጸሎት ተዋጊዎችን ይባርክ!',
    timestamp: '2026-07-08T10:00:00Z',
    likes: 45,
    sticker: 'cross'
  },
  {
    id: 'prayer-2',
    author: 'The Peterson Family',
    location: 'Minneapolis, MN',
    message: 'Praying for Eldana and Kidus specifically today! We are so excited to see these kids get the Christian education they deserve. God is faithful!',
    messageAm: 'ዛሬ በተለይ ለኤልዳናና ለቂዱስ እየጸለይን ነው! እነዚህ ህፃናት የሚገባቸውን የክርስትና ትምህርት ሲያገኙ ለማየት በጣም ተደስተናል! እግዚአብሔር ታማኝ ነው!',
    timestamp: '2026-07-08T14:30:00Z',
    likes: 24,
    sticker: 'pray'
  },
  {
    id: 'prayer-3',
    author: 'Sister Tsehai',
    location: 'Ethiopia Meshualkiya Sunday School Teacher',
    message: 'Watching the kids sing every Sunday is my absolute joy. Helping maintain our classrooms and building a safe school means the world to us teachers at Meshualkia!',
    messageAm: 'በየእሁዱ ህፃናቱ ሲዘምሩ ማየት የእኔ ደስታ ነው። ክፍሎቻችንን እንዲጠበቁና ደህና ትምህርት ቤት እንዲገነባ ማገዝ ለእኛ መምህራን እጅግ ትልቅ ትርጉም አለው!',
    locationAm: 'የሰንበት ትምህርት ቤት መምህርት',
    timestamp: '2026-07-09T01:15:00Z',
    likes: 31,
    sticker: 'heart'
  },
  {
    id: 'prayer-4',
    author: 'David & Lydia',
    location: 'London, UK',
    message: 'We sent our seed for the Christian school building fund. Let’s protect our kids and build a strong foundation of values at Ethiopia Meshualkiya Full Gospel Believer Local Church! Praying for the phase 1 rent targeting.',
    messageAm: 'ለክርስቲያን ትምህርት ቤት ግንባታ ፈንድ ዘራችንን ልከናል። ህፃናቶቻችንን እንጠብቅ፤ በኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን ጠንካራ የእሴት መሰረት እንገንባ! ለደረጃ 1 የመሬት ግዢ እየጸለይን ነው።',
    timestamp: '2026-07-09T03:45:00Z',
    likes: 19,
    sticker: 'star'
  }
];

export const INITIAL_DONATIONS: Donation[] = [
  {
    id: 'don-1',
    name: 'James L.',
    amount: 500,
    goal: 'school_build',
    message: 'For buying land and building the Kingdom School & Discipleship Camp at Meshualkia! Raising doctors with manners and true soldiers of Christ.',
    timestamp: '2026-07-08T16:45:00Z',
    isAnonymous: false
  },
  {
    id: 'don-2',
    name: 'Anonymous',
    amount: 150,
    goal: 'children',
    message: 'For the children pooled care fund: school lunch, tuition fees, clothing & family support!',
    timestamp: '2026-07-08T20:10:00Z',
    isAnonymous: true
  },
  {
    id: 'don-3',
    name: 'Abenezer M.',
    amount: 200,
    goal: 'classroom_renovation',
    message: 'For upgrading Sunday school chairs, study tables, and PCs right now at Ethiopia Meshualkiya Full Gospel Believer Local Church!',
    timestamp: '2026-07-09T02:30:00Z',
    isAnonymous: false
  }
];

// Demo "Become a Member" (Kingdom Partnership) records so the Members tab
// and member login have sample data. New signups are stored to localStorage.
export const INITIAL_MEMBERSHIP_REQUESTS: MembershipRequest[] = [
  {
    id: 'req-demo-1',
    memberType: 'person',
    name: 'Dawit Haile',
    phone: '0911223344',
    email: 'demo@meshualkia.church',
    amount: 1500,
    currency: 'ETB',
    frequency: 'monthly',
    givingLocation: 'ethiopia',
    bank: 'awash',
    timestamp: '2026-08-24T09:15:00Z',
    status: 'contacted'
  },
  {
    id: 'req-demo-2',
    memberType: 'person',
    name: 'Sara Mekonnen',
    phone: '0912334455',
    email: 'sara.mekonnen@example.com',
    amount: 120,
    currency: 'USD',
    frequency: 'yearly',
    givingLocation: 'foreign',
    bank: 'berhan',
    timestamp: '2026-08-28T14:40:00Z',
    status: 'new'
  },
  {
    id: 'req-demo-3',
    memberType: 'organization',
    name: 'Bethlehem Trading PLC',
    phone: '0900112233',
    email: 'accounts@bethlehem-trading.example',
    amount: 50000,
    currency: 'ETB',
    frequency: 'three_months',
    givingLocation: 'ethiopia',
    bank: 'awash',
    timestamp: '2026-08-30T11:05:00Z',
    status: 'new'
  }
];
