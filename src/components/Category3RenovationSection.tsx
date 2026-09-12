import React from 'react';
import { motion } from 'motion/react';
import { useLanguage } from '../LanguageContext';
import { Hammer, Armchair, Monitor, BookOpen, Wrench, CheckCircle, Sparkles, Coins, ShieldCheck } from 'lucide-react';

interface Category3RenovationSectionProps {
  onInitiateDirectDonation: (amount: number, goal: 'classroom_renovation', reason: string) => void;
}

export default function Category3RenovationSection({
  onInitiateDirectDonation,
}: Category3RenovationSectionProps) {
  const { t, language } = useLanguage();
  return (
    <section className="py-20 bg-[#FAF9F6] border-b border-slate-200/80" id="classroom-renovation">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        
        {/* Header */}
        <div className="text-left max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-bold uppercase tracking-wider">
            <Hammer className="w-3.5 h-3.5 text-amber-600" />
            {language === 'am' ? 'ምድብ 3፡ የሰንበት ትምህርት ቤት ክፍሎችና የመማሪያ ቁሳቁሶች እድሳት' : 'Category 3: Sunday School Classroom & Teaching Material Renovation'}
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            {language === 'am' ? 'የአሁኑ የሰንበት ትምህርት ቤት ክፍሎቻችን አጣዳፊ እድሳት' : 'Urgent Upgrade for Our Current Sunday School Classrooms'}
          </h2>
          <p className="text-slate-600 text-sm sm:text-base font-normal leading-relaxed">
            {language === 'am'
              ? 'ዋናው ትምህርት ቤት እስኪገነባ ድረስ የአሁኑ የሰንበት ትምህርት ቤት ክፍሎቻችን የተጓደሉ ቁሳቁሶች አሏቸው። ህፃናቶቻችን በጥሩ ሁኔታ እንዲማሩ ወንበሮችን፣ ጠረጴዛዎችን፣ ኮምፒዩተሮችንና የመማሪያ መጻሕፍትን በአጣዳፊነት ማሟላት አለብን።'
              : 'Building the main school campus will take time, but right now our current church classrooms are unqualified and unequipped for teaching our children. We urgently need funds to replace broken rooms, purchase study chairs, tables, computers/PCs, Bibles, textbooks, and teaching supplies so our kids can learn in a dignified environment today.'}
          </p>
        </div>

        {/* Urgent Needs Grid Tracker */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
          
          {/* Need 1: Chairs & Tables */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 space-y-4 shadow-2xs hover:border-amber-300 transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 bg-amber-100 text-amber-700 rounded-2xl flex items-center justify-center font-bold text-xl">
                <Armchair className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-slate-900">{language === 'am' ? '1. የተማሪ ወንበሮችና የጥናት ጠረጴዛዎች' : '1. Student Chairs & Study Tables'}</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                {language === 'am' ? 'የተሰበሩ ወንበሮችን በ150 ዘመናዊ የወንበርና የጠረጴዛ ስብስቦች በመተካት ህፃናት መሬት ላይ ወይም በተሰበረ እንጨት ላይ እንዳይቀመጡ ማድረግ።' : "Replacing broken benches with 150 ergonomic student chair and table sets so children don't sit on the floor or broken wood."}
              </p>
            </div>
            <button
              onClick={() => onInitiateDirectDonation(50, 'classroom_renovation', 'Donate $50 to Category 3: Classroom Renovation')}
              className="w-full py-2.5 min-h-11 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5"
            >
              <Coins className="w-3.5 h-3.5" />
              <span>{language === 'am' ? '$50 ለምድብ 3 ይለግሱ' : 'Donate $50 to Category 3'}</span>
            </button>
          </div>

          {/* Need 2: Computers & PCs */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 space-y-4 shadow-2xs hover:border-indigo-300 transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 bg-indigo-100 text-indigo-700 rounded-2xl flex items-center justify-center font-bold text-xl">
                <Monitor className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-slate-900">{language === 'am' ? '2. የመማሪያ ኮምፒውተሮች' : '2. Learning Computers & PCs'}</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                {language === 'am' ? 'ለኮምፒውተር ትምህርት፣ ለዲጂታል መጽሐፍ ቅዱስና ለበይነተገናኝ ትምህርት አቀራረብ 10 ዴስክቶፕ ኮምፒውተሮች መግዛት።' : 'Purchasing 10 desktop PCs for computer literacy classes, digital Bibles, and interactive teaching presentations.'}
              </p>
            </div>
            <button
              onClick={() => onInitiateDirectDonation(100, 'classroom_renovation', 'Donate $100 to Category 3: Classroom Renovation')}
              className="w-full py-2.5 min-h-11 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5"
            >
              <Coins className="w-3.5 h-3.5" />
              <span>{language === 'am' ? '$100 ለምድብ 3 ይለግሱ' : 'Donate $100 to Category 3'}</span>
            </button>
          </div>

          {/* Need 3: Textbooks & Bibles */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 space-y-4 shadow-2xs hover:border-blue-300 transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 bg-blue-100 text-blue-700 rounded-2xl flex items-center justify-center font-bold text-xl">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-slate-900">{language === 'am' ? '3. የመማሪያ መጻሕፍት፣ መጽሐፍ ቅዱስና ቁሳቁሶች' : '3. Textbooks, Bibles & Supplies'}</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                {language === 'am' ? 'የህፃናት መጽሐፍ ቅዱስ፣ የስራ ደብተሮች፣ ሰሌዳዎች፣ ማስታወሻ ደብተሮች፣ እስክሪብቶችና የመምህራን ሥርዓተ ትምህርት መመሪያዎች።' : 'Children Bibles, study workbooks, blackboards, notebooks, pens, and teacher curriculum guides.'}
              </p>
            </div>
            <button
              onClick={() => onInitiateDirectDonation(250, 'classroom_renovation', 'Donate $250 to Category 3: Classroom Renovation')}
              className="w-full py-2.5 min-h-11 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5"
            >
              <Coins className="w-3.5 h-3.5" />
              <span>{language === 'am' ? '$250 ለምድብ 3 ይለግሱ' : 'Donate $250 to Category 3'}</span>
            </button>
          </div>

          {/* Need 4: Room Repairs & Roof Fix */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 space-y-4 shadow-2xs hover:border-emerald-300 transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center font-bold text-xl">
                <Wrench className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-slate-900">{language === 'am' ? '4. የክፍል ጥገናና ጣሪያ' : '4. Classroom Repairs & Roofs'}</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                {language === 'am' ? 'የሚያፈሱ የቆርቆሮ ጣሪያዎችን መተካት፣ የተሰበሩ ግድግዳዎችን ማስተካከል፣ ቀለም መቀባትና በ4 የቤተክርስቲያን ክፍሎች ውስጥ ደማቅ የኤልኢዲ መብራቶችን መትከል።' : 'Replacing leaking sheet-metal roofs, repairing broken walls, painting, and installing bright LED lights across 4 church rooms.'}
              </p>
            </div>
            <button
              onClick={() => onInitiateDirectDonation(500, 'classroom_renovation', 'Donate $500 to Category 3: Classroom Renovation')}
              className="w-full py-2.5 min-h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5"
            >
              <Coins className="w-3.5 h-3.5" />
              <span>{language === 'am' ? '$500 ለምድብ 3 ይለግሱ' : 'Donate $500 to Category 3'}</span>
            </button>
          </div>

        </div>

        {/* Immediate Action Callout */}
        <div className="mt-12 bg-white rounded-[32px] p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6 text-left">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-amber-600 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              {language === 'am' ? 'ወዲያውኑ ተፅዕኖ የሚፈጥር ምድብ' : 'Immediate Impact Category'}
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900">
              {language === 'am' ? 'ለነገ ስንገነባ ዛሬ የአሁኑን ክፍሎቻችንን እናስተካክል' : 'Fix Our Current Classrooms Today While We Build For Tomorrow'}
            </h3>
            <p className="text-xs text-slate-500 font-medium max-w-2xl leading-relaxed">
              {language === 'am' ? 'በምድብ 3 የሚሰጥ አስተዋጽኦ 70–100 ህፃናታችን በሚመች ወንበር ላይ ተቀምጠው ኮምፒውተር እየተጠቀሙ መጽሐፍ ቅዱስን በደረቅና በታደሰ ክፍል ውስጥ በዚሁ እሁድ እንዲያነቡ ያደርጋል።' : 'Your contribution in Category 3 provides immediate relief so our 70–100 kids can sit on comfortable chairs, use computers, and read Bibles in dry, renovated classrooms this very Sunday.'}
            </p>
          </div>

          <button
            onClick={() => onInitiateDirectDonation(150, 'classroom_renovation', 'Category 3 Classroom Renovation seed donation')}
            className="px-6 py-3.5 bg-amber-500 hover:bg-amber-600 text-white font-black text-xs uppercase tracking-wider rounded-2xl transition-all shadow-lg shadow-amber-200 text-center whitespace-nowrap"
          >
            {language === 'am' ? '$150 ለምድብ 3 ይለግሱ' : 'Donate $150 to Category 3'}
          </button>
        </div>

      </div>
    </section>
  );
}
