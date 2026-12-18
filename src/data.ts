import { CampaignGoal, GoalType } from './types';

const sundaySchoolLocal = '/images/sunday_school_ethiopia_1783599204339.webp';
const kidsLearningLocal = '/images/ethiopia_kids_learning_1783601893721.webp';
const kidsMealsLocal = '/images/ethiopia_kids_meals_1783601906446.webp';
const kidsChoirLocal = '/images/ethiopia_kids_choir_1783601918451.webp';
const schoolBuildingLocal = '/images/christian_school_building_1783599220278.webp';

// Real authentic photography of African & Ethiopian Sunday school children, learning, meals, and community
const sundaySchoolHeroImg = sundaySchoolLocal;
const christianSchoolImg = schoolBuildingLocal;
const ethiopiaKidsLearning = kidsLearningLocal;
const ethiopiaKidsMeals = kidsMealsLocal;
const ethiopiaKidsChoir = kidsChoirLocal;

export { 
  sundaySchoolHeroImg, 
  christianSchoolImg,
  ethiopiaKidsLearning,
  ethiopiaKidsMeals,
  ethiopiaKidsChoir,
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
