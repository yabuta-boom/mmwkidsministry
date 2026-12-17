import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Loader2 } from 'lucide-react';
import Navigation, { ActiveTab } from './components/Navigation';
import Hero from './components/Hero';
import Footer from './components/Footer';
import FloatingLanguageButton from './components/FloatingLanguageButton';

const TrustGovernanceSection = lazy(() => import('./components/TrustGovernanceSection'));
const DonationCenter = lazy(() => import('./components/DonationCenter'));
const PrayerWall = lazy(() => import('./components/PrayerWall'));
const MembershipPortal = lazy(() => import('./components/MembershipPortal'));
const AdminDashboard = lazy(() => import('./components/AdminDashboard'));

const OurChildrenPage = lazy(() => import('./components/OurChildrenPage'));
const MoreDetailsPage = lazy(() => import('./components/MoreDetailsPage'));
const ContactPage = lazy(() => import('./components/ContactPage'));

import { INITIAL_CHILDREN, INITIAL_PRAYERS, INITIAL_DONATIONS, INITIAL_MEMBERSHIP_REQUESTS } from './data';
import { INITIAL_PAYMENT_PROOFS, INITIAL_EXPENSES } from './sampleSeed';
import { Donation, PrayerPost, ChildProfile, GoalType, MemberUser, PaymentProof, MembershipRequest, Expense } from './types';
import { useLanguage } from './LanguageContext';
import { useIsDesktop } from './hooks/useIsDesktop';
import { getAdminSession, loginAdmin, logoutAdmin } from './api';

function SuspenseLoader({ modal = false }: { modal?: boolean }) {
  return (
    <div
      className={
        modal
          ? 'fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-md flex items-center justify-center'
          : 'flex items-center justify-center py-12 sm:py-24'
      }
    >
      <Loader2 className={modal ? 'w-8 h-8 animate-spin text-white' : 'w-6 h-6 animate-spin text-indigo-600'} aria-hidden="true" />
    </div>
  );
}

export default function App() {
  // --- STATE ---
  const { language } = useLanguage();
  const isDesktop = useIsDesktop();
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [totalRaised, setTotalRaised] = useState<number>(
    43250 - INITIAL_EXPENSES.reduce((sum, exp) => sum + exp.amount, 0)
  );
  const [donorCount, setDonorCount] = useState<number>(142);
  const [childrenList, setChildrenList] = useState<ChildProfile[]>(INITIAL_CHILDREN);
  const [prayers, setPrayers] = useState<PrayerPost[]>(INITIAL_PRAYERS);
  const [donations, setDonations] = useState<Donation[]>(INITIAL_DONATIONS);
  const [paymentProofs, setPaymentProofs] = useState<PaymentProof[]>(INITIAL_PAYMENT_PROOFS);
  const [membershipRequests, setMembershipRequests] = useState<MembershipRequest[]>(INITIAL_MEMBERSHIP_REQUESTS);
  const [expenses, setExpenses] = useState<Expense[]>(INITIAL_EXPENSES);

  // Membership & Admin state
  const [isMembershipOpen, setIsMembershipOpen] = useState<boolean>(false);
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);
  const [adminSessionEmail, setAdminSessionEmail] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<MemberUser | null>(null);

  // Check the server-side admin session on load.
  useEffect(() => {
    let mounted = true;
    getAdminSession().then((session) => {
      if (!mounted) return;
      setAdminSessionEmail(session.authenticated ? (session.email || 'admin') : null);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // While the dashboard is open, re-check the server session and close it if expired.
  useEffect(() => {
    if (!isAdminOpen) return;
    let active = true;
    const verify = async () => {
      const session = await getAdminSession();
      if (active && !session.authenticated) {
        setAdminSessionEmail(null);
        setIsAdminOpen(false);
      }
    };
    void verify();
    const onFocus = () => { void verify(); };
    window.addEventListener('focus', onFocus);
    const timer = window.setInterval(() => { void verify(); }, 5 * 60 * 1000);
    return () => {
      active = false;
      window.removeEventListener('focus', onFocus);
      window.clearInterval(timer);
    };
  }, [isAdminOpen]);

  const handleAdminLogin = async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
    const result = await loginAdmin(email, password);
    if (!result.ok) {
      return { ok: false, error: result.error };
    }
    const session = await getAdminSession();
    if (!session.authenticated) {
      return { ok: false, error: 'Could not verify the admin session. Please try again.' };
    }
    setAdminSessionEmail(session.email || result.email || email);
    setIsMembershipOpen(false);
    setIsAdminOpen(true);
    return { ok: true };
  };

  const handleAdminLogout = async () => {
    await logoutAdmin();
    setAdminSessionEmail(null);
    setIsAdminOpen(false);
  };

  // Quick pre-filled states for child sponsorships / roadway buttons
  const [preFilledDonation, setPreFilledDonation] = useState<{
    amount: number;
    goal: GoalType;
    reason: string;
  } | null>(null);

  // --- LOCALSTORAGE PERSISTENCE ---
  useEffect(() => {
    const savedTotal = localStorage.getItem('ethiopia_sunday_total_raised');
    const savedDonors = localStorage.getItem('ethiopia_sunday_donor_count');
    const savedChildren = localStorage.getItem('ethiopia_sunday_children');
    const savedPrayers = localStorage.getItem('ethiopia_sunday_prayers');
    const savedDonations = localStorage.getItem('ethiopia_sunday_donations');
    const savedPaymentProofs = localStorage.getItem('ethiopia_sunday_payment_proofs');
    const savedMembershipRequests = localStorage.getItem('ethiopia_sunday_membership_requests');
    const savedExpenses = localStorage.getItem('ethiopia_sunday_expenses');

    if (savedTotal) setTotalRaised(parseFloat(savedTotal));
    if (savedDonors) setDonorCount(parseInt(savedDonors, 10));
    if (savedChildren) setChildrenList(JSON.parse(savedChildren));
    if (savedPrayers) setPrayers(JSON.parse(savedPrayers));
    if (savedDonations) setDonations(JSON.parse(savedDonations));
    if (savedPaymentProofs) {
      const parsed = JSON.parse(savedPaymentProofs);
      if (Array.isArray(parsed)) {
        const ids = new Set(parsed.map((p: PaymentProof) => p.id));
        setPaymentProofs([...parsed, ...INITIAL_PAYMENT_PROOFS.filter((p) => !ids.has(p.id))]);
      }
    }
    if (savedMembershipRequests) setMembershipRequests(JSON.parse(savedMembershipRequests));
    if (savedExpenses) {
      const parsed = JSON.parse(savedExpenses);
      if (Array.isArray(parsed)) {
        const ids = new Set(parsed.map((e: Expense) => e.id));
        setExpenses([...parsed, ...INITIAL_EXPENSES.filter((e) => !ids.has(e.id))]);
      }
    }
  }, []);

  // Totals are derived ONLY from approved (verified) screenshots minus recorded
  // expenses. There are no manually-edited counters anywhere in the app.
  const approvedProofs = paymentProofs.filter((p) => p.status === 'verified' && !!p.screenshot);
  const approvedProofTotal = approvedProofs.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const recordedExpenseTotal = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const computedTotalRaised = Math.max(0, approvedProofTotal - recordedExpenseTotal);
  const computedDonorCount = approvedProofs.length;

  useEffect(() => {
    setTotalRaised(computedTotalRaised);
    setDonorCount(computedDonorCount);
  }, [computedTotalRaised, computedDonorCount]);

  const saveToStorage = (
    newTotal: number,
    newDonors: number,
    newChildren: ChildProfile[],
    newPrayers: PrayerPost[],
    newDonations: Donation[]
  ) => {
    localStorage.setItem('ethiopia_sunday_total_raised', newTotal.toString());
    localStorage.setItem('ethiopia_sunday_donor_count', newDonors.toString());
    localStorage.setItem('ethiopia_sunday_children', JSON.stringify(newChildren));
    localStorage.setItem('ethiopia_sunday_prayers', JSON.stringify(newPrayers));
    localStorage.setItem('ethiopia_sunday_donations', JSON.stringify(newDonations));
  };

  // --- ACTIONS & HANDLERS ---
  const handleAddDonation = (newDonation: Donation) => {
    // NOTE: counters are manual now — donating does NOT change the total automatically
    const updatedDonations = [newDonation, ...donations];
    setDonations(updatedDonations);

    if (currentUser) {
      const updatedUser: MemberUser = {
        ...currentUser,
        totalContributed: currentUser.totalContributed + newDonation.amount
      };
      setCurrentUser(updatedUser);
      localStorage.setItem('ethiopia_sunday_member_user', JSON.stringify(updatedUser));
    }

    saveToStorage(totalRaised, donorCount, childrenList, prayers, updatedDonations);
  };

  // --- PAYMENT PROOF (MANUAL BANK TRANSFER) HANDLERS ---
  const handleAddPaymentProof = (proof: PaymentProof) => {
    const updated = [proof, ...paymentProofs];
    setPaymentProofs(updated);
    localStorage.setItem('ethiopia_sunday_payment_proofs', JSON.stringify(updated));
  };

  const handleUpdatePaymentProof = (updatedProof: PaymentProof) => {
    const updated = paymentProofs.map((p) => (p.id === updatedProof.id ? updatedProof : p));
    setPaymentProofs(updated);
    localStorage.setItem('ethiopia_sunday_payment_proofs', JSON.stringify(updated));
  };

  const handleDeletePaymentProof = (id: string) => {
    const updated = paymentProofs.filter((p) => p.id !== id);
    setPaymentProofs(updated);
    localStorage.setItem('ethiopia_sunday_payment_proofs', JSON.stringify(updated));
  };

  // Marks verified screenshots as already credited to Total Raised so the
  // admin's "+" can never add the same screenshot twice.
  const handleMarkProofsCounted = (ids: string[]) => {
    const idSet = new Set(ids);
    const updated = paymentProofs.map((p) => (idSet.has(p.id) ? { ...p, countedInTotal: true } : p));
    setPaymentProofs(updated);
    localStorage.setItem('ethiopia_sunday_payment_proofs', JSON.stringify(updated));
  };

  // --- EXPENSE HANDLERS ---
  const saveExpenses = (updated: Expense[]) => {
    setExpenses(updated);
    localStorage.setItem('ethiopia_sunday_expenses', JSON.stringify(updated));
  };

  const handleAddExpense = (expense: Expense) => {
    saveExpenses([expense, ...expenses]);
    const newTotal = totalRaised - expense.amount;
    setTotalRaised(newTotal);
    saveToStorage(newTotal, donorCount, childrenList, prayers, donations);
  };

  const handleDeleteExpense = (id: string) => {
    const expense = expenses.find((e) => e.id === id);
    if (!expense) return;
    saveExpenses(expenses.filter((e) => e.id !== id));
    const newTotal = totalRaised + expense.amount;
    setTotalRaised(newTotal);
    saveToStorage(newTotal, donorCount, childrenList, prayers, donations);
  };

  // --- MEMBERSHIP REQUEST HANDLERS ---
  const saveMembershipRequests = (updated: MembershipRequest[]) => {
    setMembershipRequests(updated);
    localStorage.setItem('ethiopia_sunday_membership_requests', JSON.stringify(updated));
  };

  const handleAddMembershipRequest = (request: MembershipRequest) => {
    saveMembershipRequests([request, ...membershipRequests]);
  };

  const handleUpdateMembershipRequest = (updatedRequest: MembershipRequest) => {
    saveMembershipRequests(membershipRequests.map((r) => (r.id === updatedRequest.id ? updatedRequest : r)));
  };

  const handleDeleteMembershipRequest = (id: string) => {
    saveMembershipRequests(membershipRequests.filter((r) => r.id !== id));
  };

  // --- ADMIN CONTROL HANDLERS ---
  const handleDeleteDonation = (id: string) => {
    // NOTE: counters are manual now — deleting a donation does NOT change the total automatically
    const updated = donations.filter(d => d.id !== id);
    setDonations(updated);
    saveToStorage(totalRaised, donorCount, childrenList, prayers, updated);
  };

  const handleUpdatePrayer = (updatedPrayer: PrayerPost) => {
    const updated = prayers.map((p) => (p.id === updatedPrayer.id ? updatedPrayer : p));
    setPrayers(updated);
    saveToStorage(totalRaised, donorCount, childrenList, updated, donations);
  };

  const handleDeletePrayer = (id: string) => {
    const updated = prayers.filter(p => p.id !== id);
    setPrayers(updated);
    saveToStorage(totalRaised, donorCount, childrenList, updated, donations);
  };

  const handleAddChild = (newChild: ChildProfile) => {
    const updated = [newChild, ...childrenList];
    setChildrenList(updated);
    saveToStorage(totalRaised, donorCount, updated, prayers, donations);
  };

  const handleUpdateChild = (updatedChild: ChildProfile) => {
    const updated = childrenList.map(c => c.id === updatedChild.id ? updatedChild : c);
    setChildrenList(updated);
    saveToStorage(totalRaised, donorCount, updated, prayers, donations);
  };

  const handleDeleteChild = (id: string) => {
    const updated = childrenList.filter(c => c.id !== id);
    setChildrenList(updated);
    saveToStorage(totalRaised, donorCount, updated, prayers, donations);
  };

  const handleUpdateTotalRaised = (newTotal: number) => {
    setTotalRaised(newTotal);
    saveToStorage(newTotal, donorCount, childrenList, prayers, donations);
  };

  const handleUpdateDonorCount = (newCount: number) => {
    setDonorCount(newCount);
    saveToStorage(totalRaised, newCount, childrenList, prayers, donations);
  };

  const handleAddPrayer = (newPrayer: PrayerPost) => {
    const updatedPrayers = [newPrayer, ...prayers];
    setPrayers(updatedPrayers);
    saveToStorage(totalRaised, donorCount, childrenList, updatedPrayers, donations);
  };

  const handleLikePrayer = (prayerId: string) => {
    const updatedPrayers = prayers.map((p) => {
      if (p.id === prayerId) {
        return { ...p, likes: p.likes + 1 };
      }
      return p;
    });
    setPrayers(updatedPrayers);
    saveToStorage(totalRaised, donorCount, childrenList, updatedPrayers, donations);
  };

  const handleInitiateDirectDonation = (amount: number, goal: GoalType, reason: string) => {
    setPreFilledDonation({ amount, goal, reason });
    // Scroll smoothly to donation center widget
    const el = document.getElementById('donate');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      setActiveTab('home');
      setTimeout(() => {
        document.getElementById('donate')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  // --- SCROLL HELPERS ---
  const scrollToDonate = () => {
    const el = document.getElementById('donate');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      setActiveTab('home');
      setTimeout(() => {
        document.getElementById('donate')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">

      {/* Skip to content link for keyboard users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:bg-slate-900 focus:text-white focus:px-4 focus:py-2.5 focus:rounded-xl focus:text-sm focus:font-bold"
      >
        {language === 'am' ? 'ወደ ዋና ይዘት ዝለል' : 'Skip to main content'}
      </a>

      {/* Floating Header */}
      <Navigation
        activeTab={activeTab}
        onSelectTab={(tab) => setActiveTab(tab)}
        totalRaised={totalRaised}
        onNavigateToDonate={scrollToDonate}
        onOpenMembership={() => setIsMembershipOpen(true)}
        currentUser={currentUser}
      />

      {/* Main Container */}
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        
        {/* TAB 1: HOME PAGE (OVERVIEW, DONATE CENTER & PRAYER WALL) */}
        {activeTab === 'home' && (
          <>
            {/* Hero Section */}
            <Hero
              totalRaised={totalRaised}
              totalTarget={90000}
              donorCount={donorCount}
              onNavigateToDonate={scrollToDonate}
              onNavigateToChildren={() => setActiveTab('children')}
              onNavigateToSchoolBuild={() => setActiveTab('more_details')}
              onNavigateToRenovation={() => setActiveTab('more_details')}
              onNavigateToTrust={() => setActiveTab('trust')}
            />


          </>
        )}

        {/* TAB 2: OUR CHILDREN PAGE (CLASS PROFILES - NO DONATIONS) */}
        {activeTab === 'children' && (
          <Suspense fallback={<SuspenseLoader />}>
            <OurChildrenPage />
          </Suspense>
        )}

        {/* TAB 3: MORE DETAILS PAGE (CARD EXPLANATIONS) */}
        {activeTab === 'more_details' && (
          <Suspense fallback={<SuspenseLoader />}>
            <MoreDetailsPage
              onSelectGoalToDonate={(goal) => {
                setPreFilledDonation({ goal, amount: 100 });
                scrollToDonate();
              }}
            />
          </Suspense>
        )}

        {/* TAB 5: CONTACT US PAGE */}
        {activeTab === 'contact' && (
          <Suspense fallback={<SuspenseLoader />}>
            <ContactPage />
          </Suspense>
        )}

        {/* TAB 6: MINISTRY ACCOUNTABILITY & TRUST PAGE */}
        {activeTab === 'trust' && (
          <Suspense fallback={<SuspenseLoader />}>
            <TrustGovernanceSection onNavigateHome={() => setActiveTab('home')} />
          </Suspense>
        )}

        {/* Donation Center — always on desktop; on phones only on Home to keep other pages short */}
        {(isDesktop || activeTab === 'home') && (
          <>
            <div className="bg-slate-100/50 border-t border-slate-200/60" id="donate">
              <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-16">
                <Suspense fallback={<SuspenseLoader />}>
                  <div className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm">
                    <DonationCenter
                      onAddDonation={handleAddDonation}
                      onSubmitProof={handleAddPaymentProof}
                      preFilledAmount={preFilledDonation?.amount}
                      preFilledGoal={preFilledDonation?.goal}
                      preFilledReason={preFilledDonation?.reason}
                      onClearPreFill={() => setPreFilledDonation(null)}
                    />
                  </div>
                </Suspense>
              </div>
            </div>

            {/* Prayer & Encouragement Wall */}
            <Suspense fallback={null}>
              <div className="block">
                <PrayerWall
                  prayers={prayers}
                  onAddPrayer={handleAddPrayer}
                  onLikePrayer={handleLikePrayer}
                />
              </div>
            </Suspense>
          </>
        )}

      </main>

      {/* Footer */}
      <Footer
        onNavigateToDonate={scrollToDonate}
        onNavigateToChildren={() => setActiveTab('children')}
        onNavigateToSchoolBuild={() => setActiveTab('school_build')}
        onNavigateToRenovation={() => setActiveTab('renovation')}
        onNavigateToTrust={() => setActiveTab('trust')}
      />

      {/* Membership Portal Modal */}
      <Suspense fallback={<SuspenseLoader modal />}>
        <MembershipPortal
          isOpen={isMembershipOpen}
          onClose={() => setIsMembershipOpen(false)}
          onAdminLogin={handleAdminLogin}
          onSubmitRequest={handleAddMembershipRequest}
          onUpdateRequest={handleUpdateMembershipRequest}
          membershipRequests={membershipRequests}
        />
      </Suspense>

      {/* Floating Language Switcher (bottom-right corner) */}
      <FloatingLanguageButton />

      {/* Central Admin Control Panel Modal */}
      <Suspense fallback={<SuspenseLoader modal />}>
        {isAdminOpen && adminSessionEmail && (
        <AdminDashboard
          isOpen={isAdminOpen}
          onClose={() => setIsAdminOpen(false)}
          onLogout={handleAdminLogout}
          totalRaised={totalRaised}
          onUpdateTotalRaised={handleUpdateTotalRaised}
          donorCount={donorCount}
          onUpdateDonorCount={handleUpdateDonorCount}
          donations={donations}
          onAddDonation={handleAddDonation}
          onDeleteDonation={handleDeleteDonation}
          childrenList={childrenList}
          onAddChild={handleAddChild}
          onUpdateChild={handleUpdateChild}
          onDeleteChild={handleDeleteChild}
          paymentProofs={paymentProofs}
          onUpdatePaymentProof={handleUpdatePaymentProof}
          onDeletePaymentProof={handleDeletePaymentProof}
          onMarkProofsCounted={handleMarkProofsCounted}
          expenses={expenses}
          onAddExpense={handleAddExpense}
          onDeleteExpense={handleDeleteExpense}
          membershipRequests={membershipRequests}
          onUpdateMembershipRequest={handleUpdateMembershipRequest}
          onDeleteMembershipRequest={handleDeleteMembershipRequest}
          prayers={prayers}
          onUpdatePrayer={handleUpdatePrayer}
          onDeletePrayer={handleDeletePrayer}
          onNavigateTab={(tab) => {
            setIsAdminOpen(false);
            setActiveTab(tab as any);
          }}
        />
        )}
      </Suspense>

    </div>
  );
}


