import React from 'react';
import { motion } from 'motion/react';
import { useLanguage } from '../LanguageContext';
import { School, Landmark, Sparkles, ShieldCheck, Award, Heart, Check, Flame, Cross, Coins } from 'lucide-react';
import { christianSchoolImg } from '../data';

interface Category2SchoolBuildSectionProps {
  onInitiateDirectDonation: (amount: number, goal: 'school_build', reason: string) => void;
}

export default function Category2SchoolBuildSection({
  onInitiateDirectDonation,
}: Category2SchoolBuildSectionProps) {
  const { t, language } = useLanguage();
  // Phase target calculations
  const phase1Target = 35000; // Land
  const phase2Target = 30000; // Building
  const phase1Raised = 22400;
  const phase2Raised = 12100;

  const p1Percent = Math.round((phase1Raised / phase1Target) * 100);
  const p2Percent = Math.round((phase2Raised / phase2Target) * 100);

  return (
    <section className="py-20 bg-slate-900 text-white relative overflow-hidden" id="school-build">
      {/* Sleek background glows */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 relative z-10">
        
        {/* Header */}
        <div className="text-left max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-400/20 text-indigo-300 text-[11px] font-bold uppercase tracking-wider">
            <School className="w-3.5 h-3.5 text-indigo-400" />
            {language === 'am' ? 'ምድብ 2፡ የኪንግደም አካዳሚና የደቀመዝሙርነት ካምፕ ግንባታ' : 'Category 2: Kingdom Academy & Discipleship Camp Build'}
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            {language === 'am' ? 'ቦታ መግዛትና ከፍተኛ ደረጃ ያለው ትምህርት ቤትና ካምፕ መገንባት' : 'Buying Land & Building a High-Standard School & Camp'}
          </h2>
          <p className="text-slate-300 text-sm sm:text-base font-normal leading-relaxed">
            {language === 'am'
              ? 'በመሿለኪያ አካባቢ ቋሚ ቦታ በመግዛት ለህፃናቶቻችን፣ ለጎዳና ተዳዳሪዎች፣ ለአማኞችና ለአማኞች ላልሆኑ ህፃናት የሚሆን ዘመናዊ የክርስትና አካዳሚና የደቀመዝሙርነት ካምፕ እንገነባለን።'
              : 'We are purchasing permanent land in Meshualkia to construct a state-of-the-art Christian Academy and Discipleship Camp for our children, homeless youth, believers, and non-believers. Starting with our kids, this school will combine high academic excellence with deep spiritual character.'}
          </p>
        </div>

        {/* Vision Manifesto Grid: Raising True Soldiers of Christ */}
        <div className="mt-14 space-y-6 text-left">
          <div className="flex items-center gap-2 text-amber-400 font-extrabold text-xs uppercase tracking-widest">
            <Sparkles className="w-4 h-4" />
            {language === 'am' ? 'ከፍ ያለው ዓላማችንና የመንግሥቱ ሥርዓተ ትምህርት ራዕይ' : 'Our Higher Purpose & Kingdom Curriculum Vision'}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Card 1: Doctors with Manners */}
            <div className="bg-slate-800/80 p-6 rounded-3xl border border-slate-700/80 space-y-3 relative overflow-hidden">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-black text-lg">
                🩺
              </div>
              <h3 className="text-lg font-black text-white">{language === 'am' ? 'ጨዋና ቸር ዶክተሮች' : 'Doctors with Manners & Kindness'}</h3>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                {language === 'am' ? 'የዛሬው የትምህርት ሥርዓት ሥነ ምግባርና ጨዋነት የሌላቸውን ዶክተሮች ያፈራል። አካዳሚያችን እውነተኛ ጨዋነትና ቸርነት ያላቸውንና እግዚአብሔርን በሙሉ ልባቸው የሚያገለግሉ ዶክተሮችን ያሳድጋል!' : "Today’s school systems produce doctors who lack ethics or manners. Our academy will raise doctors who have genuine manners, kindness, and serve God with their whole heart!"}
              </p>
            </div>

            {/* Card 2: Pastors Who Don't Take Credit */}
            <div className="bg-slate-800/80 p-6 rounded-3xl border border-slate-700/80 space-y-3 relative overflow-hidden">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-black text-lg">
                ⛪
              </div>
              <h3 className="text-lg font-black text-white">{language === 'am' ? 'ያልተበላሹ ፓስተሮች' : 'Uncompromised Pastors'}</h3>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                {language === 'am' ? 'ከእግዚአብሔር ክብርን የማይወስዱ፣ ሌቦች ያልሆኑ፣ ቤተክርስቲያንን በፍጹም ታማኝነት የሚመሩ ትሑትና ታማኝ ፓስተሮችን እናሳድጋለን።' : 'We will raise humble, faithful pastors who are never thieves and NEVER take credit or glory away from God, leading the church with absolute integrity.'}
              </p>
            </div>

            {/* Card 3: Pure Worship Singers */}
            <div className="bg-slate-800/80 p-6 rounded-3xl border border-slate-700/80 space-y-3 relative overflow-hidden">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-black text-lg">
                🎵
              </div>
              <h3 className="text-lg font-black text-white">{language === 'am' ? 'ንጹህ የአምልኮ መዘምራን' : 'Pure Worship Singers'}</h3>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                {language === 'am' ? 'ራሳቸውን የማያሳዩና የራሳቸውን ውዳሴ የማይፈልጉ፣ እግዚአብሔርን ብቻ ለማክበር የሚዘምሩ፣ ሕዝብን ወደ እውነተኛ ሰማያዊ አምልኮ የሚመሩ መዘምራንን ማሳደግ!' : 'Raising singers who never show off or seek self-praise, but sing solely to glorify God, leading crowds into true heavenly worship!'}
              </p>
            </div>

            {/* Card 4: Money-Free Preachers of the Risen Christ */}
            <div className="bg-slate-800/80 p-6 rounded-3xl border border-slate-700/80 space-y-3 relative overflow-hidden">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black text-lg">
                📖
              </div>
              <h3 className="text-lg font-black text-white">{language === 'am' ? 'የተነሳው ክርስቶስ ሰባኪዎች' : 'Preachers of the Risen Christ'}</h3>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                {language === 'am' ? 'ስለ ገንዘብ ፈጽሞ የማይሰብኩ፣ ነገር ግን የሞተውን፣ በ3ኛው ቀን የተነሳውንና ዳግም የሚመጣውን በድፍረት የሚያስተምሩ ሰባኪዎችን ማሳደግ!' : 'Raising preachers who NEVER preach about money, but boldly proclaim the One who died, rose on the 3rd day, and is coming back!'}
              </p>
            </div>

            {/* Card 5: Prayer Warriors & World Shakers */}
            <div className="bg-slate-800/80 p-6 rounded-3xl border border-slate-700/80 space-y-3 relative overflow-hidden">
              <div className="w-10 h-10 rounded-xl bg-pink-500/20 text-pink-400 flex items-center justify-center font-black text-lg">
                🔥
              </div>
              <h3 className="text-lg font-black text-white">{language === 'am' ? 'የጸሎት ተዋጊዎች' : 'Prayer Warriors'}</h3>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                {language === 'am' ? 'ጸሎታቸው በዚህ ዓለም ላይ እውነተኛ ለውጥ የሚያመጡ ልባቸው የተከፈተ የጸሎት ተዋጊዎችን ማሳደግ!' : 'Raising open-hearted prayer warriors whose prayers actually affect and change something in this world!'}
              </p>
            </div>

            {/* Card 6: Character Models (Peter, Paul, Hannah) */}
            <div className="bg-slate-800/80 p-6 rounded-3xl border border-slate-700/80 space-y-3 relative overflow-hidden">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-black text-lg">
                🛡️
              </div>
              <h3 className="text-lg font-black text-white">{language === 'am' ? 'የጴጥሮስ፣ የጳውሎስና የሐና ምሰሶዎች' : 'Peter, Paul & Hannah Pillars'}</h3>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                {language === 'am' ? 'እንደ ጴጥሮስ በእምነት ጠንካራ ልብ፣ እንደ ጳውሎስ ቸር ልብ፣ እንደ ሐናም በእግዚአብሔር ብቻ የማያወላውል እምነት ያላቸው ህፃናት!' : 'Kids with a stone-heart in faith like Peter, a kind and suited heart like Paul, and unwavering belief in God alone like Hannah!'}
              </p>
            </div>

          </div>
        </div>

        {/* 2-Phase Building Roadmap */}
        <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Phase Roadmap Progress */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <h3 className="text-xl font-black text-white flex items-center gap-2">
              <Landmark className="w-5 h-5 text-indigo-400" />
              {language === 'am' ? 'የ2-ደረጃ ግንባታና የመሬት እቅድ' : '2-Phase Construction & Land Roadmap'}
            </h3>

            {/* Phase 1 Box */}
            <div className="bg-slate-800/90 rounded-3xl p-6 border border-slate-700 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-xl bg-indigo-600 text-white font-black flex items-center justify-center text-sm">
                    1
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-white">{language === 'am' ? 'ደረጃ 1፡ ሕጋዊ የመሬት ግዢ' : 'Phase 1: Legal Land Acquisition'}</h4>
                    <span className="text-[11px] text-slate-400 font-medium">{language === 'am' ? 'ግብ፡ ለቋሚ ቦታና ምዝገባ $35,000' : 'Target: $35,000 for permanent plot & registration'}</span>
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-xs font-bold text-amber-400 block">${phase1Raised.toLocaleString()} / ${phase1Target.toLocaleString()}</span>
                  <span className="text-[9px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full font-bold uppercase">{p1Percent}% {language === 'am' ? 'ተረጋግጧል' : 'Secured'}</span>
                </div>
              </div>

              <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${p1Percent}%` }} />
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  onClick={() => onInitiateDirectDonation(100, 'school_build', 'Donate $100 to Category 2: Kingdom School & Camp Build')}
                  className="px-4 py-2 min-h-11 bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold rounded-xl transition-all shadow-xs"
                >
                  {language === 'am' ? '$100 ለምድብ 2 ይለግሱ' : 'Donate $100 to Category 2'}
                </button>
                <button
                  onClick={() => onInitiateDirectDonation(250, 'school_build', 'Donate $250 to Category 2: Kingdom School & Camp Build')}
                  className="px-4 py-2 min-h-11 bg-slate-700 hover:bg-slate-600 text-white text-[11px] font-bold rounded-xl transition-all"
                >
                  {language === 'am' ? '$250 ለምድብ 2 ይለግሱ' : 'Donate $250 to Category 2'}
                </button>
              </div>
            </div>

            {/* Phase 2 Box */}
            <div className="bg-slate-800/90 rounded-3xl p-6 border border-slate-700 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 font-black flex items-center justify-center text-sm">
                    2
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-white">{language === 'am' ? 'ደረጃ 2፡ የክፍል ግንባታና የካምፕ ግንባታ' : 'Phase 2: Classroom Block & Camp Construction'}</h4>
                    <span className="text-[11px] text-slate-400 font-medium">{language === 'am' ? 'ግብ፡ ለክፍሎች፣ ካምፕና የችሎታ ላቦራቶሪዎች $30,000' : 'Target: $30,000 for classrooms, camp & talent labs'}</span>
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-xs font-bold text-amber-400 block">${phase2Raised.toLocaleString()} / ${phase2Target.toLocaleString()}</span>
                  <span className="text-[9px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full font-bold uppercase">{p2Percent}% {language === 'am' ? 'ተሟልቷል' : 'Funded'}</span>
                </div>
              </div>

              <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                <div className="bg-amber-500 h-full rounded-full" style={{ width: `${p2Percent}%` }} />
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  onClick={() => onInitiateDirectDonation(500, 'school_build', 'Donate $500 to Category 2: Kingdom School & Camp Build')}
                  className="px-4 py-2 min-h-11 bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-bold rounded-xl transition-all shadow-xs"
                >
                  {language === 'am' ? '$500 ለምድብ 2 ይለግሱ' : 'Donate $500 to Category 2'}
                </button>
                <button
                  onClick={() => onInitiateDirectDonation(1000, 'school_build', 'Donate $1,000 to Category 2: Kingdom School & Camp Build')}
                  className="px-4 py-2 min-h-11 bg-slate-700 hover:bg-slate-600 text-white text-[11px] font-bold rounded-xl transition-all"
                >
                  {language === 'am' ? '$1,000 ለምድብ 2 ይለግሱ' : 'Donate $1,000 to Category 2'}
                </button>
              </div>
            </div>

          </div>

          {/* Visual Showcase Card */}
          <div className="lg:col-span-5 relative">
            <div className="bg-slate-800 p-5 rounded-[32px] border border-slate-700 text-left space-y-4">
              <div className="rounded-2xl overflow-hidden aspect-video sm:aspect-square bg-slate-900 border border-slate-700">
                <img 
                  src={christianSchoolImg} 
                  alt="Kingdom Academy & Camp Concept" 
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  {language === 'am' ? 'የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን አስተዳደር' : 'Ethiopia Meshualkiya Full Gospel Believer Local Church Governance'}
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed font-normal">
                  {language === 'am' ? 'ሁሉም የመሬት ይዞታና የግንባታ ውሎች በኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን ስም በሕጋዊነት የተመዘገቡ ሲሆን፣ ሙሉ ደኅንነትና ተጠያቂነትን ለማረጋገጥ በአካባቢው የበላይ ሽማግሌዎች ቁጥጥር ይደረግባቸዋል።' : 'All land titles and construction contracts are legally registered in the name of Ethiopia Meshualkiya Full Gospel Believer Local Church, audited by local pastoral elders to ensure total security and accountability.'}
                </p>
              </div>
              <button
                onClick={() => onInitiateDirectDonation(250, 'school_build', 'Invest in Category 2 Kingdom School & Camp Build')}
                className="w-full py-3 min-h-11 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs uppercase tracking-wider rounded-2xl transition-all shadow-lg shadow-indigo-900/50 flex items-center justify-center gap-2"
              >
                <Coins className="w-4 h-4" />
                <span>{language === 'am' ? '$250 በምድብ 2 ግንባታ ኢንቨስት ያድርጉ' : 'Invest $250 in Category 2 Build'}</span>
              </button>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
