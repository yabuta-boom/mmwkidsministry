import React from 'react';
import { motion } from 'motion/react';
import { useLanguage } from '../LanguageContext';
import { 
  Heart, Utensils, ShieldCheck, Users, Coins, Shirt, GraduationCap, Sparkles
} from 'lucide-react';
import { ethiopiaKidsMeals, ethiopiaKidsLearning, ethiopiaKidsChoir } from '../data';

interface Category1ChildrenSectionProps {
  onInitiateDirectDonation: (amount: number, goal: 'children', reason: string) => void;
}

export default function Category1ChildrenSection({
  onInitiateDirectDonation,
}: Category1ChildrenSectionProps) {
  const { t, language } = useLanguage();
  return (
    <section className="py-20 bg-white border-b border-slate-100" id="children-support">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        
        {/* Section Title Header */}
        <div className="text-left max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-pink-50 border border-pink-100 text-pink-600 text-[11px] font-bold uppercase tracking-wider">
            <Heart className="w-3.5 h-3.5 fill-pink-500 text-pink-500" />
            {language === 'am' ? 'ምድብ 1፡ የህፃናትና አነስተኛ ገቢ ያላቸው ቤተሰቦች ድጋፍ' : 'Category 1: Support Our Children & Low-Income Families'}
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            {language === 'am' ? 'ህፃናቶቻችንን ለመመገብ፣ ለማስተማርና ለማልበስ የሚሰበሰብ በረከት' : 'Gathering Seed to Feed, Educate & Clothe Our Kids'}
          </h2>
          <p className="text-slate-600 text-sm sm:text-base font-normal leading-relaxed">
            {language === 'am' 
              ? 'በመሿለኪያ ማህበረሰባችን ውስጥ የሚገኙ ብዙ ወላጆች በአነስተኛ የኢኮኖሚ ደረጃ ላይ የሚገኙና ዕለታዊ ችግር ያለባቸው ናቸው። በምድብ 1 ሲለግሱ፣ ገንዘቡ ወደ ማዕከላዊ የሰንበት ትምህርት ቤት ፈንድ ገብቶ ለሁሉም 70-100 ህፃናት 100% እኩል ይከፋፈላል፤ ለትምህርት ቤት ምሳ፣ ለትምህርት ቤት ክፍያ፣ አልባሳትና ለቤተሰብ ድጋፍ ይውላል።'
              : 'In our Meshualkia community, many parents live in low economic conditions and face severe daily hardship. When you donate to Category 1, your money enters our central Sunday School pool and is divided 100% equally among all 70–100 children for school lunch, tuition fees, clothing, and family support. There is no choosing individual children—every child is loved and cared for equally.'}
          </p>
        </div>

        {/* 4 Pillars of Usage Infographic Cards */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Card 1: School Lunch */}
          <div className="bg-[#FAF8F5] p-6 rounded-3xl border border-amber-100/80 space-y-3 text-left flex flex-col justify-between hover:border-amber-300 transition-all shadow-2xs">
            <div className="space-y-3">
              <div className="w-12 h-12 bg-amber-500 text-white rounded-2xl flex items-center justify-center font-bold text-xl shadow-md shadow-amber-200">
                <Utensils className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-slate-900">{language === 'am' ? '1. የትምህርት ቤት ምሳና ምግብ' : '1. School Lunch & Meals'}</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                {language === 'am' ? 'ማንም ህፃን በረሃብ እንዳይማር የዕለት ተዕለት ገንቢና ከፍተኛ ፕሮቲን ያለው ምግብና ንጹህ ውሃ ይሰጣል።' : 'Ensuring no child studies on an empty stomach. Provides daily nutritious, high-protein hot lunches and clean water.'}
              </p>
            </div>
            <div className="pt-3 border-t border-amber-200/50 text-[11px] font-bold text-amber-800">
              {language === 'am' ? '✓ ለሁሉም ህፃናት የዕለት ምግብ በእኩልነት ይከፋፈላል' : "✓ Divided equally for all children's daily meals"}
            </div>
          </div>

          {/* Card 2: School Fees & Tuition */}
          <div className="bg-[#F5F8FF] p-6 rounded-3xl border border-blue-100/80 space-y-3 text-left flex flex-col justify-between hover:border-blue-300 transition-all shadow-2xs">
            <div className="space-y-3">
              <div className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center font-bold text-xl shadow-md shadow-blue-200">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-slate-900">{language === 'am' ? '2. የትምህርት ክፍያና ምዝገባ' : '2. School Fees & Tuition'}</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                {language === 'am' ? 'ከዝቅተኛ ገቢ ቤተሰቦች የተውጣጡ ህፃናት ከትምህርት እንዳይባረሩ ዓመታዊ የምዝገባና የትምህርት ክፍያ በቀጥታ ይከፈላል።' : 'Paying annual registration fees and school tuition directly so children from low-income homes are never expelled.'}
              </p>
            </div>
            <div className="pt-3 border-t border-blue-200/50 text-[11px] font-bold text-blue-800">
              {language === 'am' ? '✓ ሙሉ ዓመታዊ የትምህርት ክፍያ ይሸፈናል' : '✓ Covers full annual school tuition for kids'}
            </div>
          </div>

          {/* Card 3: Clothes & Uniforms */}
          <div className="bg-[#FFF5F8] p-6 rounded-3xl border border-pink-100/80 space-y-3 text-left flex flex-col justify-between hover:border-pink-300 transition-all shadow-2xs">
            <div className="space-y-3">
              <div className="w-12 h-12 bg-pink-500 text-white rounded-2xl flex items-center justify-center font-bold text-xl shadow-md shadow-pink-200">
                <Shirt className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-slate-900">{language === 'am' ? '3. አልባሳትና ዩኒፎርም' : '3. Clothes & Uniforms'}</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                {language === 'am' ? 'ለህፃናቱ የተስፉ ዩኒፎርም፣ ጠንካራ ጫማ፣ ሞቅ ያለ ሹራብና የንጽህና መርጃዎች በመስጠት በራስ መተማመንና ክብር ይሰጣቸዋል።' : 'Tailored school uniforms, sturdy walking shoes, warm sweaters, and hygiene kits to give kids confidence and dignity.'}
              </p>
            </div>
            <div className="pt-3 border-t border-pink-200/50 text-[11px] font-bold text-pink-800">
              {language === 'am' ? '✓ ለሁሉም ህፃናት የተስፉ ዩኒፎርምና ጫማ' : '✓ Tailored uniforms & shoes for all children'}
            </div>
          </div>

          {/* Card 4: Family Support Stipend */}
          <div className="bg-[#F6FFF8] p-6 rounded-3xl border border-emerald-100/80 space-y-3 text-left flex flex-col justify-between hover:border-emerald-300 transition-all shadow-2xs">
            <div className="space-y-3">
              <div className="w-12 h-12 bg-emerald-600 text-white rounded-2xl flex items-center justify-center font-bold text-xl shadow-md shadow-emerald-200">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-slate-900">{language === 'am' ? '4. የቤተሰብ ድጋፍ' : '4. Family Support Stipend'}</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                {language === 'am' ? 'ቤተሰቡ የተረጋጋ እንዲሆን ለዝቅተኛ ገቢ ወላጆች አጣዳፊ የገንዘብና የምግብ ድጋፍ ይደረጋል።' : 'Providing small emergency financial and food basket support to low-income parents so the home remains stable.'}
              </p>
            </div>
            <div className="pt-3 border-t border-emerald-200/50 text-[11px] font-bold text-emerald-800">
              {language === 'am' ? '✓ ለችግር ውስጥ ላሉ ቤተሰቦች ድንገተኛ ድጋፍ' : '✓ Emergency assistance for struggling families'}
            </div>
          </div>

        </div>

        {/* Visual Community Gallery Banner */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-3xl overflow-hidden border border-slate-100 shadow-2xs aspect-4/3">
            <img src={ethiopiaKidsMeals} alt="Children Meals" loading="lazy" decoding="async" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>
          <div className="rounded-3xl overflow-hidden border border-slate-100 shadow-2xs aspect-4/3">
            <img src={ethiopiaKidsLearning} alt="Children Learning" loading="lazy" decoding="async" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>
          <div className="rounded-3xl overflow-hidden border border-slate-100 shadow-2xs aspect-4/3">
            <img src={ethiopiaKidsChoir} alt="Children Choir" loading="lazy" decoding="async" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>
        </div>

        {/* Category 1 Direct Donation Call-To-Action */}
        <div className="mt-12 bg-slate-900 text-white rounded-[32px] p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 text-left">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-pink-400 font-bold text-xs uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              {language === 'am' ? '100% የእኩል ክፍፍል ፖሊሲ' : '100% Equal Distribution Policy'}
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-white">
              {language === 'am' ? 'ለምድብ 1 ይለግሱ፡ 70–100 ህፃናትንና ቤተሰቦችን ይደግፉ' : 'Donate to Category 1: Support Our 70–100 Kids & Families'}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed font-normal">
              {language === 'am' ? 'የተለዩ ዕቃዎችን ወይም ህፃናትን መምረጥ አያስፈልግም። በቀላሉ ለምድብ 1 ይለግሱ፤ የቤተክርስቲያናችን ቡድን እያንዳንዱ ብር ተሰብስቦ ለሁሉም ህፃናት ምግብ፣ ትምህርት ክፍያ፣ አልባሳትና የቤተሰብ እንክብካቤ በእኩልነት እንዲከፋፈል ያደርጋል።' : "You don't need to select individual items or individual kids. Simply give to Category 1, and our church team ensures every dollar is pooled and divided equally across all children's meals, tuition, clothes, and family care."}
            </p>
          </div>
          
          <div className="flex flex-wrap gap-3 w-full md:w-auto">
            <button
              onClick={() => onInitiateDirectDonation(50, 'children', 'Donate $50 to Category 1: Support Our Children & Families')}
              className="px-5 py-3.5 bg-pink-600 hover:bg-pink-700 text-white font-black text-xs uppercase tracking-wider rounded-2xl transition-all shadow-lg shadow-pink-900/40 text-center whitespace-nowrap"
            >
              {language === 'am' ? '$50 ይለግሱ' : 'Donate $50'}
            </button>
            <button
              onClick={() => onInitiateDirectDonation(100, 'children', 'Donate $100 to Category 1: Support Our Children & Families')}
              className="px-5 py-3.5 bg-white text-slate-900 hover:bg-slate-100 font-black text-xs uppercase tracking-wider rounded-2xl transition-all shadow-lg text-center whitespace-nowrap"
            >
              {language === 'am' ? '$100 ይለግሱ' : 'Donate $100'}
            </button>
          </div>
        </div>

      </div>
    </section>
  );
}

