import React from 'react';
import { useLanguage } from '../LanguageContext';
import { PhoneCall, MapPin, Mail, ArrowLeft, Navigation } from 'lucide-react';
import { CHURCH_PLUS_CODE, CHURCH_MAPS_URL } from '../data';

interface TrustGovernanceSectionProps {
  onNavigateHome: () => void;
}

export default function TrustGovernanceSection({ onNavigateHome }: TrustGovernanceSectionProps) {
  const { language } = useLanguage();
  return (
    <section className="py-10 sm:py-20 bg-white border-b border-slate-100" id="trust-governance">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">

        <button
          onClick={onNavigateHome}
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors cursor-pointer mb-6 sm:mb-8 min-h-11"
          aria-label={language === 'am' ? 'ወደ መነሻ ገጽ ይመለሱ' : 'Back to home'}
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          {language === 'am' ? 'ወደ መነሻ ገጽ ተመለስ' : 'Back to Home'}
        </button>

        <div className="text-left max-w-3xl space-y-4">
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            {language === 'am' ? 'ለኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን ለምን እምነት ይጥላሉ?' : 'Why You Can Trust Ethiopia Meshualkiya Full Gospel Believer Local Church With Your Seed'}
          </h2>
          <p className="text-slate-600 text-sm sm:text-base font-normal leading-relaxed">
            {language === 'am'
              ? 'የደከሙበትን ገንዘብ ለአገልግሎት ሲሰጡ ሙሉ እምነትና ግልጽነት ያስፈልጋል። እያንዳንዱ የሰጡት ሳንቲም ለተባለው አላማ ብቻ መዋሉን በታማኝነት እናረጋግጣለን።'              : 'Investing your hard-earned money in a ministry requires complete trust, radical transparency, and godly stewardship. Here is how we guarantee that every single dollar you donate is used exactly as specified.'}
          </p>
        </div>

        <div className="mt-8 sm:mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 text-left">

          <div className="bg-[#FAF8F5] p-4 sm:p-6 rounded-3xl border border-slate-200/80 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center font-black text-lg">100%</div>
            <h3 className="text-base font-black text-slate-900">
              {language === 'am' ? '100% ቀጥተኛ የገንዘብ ክፍፍል መመርያ' : '100% Direct Allocation Policy'}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              {language === 'am'
                ? 'ከስጦታዎ ለአስተዳደር ወይም ለቢሮ ወጪ ምንም አይቀነስም። 100% የስጦታዎ ለመረጡት ዓላማ በቀጥታ ይውላል።'
                : 'Zero dollars from your seed are deducted for administrative fees or corporate overhead. 100% of your donation directly funds the exact category you designate.'}
            </p>
          </div>

          <div className="bg-[#F5F8FF] p-4 sm:p-6 rounded-3xl border border-slate-200/80 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black text-lg">CH</div>
            <h3 className="text-base font-black text-slate-900">
              {language === 'am' ? 'የቤተክርስቲያን ቦርድና የበላይ ቁጥጥር' : 'Church Board & Oversight'}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              {language === 'am'
                ? 'በየአብስራ መክብብና በቤተክርስቲያኑ የሽማግሌዎች የገንዘብ ምክር ቤት በአዲስ አበባ፣ ኢትዮጵያ በቀጥታ ይመራል።'
                : 'Overseen directly by Yeabsira Mekbib and the Elder Financial Council at Ethiopia Meshualkiya Full Gospel Believer Local Church in Addis Ababa, Ethiopia.'}
            </p>
          </div>

          <div className="bg-[#FFF5F8] p-4 sm:p-6 rounded-3xl border border-slate-200/80 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-pink-500 text-white flex items-center justify-center font-black text-lg">EQ</div>
            <h3 className="text-base font-black text-slate-900">
              {language === 'am' ? 'የእኩል ልጅ እንክብካቤ ዋስትና' : 'Equal Child Care Guarantee'}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              {language === 'am'
                ? 'በምድብ 1 የተሰበሰበ ገንዘብ ተደቅሎ ለሁሉም 70–100 ልጆች በእኩል ይከፈላል። ምንም ቅድሚያ የለም፤ ማንም ልጅ አይቀርም።'
                : 'Funds collected in Category 1 are pooled and divided equally among all 70-100 children. No favoritism, no child left behind.'}
            </p>
          </div>

          <div className="bg-[#F6FFF8] p-4 sm:p-6 rounded-3xl border border-slate-200/80 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black text-lg">LD</div>
            <h3 className="text-base font-black text-slate-900">
              {language === 'am' ? 'በቤተክርስቲያን እምነት የተያዘ ሕጋዊ የመሬት ባለቤትነት' : 'Legal Title in Church Trust'}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              {language === 'am'
                ? 'ለምድብ 2 የተገዛው መሬት በሕጋዊ መንገድ በቤተክርስቲያኑ ስም በአካባቢው ማዘጋጃ ቤት መዝገብ ይመዘገባል።'
                : 'Land acquired for Category 2 is legally purchased and registered directly under the official church trust title with local municipality records.'}
            </p>
          </div>

          <div className="bg-[#F8F5FF] p-4 sm:p-6 rounded-3xl border border-slate-200/80 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center font-black text-lg">LB</div>
            <h3 className="text-base font-black text-slate-900">
              {language === 'am' ? 'ግልጽ ይፋዊ ሂሳብ መዝገብ' : 'Transparent Public Ledger'}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              {language === 'am'
                ? 'የተረጋገጠ እያንዳንዱ ስጦታ በጊዜ፣ በዓላማና በግልጽ ብዛት በሂሳብ መዝገባችን ይመዘገባል።'
                : 'Every verified donation is recorded in our transparent finance ledger with timestamps, designations, and clear progress.'}
            </p>
          </div>

          <div className="bg-[#FAF9F5] p-4 sm:p-6 rounded-3xl border border-slate-200/80 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-black text-lg">CT</div>
            <h3 className="text-base font-black text-slate-900">
              {language === 'am' ? 'ቀጥተኛ ማረጋገጫና ግንኙነት' : 'Direct Verification & Contact'}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              {language === 'am'
                ? 'ከሰንበት ትምህርት ቤታችን ቡድን ጋር በቀጥታ መገናኘት፣ ይፋዊ ደረሰኝ መጠየቅ፣ ወይም በመሿለኪያ፣ አዲስ አበባ ያለን ጉባኤ መጎብኘት ይችላሉ።'
                : 'You can contact our Sunday school team directly, request formal receipts, or visit our church compound in Meshualkia, Addis Ababa anytime.'}
            </p>
          </div>

        </div>

        <div className="mt-8 sm:mt-12 bg-slate-900 text-white rounded-[32px] p-5 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-left items-center">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs uppercase tracking-wider">
              <MapPin className="w-4 h-4" /> {language === 'am' ? 'አካላዊ አድራሻ' : 'Physical Address'}
            </div>
            <strong className="block text-base font-bold text-white">{language === 'am' ? 'የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን' : 'Ethiopia Meshualkiya Full Gospel Believer Local Church'}</strong>
            <p className="text-xs text-slate-400">{language === 'am' ? 'መሿለኪያ፣ አዲስ አበባ፣ ኢትዮጵያ' : 'Meshualkia District, Addis Ababa, Ethiopia'}</p>
            <a
              href={CHURCH_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-indigo-300 hover:text-white text-xs font-bold underline-offset-2 hover:underline transition-colors min-h-11"
            >
              <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
              {language === 'am' ? `መገኛ፡ ${CHURCH_PLUS_CODE}` : `Get directions • ${CHURCH_PLUS_CODE}`}
            </a>
          </div>

          <div className="space-y-1 border-t md:border-t-0 md:border-l border-slate-800 md:pl-6 pt-4 md:pt-0">
            <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs uppercase tracking-wider">
              <Mail className="w-4 h-4" /> {language === 'am' ? 'ኦፊሴላዊ ኢሜይል' : 'Official Email'}
            </div>
            <strong className="block text-base font-bold text-white break-all">admin@mmwnextgen.com</strong>
          </div>

          <div className="space-y-1 border-t md:border-t-0 md:border-l border-slate-800 md:pl-6 pt-4 md:pt-0">
            <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs uppercase tracking-wider">
              <PhoneCall className="w-4 h-4" /> {language === 'am' ? 'ስልክ / ዋትስአፕ' : 'Phone / WhatsApp'}
            </div>
            <strong className="block text-base font-bold text-white">0907082821</strong>
            <p className="text-xs text-slate-400">{language === 'am' ? 'የአብስራ መክብብና ሽማግሌዎች' : 'Yeabsira Mekbib & Elders'}</p>
          </div>
        </div>

      </div>
    </section>
  );
}

