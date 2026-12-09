import React, { useState } from 'react';
import { Heart, Layers, Mail, User, Menu, X, Home, HandHeart, Images, ShieldCheck } from 'lucide-react';
import { MemberUser } from '../types';
import { useLanguage } from '../LanguageContext';
import churchLogo from '../assets/images/efgbc_logo_1637868677.png';

export type ActiveTab = 'home' | 'children' | 'more_details' | 'memories' | 'contact' | 'trust';

interface NavigationProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  totalRaised: number;
  onNavigateToDonate: () => void;
  onOpenMembership: () => void;
  currentUser: MemberUser | null;
}

const NAV_ITEMS: { id: ActiveTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'nav.home', icon: Home },
  { id: 'children', label: 'nav.children', icon: Heart },
  { id: 'more_details', label: 'nav.more_details', icon: Layers },
  { id: 'contact', label: 'nav.contact', icon: Mail },
];

// Mobile drawer shows every destination so no section is unreachable on phones.
const DRAWER_ITEMS: { id: ActiveTab; label: string; icon: typeof Home }[] = [
  ...NAV_ITEMS,
  { id: 'memories', label: 'nav.memories', icon: Images },
  { id: 'trust', label: 'nav.trust', icon: ShieldCheck },
];

export default function Navigation({
  activeTab,
  onSelectTab,
  totalRaised,
  onNavigateToDonate,
  onOpenMembership,
  currentUser,
}: NavigationProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t } = useLanguage();

  const handleNavClick = (tab: ActiveTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-slate-200/70 z-40 transition-all" aria-label="Main navigation">
      <div className="container-app">
        <div className="flex justify-between items-center h-16 sm:h-20">

          {/* Logo Brand */}
          <button
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-3 cursor-pointer group"
            aria-label="Go to homepage"
          >
            <div className="w-11 h-11 rounded-xl overflow-hidden ring-1 ring-slate-200 shadow-lg shadow-slate-900/10 bg-white transition-transform group-hover:scale-105 shrink-0">
              <img src={churchLogo} alt="Ethiopian Full Gospel Believers Church logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <div className="text-left min-w-0 max-w-[140px] sm:max-w-[260px] lg:max-w-[320px]">
              <span className="block text-[15px] font-extrabold text-slate-900 tracking-tight uppercase leading-none truncate">{t('nav.church_name')}</span>
              <span className="hidden sm:block text-[10px] text-slate-500 font-bold tracking-widest uppercase mt-1 leading-tight">{t('nav.church_sub')}</span>
            </div>
          </button>

          {/* Desktop Navigation Bar */}
          <div className="hidden lg:flex items-center gap-1 text-sm font-semibold text-slate-600">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => handleNavClick(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-colors cursor-pointer ${
                    isActive ? 'text-indigo-700 bg-indigo-50 font-bold' : 'hover:text-indigo-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  {t(label)}
                </button>
              );
            })}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">

            {/* Membership Button */}
            <button
              onClick={onOpenMembership}
              className={`btn btn-sm rounded-full min-w-11 min-h-11 p-2.5 sm:px-3.5 ${
                currentUser
                  ? 'bg-indigo-50 text-indigo-900 border border-indigo-200 hover:bg-indigo-100'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              {currentUser ? (
                <>
                  <User className="w-4 h-4 text-amber-600" aria-hidden="true" />
                  <span className="hidden sm:inline">{t('nav.partner')}: {currentUser.name.split(' ')[0]}</span>
                  <span className="sm:hidden">{t('nav.partner')}</span>
                </>
              ) : (
                <>
                  <HandHeart className="w-4 h-4 text-amber-400" aria-hidden="true" />
                  <span className="hidden sm:inline">{t('nav.become_member')}</span>
                </>
              )}
            </button>

            {/* Donate CTA */}
            <button
              onClick={onNavigateToDonate}
              className="btn btn-primary rounded-full px-3 sm:px-5"
            >
              {t('nav.donate')}
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2.5 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

          </div>

        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-100 px-4 sm:px-6 py-4 space-y-1 text-sm font-semibold text-slate-700 text-left shadow-card-hover max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain">
          <p className="px-3 pt-1 pb-1 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">{t('nav.mini_menu_label')}</p>
          {DRAWER_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => handleNavClick(id)}
              className={`w-full py-3 px-3 flex items-center gap-3 rounded-xl cursor-pointer ${
                activeTab === id ? 'bg-indigo-50 text-indigo-700 font-bold' : 'hover:bg-slate-50'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              {t(label)}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
}
