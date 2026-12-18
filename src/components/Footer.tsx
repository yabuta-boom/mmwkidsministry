import React from 'react';
import { Heart, School, Hammer, Mail, Phone, MapPin, ShieldCheck, Navigation } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { CHURCH_PLUS_CODE, CHURCH_MAPS_URL } from '../data';
import churchLogo from '../assets/images/efgbc_logo_1637868677.png';

interface FooterProps {
  onNavigateToDonate: () => void;
  onNavigateToChildren: () => void;
  onNavigateToSchoolBuild: () => void;
  onNavigateToRenovation: () => void;
  onNavigateToTrust: () => void;
}

export default function Footer({
  onNavigateToDonate,
  onNavigateToChildren,
  onNavigateToSchoolBuild,
  onNavigateToRenovation,
  onNavigateToTrust,
}: FooterProps) {
  const { t, language } = useLanguage();

  return (
    <footer className="bg-slate-950 text-slate-400 pt-10 pb-24 sm:py-16 border-t border-slate-800/70">
      <div className="container-app grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">

        {/* Brand */}
        <div className="space-y-4 text-left">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl overflow-hidden ring-1 ring-slate-700 bg-white shrink-0">
              <img src={churchLogo} alt="Ethiopian Full Gospel Believers Church logo" loading="lazy" decoding="async" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <div className="text-left">
              <span className="block text-sm font-bold text-white tracking-tight uppercase">{t('nav.church_name')}</span>
              <span className="text-[10px] text-indigo-400 font-bold tracking-widest uppercase mt-0.5 block">{t('nav.church_sub')}</span>
            </div>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed font-normal">
            {language === 'am'
              ? 'የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን ከ70-100 የሚደርሱ ህፃናትን ለመመገብ፣ ለማስተማርና አልባሳት ለማቅረብ እንዲሁም መልካም ስነ-ምግባር ያላቸውን ክርስቲያን ባለሙያዎችና አገልጋዮች ለማፍራት የተቋቋመ።'
              : 'Gathering seed to feed, educate, and clothe 70–100 children at Ethiopia Meshualkiya Full Gospel Believer Local Church, and building a high-standard Kingdom Academy to raise doctors with manners and true soldiers of Christ.'}
          </p>
        </div>

        {/* Goals Navigation */}
        <div className="space-y-4 text-left">
          <h4 className="text-xs font-bold text-white uppercase tracking-widest">
            {language === 'am' ? 'የስጦታ ዘመቻዎቻችን' : '3 Donation Categories'}
          </h4>
          <ul className="space-y-2.5 text-sm font-normal">
            <li>
              <button onClick={onNavigateToChildren} className="inline-flex items-center gap-2 py-2.5 min-h-11 hover:text-white transition-colors cursor-pointer">
                <Heart className="w-4 h-4 text-pink-500 fill-pink-500" aria-hidden="true" />
                <span>1. {t('nav.cat1')}</span>
              </button>
            </li>
            <li>
              <button onClick={onNavigateToSchoolBuild} className="inline-flex items-center gap-2 py-2.5 min-h-11 hover:text-white transition-colors cursor-pointer">
                <School className="w-4 h-4 text-indigo-400" aria-hidden="true" />
                <span>2. {t('nav.cat2')}</span>
              </button>
            </li>
            <li>
              <button onClick={onNavigateToRenovation} className="inline-flex items-center gap-2 py-2.5 min-h-11 hover:text-white transition-colors cursor-pointer">
                <Hammer className="w-4 h-4 text-amber-400" aria-hidden="true" />
                <span>3. {t('nav.cat3')}</span>
              </button>
            </li>
            <li>
              <button onClick={onNavigateToTrust} className="inline-flex items-center gap-2 py-2.5 min-h-11 text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>{language === 'am' ? 'አገልግሎት አስተዳደር' : 'Trust & Governance'}</span>
              </button>
            </li>
          </ul>
        </div>

        {/* Local Coordinators & Contact Info */}
        <div className="space-y-4 text-left">
          <h4 className="text-xs font-bold text-white uppercase tracking-widest">
            {language === 'am' ? 'አድራሻና አደራጆች' : 'Local Coordination'}
          </h4>
          <ul className="space-y-3 text-sm font-normal">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-1" aria-hidden="true" />
              <a
                href={CHURCH_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-slate-400 hover:text-indigo-300 underline-offset-2 hover:underline transition-colors leading-snug min-h-11"
              >
                <Navigation className="w-3.5 h-3.5 text-indigo-400 shrink-0" aria-hidden="true" />
                <span>{language === 'am' ? 'አቅጣጫ ይቅዱ' : 'Get Directions'} • {CHURCH_PLUS_CODE}</span>
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
              <a href="mailto:admin@mmwnextgen.com" className="break-all text-slate-400 hover:text-white underline-offset-2 hover:underline transition-colors min-h-11 inline-flex items-center">
                admin@mmwnextgen.com
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
              <a href="tel:+251907082821" className="text-slate-400 hover:text-white underline-offset-2 hover:underline transition-colors min-h-11 inline-flex items-center">
                0907082821
              </a>
            </li>
          </ul>
        </div>

        {/* Notice & Simulation Statement */}
        <div className="space-y-4 text-left">
          <h4 className="text-xs font-bold text-white uppercase tracking-widest">
            {language === 'am' ? 'የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን' : 'Ethiopia Meshualkiya Full Gospel Believer Local Church'}
          </h4>
          <p className="text-sm text-slate-500 leading-relaxed font-normal">
            {language === 'am'
              ? 'የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን የህፃናት ድጋፍና የትምህርት ቤት ግንባታ ይፋዊ ድረ-ገፅ። የጌታን ቃል የሚወዱና የሚያገለግሉ ትውልዶችን እናፈርታለን።'
              : 'Official donation and project page for Ethiopia Meshualkiya Full Gospel Believer Local Church. Raising a generation that fears God and serves with love.'}
          </p>
          <div className="flex flex-wrap gap-2">
            <span className="text-[11px] bg-slate-900 text-slate-400 px-2.5 py-1 rounded-lg font-bold tracking-wider">#EthiopiaMeshualkiya</span>
            <span className="text-[11px] bg-slate-900 text-slate-400 px-2.5 py-1 rounded-lg font-bold tracking-wider">#FullGospelBeliever</span>
          </div>
        </div>

      </div>

      <div className="container-app mt-12 pt-6 border-t border-slate-800/70 text-center text-xs text-slate-600 font-medium">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href="https://t.me/MMWsundayschool"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Join our Telegram channel"
            className="inline-flex items-center min-h-11 px-3 rounded-xl text-sky-400 hover:text-sky-300 hover:bg-slate-900 transition-colors cursor-pointer gap-2"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
              <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
            </svg>
            <span>{language === 'am' ? 'በቴሌግራም ይቀላቀሉን' : 'Join us on Telegram'}</span>
          </a>
          <p className="text-center">{t('footer.copyright')}</p>
        </div>
      </div>
    </footer>
  );
}
