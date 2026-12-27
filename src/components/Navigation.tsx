import React, { useState } from 'react';
import { Heart, Layers, Mail, User, Menu, X, Home, HandHeart, ShieldCheck, ChevronRight, ArrowRight } from 'lucide-react';
import { MemberUser } from '../types';
import { useLanguage } from '../LanguageContext';
import churchLogo from '../assets/images/efgbc_logo_1637868677.png';

export type ActiveTab = 'home' | 'children' | 'more_details' | 'contact' | 'trust';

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
const DRAWER_ITEMS: { id: ActiveTab; label: string; icon: typeof Home; tint: string }[] = [
  ...NAV_ITEMS.map((item) => ({ ...item, tint: 'bg-slate-100 text-slate-600' })),
  { id: 'trust', label: 'nav.trust', icon: ShieldCheck, tint: 'bg-emerald-50 text-emerald-600' },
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
        <div className="flex justify-between items-center gap-2 sm:gap-3 h-16 sm:h-20">

          {/* Logo Brand */}
          <button
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2 sm:gap-3 cursor-pointer group min-w-0 text-left shrink"
            aria-label="Go to homepage"
          >
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl overflow-hidden ring-1 ring-slate-200 shadow-md shadow-slate-900/10 bg-white transition-transform group-hover:scale-105 shrink-0">
              <img src={churchLogo} alt="Ethiopian Full Gospel Believers Church logo" decoding="async" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <div className="min-w-0 max-w-[132px] sm:max-w-[320px] lg:max-w-[175px] xl:max-w-[300px] 2xl:max-w-[360px]">
              <span className="sm:hidden block text-xs font-extrabold text-slate-900 tracking-tight uppercase leading-tight truncate">{t('nav.brand_short')}</span>
              <span className="sm:hidden block text-[9px] text-slate-500 font-bold tracking-wide uppercase mt-0.5 leading-tight truncate">{t('nav.church_sub_short')}</span>
              <span className="hidden sm:block text-[15px] font-extrabold text-slate-900 tracking-tight uppercase leading-none truncate">{t('nav.church_name')}</span>
              <span className="hidden sm:block text-[10px] text-slate-500 font-bold tracking-widest uppercase mt-1 leading-tight truncate">{t('nav.church_sub')}</span>
            </div>
          </button>

          {/* Desktop Navigation Bar */}
          <div className="hidden lg:flex items-center gap-0.5 xl:gap-1 text-[13px] xl:text-sm font-semibold text-slate-600 shrink-0">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => handleNavClick(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-1.5 px-2 py-2 xl:gap-2 xl:px-3 rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                    isActive ? 'text-indigo-700 bg-indigo-50 font-bold' : 'hover:text-indigo-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" aria-hidden="true" />
                  {t(label)}
                </button>
              );
            })}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-1 lg:gap-1.5 xl:gap-2 shrink-0">

            {/* Membership Button */}
            <button
              onClick={onOpenMembership}
              aria-label={currentUser ? `${t('nav.partner')}: ${currentUser.name}` : t('nav.become_member')}
              className={`btn rounded-full min-h-10 sm:min-h-11 px-2.5 lg:px-2.5 xl:px-3.5 text-xs xl:text-sm whitespace-nowrap shrink-0 ${
                currentUser
                  ? 'bg-indigo-50 text-indigo-900 border border-indigo-200 hover:bg-indigo-100'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              {currentUser ? (
                <>
                  <User className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-amber-600 shrink-0" aria-hidden="true" />
                  <span className="hidden xl:inline">{t('nav.partner')}: {currentUser.name.split(' ')[0]}</span>
                  <span className="xl:hidden">{t('nav.partner')}</span>
                </>
              ) : (
                <>
                  <HandHeart className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-amber-400 shrink-0" aria-hidden="true" />
                  <span className="hidden xl:inline">{t('nav.become_member')}</span>
                  <span className="xl:hidden">{t('nav.join_short')}</span>
                </>
              )}
            </button>

            {/* Donate CTA */}
            <button
              onClick={onNavigateToDonate}
              className="btn btn-primary rounded-full px-3 xl:px-5 min-h-10 sm:min-h-11 text-xs xl:text-sm whitespace-nowrap shrink-0"
            >
              <span className="hidden xl:inline">{t('nav.donate')}</span>
              <span className="xl:hidden">{t('nav.donate_short')}</span>
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 active:bg-slate-200 transition-colors cursor-pointer shrink-0"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

          </div>

        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden absolute inset-x-0 top-full bg-white border-t border-slate-100 shadow-2xl max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain">
          <div className="px-4 sm:px-6 pt-4 pb-6">
            <p className="px-1 pb-2 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">{t('nav.mini_menu_label')}</p>
            <div className="space-y-1.5">
              {DRAWER_ITEMS.map(({ id, label, icon: Icon, tint }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    onClick={() => handleNavClick(id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full p-2 flex items-center gap-3 rounded-2xl text-sm font-semibold transition-colors cursor-pointer ${
                      isActive ? 'bg-indigo-50 text-indigo-800 border border-indigo-200' : 'text-slate-700 hover:bg-slate-50 border border-transparent'
                    }`}
                  >
                    <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isActive ? 'bg-indigo-600 text-white' : tint}`}>
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="flex-1 text-left">{t(label)}</span>
                    <ChevronRight className={`w-4 h-4 ${isActive ? 'text-indigo-500' : 'text-slate-300'}`} aria-hidden="true" />
                  </button>
                );
              })}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); onOpenMembership(); }}
                className="btn btn-secondary rounded-xl min-h-12 px-3 text-xs sm:text-sm whitespace-nowrap"
              >
                <HandHeart className="w-4 h-4 text-amber-600" aria-hidden="true" />
                {currentUser ? t('nav.partner') : t('nav.become_member')}
              </button>
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); onNavigateToDonate(); }}
                className="btn btn-primary rounded-xl min-h-12 text-sm"
              >
                {t('nav.donate_short')}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
