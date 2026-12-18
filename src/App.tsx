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

import { Donation, PrayerPost, ChildProfile, GoalType, MemberUser, PaymentProof, MembershipRequest, Expense, FinanceIncomeEntry, ContactMessage, MemberActivity, SentMessage } from './types';
import { useLanguage } from './LanguageContext';
import { useIsDesktop } from './hooks/useIsDesktop';
import { apiAction, deleteAdminMessage, fetchAdminData, fetchPublicData, getAdminSession, getCachedPublicData, logoutAdmin, sendAdminMessage, type AdminData, type PublicData, type SendAdminMessagePayload } from './api';
import { hydrateMemories } from './memoryStore';
import { hydrateChildrenMemories } from './childrenGalleryStore';
import { applyPageSeo } from './seo';

const TAB_PATHS: Record<ActiveTab, string> = {
  home: '/',
  children: '/children',
  more_details: '/more_details',
  contact: '/contact',
  trust: '/trust',
};

function tabFromPath(pathname: string): ActiveTab {
  const clean = pathname.replace(/\/+$/, '').toLowerCase();
  if (clean === '/children') return 'children';
  if (clean === '/more_details' || clean === '/more-details' || clean === '/projects') return 'more_details';
  if (clean === '/contact' || clean === '/contact-us') return 'contact';
  if (clean === '/trust' || clean === '/trust-governance') return 'trust';
  return 'home';
}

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
  const [activeTab, setActiveTab] = useState<ActiveTab>(() => tabFromPath(window.location.pathname));
  const [totalRaised, setTotalRaised] = useState<number>(0);
  const [donorCount, setDonorCount] = useState<number>(0);
  const [childrenList, setChildrenList] = useState<ChildProfile[]>([]);
  const [prayers, setPrayers] = useState<PrayerPost[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [paymentProofs, setPaymentProofs] = useState<PaymentProof[]>([]);
  const [membershipRequests, setMembershipRequests] = useState<MembershipRequest[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [financeIncome, setFinanceIncome] = useState<FinanceIncomeEntry[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [memberActivity, setMemberActivity] = useState<MemberActivity[]>([]);
  const [sentMessages, setSentMessages] = useState<SentMessage[]>([]);
  const [adminDataLoaded, setAdminDataLoaded] = useState(false);
  const [adminChildrenCount, setAdminChildrenCount] = useState<number | null>(null);

  // Membership & Admin state
  const [isMembershipOpen, setIsMembershipOpen] = useState<boolean>(false);
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);
  const [adminSessionEmail, setAdminSessionEmail] = useState<string | null>(null);
  const [adminSessionRole, setAdminSessionRole] = useState<'admin' | 'staff' | null>(null);
  const [currentUser, setCurrentUser] = useState<MemberUser | null>(null);

  const applyPublicData = (data: PublicData) => {
    setChildrenList(data.children);
    setPrayers(data.prayers);
    setTotalRaised(data.totalRaised);
    setDonorCount(data.donorCount);
    hydrateMemories(data.memory_gallery);
    hydrateChildrenMemories(data.children_gallery);
  };

  const applyAdminData = (data: AdminData) => {
    setAdminSessionRole(data.role);
    setAdminChildrenCount(data.childrenCount);
    if (data.role !== 'staff') {
      setChildrenList(data.children);
      hydrateMemories(data.memory_gallery);
      hydrateChildrenMemories(data.children_gallery);
    }
    setPrayers(data.prayers);
    setDonations(data.donations);
    setPaymentProofs(data.payment_proofs);
    setMembershipRequests(data.membership_requests);
    setExpenses(data.expenses);
    setFinanceIncome(data.finance_income || []);
    setContactMessages(data.contact_messages || []);
    setMemberActivity(data.member_activity || []);
    setSentMessages(data.sent_messages || []);
    setTotalRaised(data.totalRaised);
    setDonorCount(data.donorCount);
    setAdminDataLoaded(true);
  };

  const loadAdminData = async (): Promise<boolean> => {
    const result = await fetchAdminData();
    if (!result.ok || !result.data) {
      console.error(result.error || 'Unable to load admin data.');
      return false;
    }
    applyAdminData(result.data);
    return true;
  };

  const navigateTab = (tab: ActiveTab, replace = false) => {
    setActiveTab(tab);
    const path = TAB_PATHS[tab];
    if (window.location.pathname !== path) {
      if (replace) {
        window.history.replaceState({ tab }, '', path);
      } else {
        window.history.pushState({ tab }, '', path);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Keep the page in sync with browser back and forward buttons.
  useEffect(() => {
    const onPopState = () => setActiveTab(tabFromPath(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Update the page title and search description for each tab and language.
  useEffect(() => {
    applyPageSeo(activeTab, language);
  }, [activeTab, language]);

  // Load public site data from MySQL. Show the last saved copy first, then
  // refresh it in the background so repeat visits feel fast.
  useEffect(() => {
    let mounted = true;
    const cached = getCachedPublicData();
    if (cached) applyPublicData(cached);
    void fetchPublicData().then((result) => {
      if (!mounted || !result.ok || !result.data) return;
      applyPublicData(result.data);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Check the server-side admin session on load.
  useEffect(() => {
    let mounted = true;
    getAdminSession().then((session) => {
      if (!mounted) return;
      setAdminSessionEmail(session.authenticated ? (session.email || 'admin') : null);
      setAdminSessionRole(session.authenticated ? (session.role || 'admin') : null);
      if (session.authenticated) {
        void loadAdminData();
      }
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
        setAdminSessionRole(null);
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

  const handleAdminLogin = async (): Promise<{ ok: boolean; error?: string }> => {
    const session = await getAdminSession();
    if (!session.authenticated) {
      return { ok: false, error: 'Could not verify the admin session. Please try again.' };
    }
    setAdminSessionEmail(session.email || 'admin');
    setAdminSessionRole(session.role || 'admin');
    await loadAdminData();
    setIsMembershipOpen(false);
    setIsAdminOpen(true);
    return { ok: true };
  };

  const handleAdminLogout = async () => {
    await logoutAdmin();
    setAdminSessionEmail(null);
    setAdminSessionRole(null);
    setAdminDataLoaded(false);
    setAdminChildrenCount(null);
    setIsAdminOpen(false);
    setDonations([]);
    setPaymentProofs([]);
    setMembershipRequests([]);
    setExpenses([]);
    setFinanceIncome([]);
    setContactMessages([]);
    setMemberActivity([]);
    setSentMessages([]);
    const publicData = await fetchPublicData();
    if (publicData.ok && publicData.data) applyPublicData(publicData.data);
  };

  // Quick pre-filled states for child sponsorships / roadway buttons
  const [preFilledDonation, setPreFilledDonation] = useState<{
    amount: number;
    goal: GoalType;
    reason: string;
  } | null>(null);

  // Totals are derived ONLY from approved (verified) screenshots minus recorded
  // expenses. There are no manually-edited counters anywhere in the app.
  const approvedProofs = paymentProofs.filter((p) => p.status === 'verified' && !!p.screenshot);
  const approvedProofTotal = approvedProofs.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const recordedExpenseTotal = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const computedTotalRaised = Math.max(0, approvedProofTotal - recordedExpenseTotal);
  const computedDonorCount = approvedProofs.length;

  useEffect(() => {
    if (!adminDataLoaded) return;
    setTotalRaised(computedTotalRaised);
    setDonorCount(computedDonorCount);
  }, [adminDataLoaded, computedTotalRaised, computedDonorCount]);

  // --- ACTIONS & HANDLERS ---
  const handleAddDonation = (newDonation: Donation) => {
    setDonations((prev) => [newDonation, ...prev]);

    if (currentUser) {
      setCurrentUser({
        ...currentUser,
        totalContributed: currentUser.totalContributed + newDonation.amount
      });
    }

    void apiAction('donations_add', { item: newDonation }).then((result) => {
      if (!result.ok) {
        setDonations((prev) => prev.filter((d) => d.id !== newDonation.id));
        console.error(result.error || 'Unable to save donation.');
      } else if (result.id && result.id !== newDonation.id) {
        setDonations((prev) => prev.map((d) => (d.id === newDonation.id ? { ...d, id: result.id as string } : d)));
      }
    });
  };

  // --- PAYMENT PROOF (MANUAL BANK TRANSFER) HANDLERS ---
  const handleAddPaymentProof = (proof: PaymentProof) => {
    setPaymentProofs((prev) => [proof, ...prev]);
    void apiAction('payment_proof_add', { item: proof }).then((result) => {
      if (!result.ok) {
        setPaymentProofs((prev) => prev.filter((p) => p.id !== proof.id));
        console.error(result.error || 'Unable to save payment proof.');
      } else if (result.id && result.id !== proof.id) {
        setPaymentProofs((prev) => prev.map((p) => (p.id === proof.id ? { ...p, id: result.id as string } : p)));
      }
    });
  };

  const handleUpdatePaymentProof = (updatedProof: PaymentProof) => {
    const previous = paymentProofs;
    setPaymentProofs((prev) => prev.map((p) => (p.id === updatedProof.id ? updatedProof : p)));
    void apiAction('payment_proofs_update', { item: updatedProof }).then((result) => {
      if (!result.ok) {
        setPaymentProofs(previous);
        console.error(result.error || 'Unable to update payment proof.');
      }
    });
  };

  const handleDeletePaymentProof = (id: string) => {
    const previous = paymentProofs;
    setPaymentProofs((prev) => prev.filter((p) => p.id !== id));
    void apiAction('payment_proofs_delete', { id }).then((result) => {
      if (!result.ok) {
        setPaymentProofs(previous);
        console.error(result.error || 'Unable to delete payment proof.');
      }
    });
  };

  // Marks verified screenshots as already credited to Total Raised so the
  // admin's "+" can never add the same screenshot twice.
  const handleMarkProofsCounted = (ids: string[]) => {
    const previous = paymentProofs;
    const idSet = new Set(ids);
    setPaymentProofs((prev) => prev.map((p) => (idSet.has(p.id) ? { ...p, countedInTotal: true } : p)));
    void apiAction('payment_proofs_mark_counted', { ids }).then((result) => {
      if (!result.ok) {
        setPaymentProofs(previous);
        console.error(result.error || 'Unable to update counted proofs.');
      }
    });
  };

  // --- EXPENSE HANDLERS ---
  const handleAddExpense = (expense: Expense) => {
    setExpenses((prev) => [expense, ...prev]);
    void apiAction('expenses_add', { item: expense }).then((result) => {
      if (!result.ok) {
        setExpenses((prev) => prev.filter((e) => e.id !== expense.id));
        console.error(result.error || 'Unable to save expense.');
      } else if (result.id && result.id !== expense.id) {
        setExpenses((prev) => prev.map((e) => (e.id === expense.id ? { ...e, id: result.id as string } : e)));
      }
    });
  };

  const handleDeleteExpense = (id: string) => {
    const previous = expenses;
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    void apiAction('expenses_delete', { id }).then((result) => {
      if (!result.ok) {
        setExpenses(previous);
        console.error(result.error || 'Unable to delete expense.');
      }
    });
  };

  // --- MANUAL FINANCE INCOME HANDLERS ---
  const handleAddFinanceIncome = (entry: FinanceIncomeEntry) => {
    setFinanceIncome((prev) => [entry, ...prev]);
    void apiAction('finance_income_add', { item: entry }).then((result) => {
      if (!result.ok) {
        setFinanceIncome((prev) => prev.filter((item) => item.id !== entry.id));
        console.error(result.error || 'Unable to save manual income.');
      } else if (result.id && result.id !== entry.id) {
        setFinanceIncome((prev) => prev.map((item) => (item.id === entry.id ? { ...item, id: result.id as string } : item)));
      }
    });
  };

  const handleUpdateFinanceIncome = (updated: FinanceIncomeEntry) => {
    const previous = financeIncome;
    setFinanceIncome((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    void apiAction('finance_income_update', { item: updated }).then((result) => {
      if (!result.ok) {
        setFinanceIncome(previous);
        console.error(result.error || 'Unable to update manual income.');
      }
    });
  };

  const handleDeleteFinanceIncome = (id: string) => {
    const previous = financeIncome;
    setFinanceIncome((prev) => prev.filter((item) => item.id !== id));
    void apiAction('finance_income_delete', { id }).then((result) => {
      if (!result.ok) {
        setFinanceIncome(previous);
        console.error(result.error || 'Unable to delete manual income.');
      }
    });
  };

  // --- MEMBERSHIP REQUEST HANDLERS ---
  const handleAddMembershipRequest = async (
    request: MembershipRequest,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const result = await apiAction('membership_request_add', { item: request, password });
    if (!result.ok) {
      return { ok: false, error: result.error || 'Unable to submit membership request.' };
    }
    const saved = result.id && result.id !== request.id ? { ...request, id: result.id as string } : request;
    setMembershipRequests((prev) => [saved, ...prev]);
    return { ok: true };
  };

  const handleUpdateMembershipRequest = (updatedRequest: MembershipRequest) => {
    const previous = membershipRequests;
    setMembershipRequests((prev) => prev.map((r) => (r.id === updatedRequest.id ? updatedRequest : r)));
    void apiAction('membership_requests_update', { item: updatedRequest }).then((result) => {
      if (!result.ok) {
        setMembershipRequests(previous);
        console.error(result.error || 'Unable to update membership request.');
      }
    });
  };

  const handleSendAdminMessage = async (
    payload: SendAdminMessagePayload
  ): Promise<{ ok: boolean; error?: string }> => {
    const result = await sendAdminMessage(payload);
    if (!result.ok) {
      return { ok: false, error: result.error || 'Unable to send the message right now.' };
    }
    if (payload.contactMessageId) {
      setContactMessages((prev) =>
        prev.map((m) => (m.id === payload.contactMessageId ? { ...m, status: 'replied' } : m))
      );
    }
    if (result.sent) {
      setSentMessages((prev) => [result.sent as SentMessage, ...prev]);
    }
    return { ok: true };
  };

  const handleDeleteAdminMessage = async (
    type: 'inbox' | 'sent',
    id: number
  ): Promise<{ ok: boolean; error?: string }> => {
    const result = await deleteAdminMessage(type, id);
    if (!result.ok) {
      return { ok: false, error: result.error || 'Unable to delete the message right now.' };
    }
    if (type === 'inbox') {
      setContactMessages((prev) => prev.filter((m) => m.id !== id));
    } else {
      setSentMessages((prev) => prev.filter((m) => m.id !== id));
    }
    return { ok: true };
  };

  const handleMemberRequestUpdated = (updatedRequest: MembershipRequest) => {
    setMembershipRequests((prev) => {
      if (prev.some((r) => r.id === updatedRequest.id)) {
        return prev.map((r) => (r.id === updatedRequest.id ? updatedRequest : r));
      }
      return [updatedRequest, ...prev];
    });
  };

  const handleDeleteMembershipRequest = (id: string) => {
    const previous = membershipRequests;
    setMembershipRequests((prev) => prev.filter((r) => r.id !== id));
    void apiAction('membership_requests_delete', { id }).then((result) => {
      if (!result.ok) {
        setMembershipRequests(previous);
        console.error(result.error || 'Unable to delete membership request.');
      }
    });
  };

  // --- ADMIN CONTROL HANDLERS ---
  const handleDeleteDonation = (id: string) => {
    const previous = donations;
    setDonations((prev) => prev.filter((d) => d.id !== id));
    void apiAction('donations_delete', { id }).then((result) => {
      if (!result.ok) {
        setDonations(previous);
        console.error(result.error || 'Unable to delete donation.');
      }
    });
  };

  const handleUpdatePrayer = (updatedPrayer: PrayerPost) => {
    const previous = prayers;
    setPrayers((prev) => prev.map((p) => (p.id === updatedPrayer.id ? updatedPrayer : p)));
    void apiAction('prayers_update', { item: updatedPrayer }).then((result) => {
      if (!result.ok) {
        setPrayers(previous);
        console.error(result.error || 'Unable to update prayer.');
      }
    });
  };

  const handleDeletePrayer = (id: string) => {
    const previous = prayers;
    setPrayers((prev) => prev.filter((p) => p.id !== id));
    void apiAction('prayers_delete', { id }).then((result) => {
      if (!result.ok) {
        setPrayers(previous);
        console.error(result.error || 'Unable to delete prayer.');
      }
    });
  };

  const handleAddChild = (newChild: ChildProfile) => {
    setChildrenList((prev) => [newChild, ...prev]);
    void apiAction('children_add', { item: newChild }).then((result) => {
      if (!result.ok) {
        setChildrenList((prev) => prev.filter((c) => c.id !== newChild.id));
        console.error(result.error || 'Unable to add child.');
      } else if (result.id && result.id !== newChild.id) {
        setChildrenList((prev) => prev.map((c) => (c.id === newChild.id ? { ...c, id: result.id as string } : c)));
      }
    });
  };

  const handleUpdateChild = (updatedChild: ChildProfile) => {
    const previous = childrenList;
    setChildrenList((prev) => prev.map((c) => (c.id === updatedChild.id ? updatedChild : c)));
    void apiAction('children_update', { item: updatedChild }).then((result) => {
      if (!result.ok) {
        setChildrenList(previous);
        console.error(result.error || 'Unable to update child.');
      }
    });
  };

  const handleDeleteChild = (id: string) => {
    const previous = childrenList;
    setChildrenList((prev) => prev.filter((c) => c.id !== id));
    void apiAction('children_delete', { id }).then((result) => {
      if (!result.ok) {
        setChildrenList(previous);
        console.error(result.error || 'Unable to delete child.');
      }
    });
  };

  const handleAddPrayer = (newPrayer: PrayerPost) => {
    setPrayers((prev) => [newPrayer, ...prev]);
    void apiAction('prayer_add', { item: newPrayer }).then((result) => {
      if (!result.ok) {
        setPrayers((prev) => prev.filter((p) => p.id !== newPrayer.id));
        console.error(result.error || 'Unable to save prayer.');
      } else if (result.id && result.id !== newPrayer.id) {
        setPrayers((prev) => prev.map((p) => (p.id === newPrayer.id ? { ...p, id: result.id as string } : p)));
      }
    });
  };

  const handleLikePrayer = (prayerId: string) => {
    setPrayers((prev) => prev.map((p) => (p.id === prayerId ? { ...p, likes: p.likes + 1 } : p)));
    void apiAction('prayer_like', { id: prayerId }).then((result) => {
      if (result.ok && typeof result.likes === 'number') {
        setPrayers((prev) => prev.map((p) => (p.id === prayerId ? { ...p, likes: result.likes as number } : p)));
      } else if (!result.ok) {
        setPrayers((prev) => prev.map((p) => (p.id === prayerId ? { ...p, likes: Math.max(0, p.likes - 1) } : p)));
        console.error(result.error || 'Unable to like prayer.');
      }
    });
  };
  const handleInitiateDirectDonation = (amount: number, goal: GoalType, reason: string) => {
    setPreFilledDonation({ amount, goal, reason });
    // Scroll smoothly to donation center widget
    const el = document.getElementById('donate');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigateTab('home');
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
      navigateTab('home');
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
        onSelectTab={(tab) => navigateTab(tab)}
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
              onNavigateToChildren={() => navigateTab('children')}
              onNavigateToSchoolBuild={() => navigateTab('more_details')}
              onNavigateToRenovation={() => navigateTab('more_details')}
              onNavigateToTrust={() => navigateTab('trust')}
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
            <TrustGovernanceSection onNavigateHome={() => navigateTab('home')} />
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
        onNavigateToChildren={() => navigateTab('children')}
        onNavigateToSchoolBuild={() => navigateTab('more_details')}
        onNavigateToRenovation={() => navigateTab('more_details')}
        onNavigateToTrust={() => navigateTab('trust')}
      />

      {/* Membership Portal Modal — loaded only when opened */}
      {isMembershipOpen && (
        <Suspense fallback={<SuspenseLoader modal />}>
          <MembershipPortal
            isOpen={isMembershipOpen}
            onClose={() => setIsMembershipOpen(false)}
            onAdminLogin={handleAdminLogin}
            onSubmitRequest={handleAddMembershipRequest}
            onMemberRequestUpdated={handleMemberRequestUpdated}
          />
        </Suspense>
      )}

      {/* Floating Language Switcher (bottom-right corner) */}
      <FloatingLanguageButton />

      {/* Central Admin Control Panel Modal */}
      <Suspense fallback={<SuspenseLoader modal />}>
        {isAdminOpen && adminSessionEmail && (
        <AdminDashboard
          isOpen={isAdminOpen}
          onClose={() => setIsAdminOpen(false)}
          onLogout={handleAdminLogout}
          role={adminSessionRole || 'admin'}
          totalRaised={totalRaised}
          donorCount={donorCount}
          childrenCount={adminChildrenCount ?? childrenList.length}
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
          financeIncome={financeIncome}
          onAddFinanceIncome={handleAddFinanceIncome}
          onUpdateFinanceIncome={handleUpdateFinanceIncome}
          onDeleteFinanceIncome={handleDeleteFinanceIncome}
          membershipRequests={membershipRequests}
          onUpdateMembershipRequest={handleUpdateMembershipRequest}
          onDeleteMembershipRequest={handleDeleteMembershipRequest}
          prayers={prayers}
          onUpdatePrayer={handleUpdatePrayer}
          onDeletePrayer={handleDeletePrayer}
          contactMessages={contactMessages}
          memberActivity={memberActivity}
          sentMessages={sentMessages}
          onSendAdminMessage={handleSendAdminMessage}
          onDeleteAdminMessage={handleDeleteAdminMessage}
          onRefreshAdminData={loadAdminData}
          onNavigateTab={(tab) => {
            setIsAdminOpen(false);
            navigateTab(tab as ActiveTab);
          }}
        />
        )}
      </Suspense>

    </div>
  );
}


