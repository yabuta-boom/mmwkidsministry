import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { useLanguage } from '../LanguageContext';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';
import { readImageAsDataUrl } from '../imageUpload';
import { MembershipRequest } from '../types';
import { loginMember, logoutMember, submitMemberGiving } from '../api';
import { currentCycle, missedCycleKeys } from '../givingCycles';
import { FlagIcon } from '../flagIcons';
import {
  X, Landmark, Copy, Check, User, Building2, Phone, Mail, HandHeart, ShieldCheck,
  CheckCircle2, ImagePlus, PartyPopper, ArrowLeft, KeyRound, ChevronDown, Eye, EyeOff, Loader2
} from 'lucide-react';
import churchLogo from '../assets/images/efgbc_logo_1637868677.png';

interface MembershipPortalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdminLogin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  onSubmitRequest: (request: MembershipRequest) => void;
  onMemberRequestUpdated?: (request: MembershipRequest) => void;
}

const MINISTRY_ACCOUNTS = [
  {
    id: 'awash',
    label: 'Awash Bank',
    account: '013521609275000',
    name: 'Ethiopia Meshualkiya Full Gospel Believer Local Church',
  },
  {
    id: 'berhan',
    label: 'Berhan Bank',
    account: '1600160000960',
    name: 'Ethiopia Meshualkiya Full Gospel Believer Local Church',
  },
];

const PHONE_CODES: { flag: string; code: string; name: string }[] = [
  { flag: 'et', code: '251', name: 'Ethiopia' },
  { flag: 'ke', code: '254', name: 'Kenya' },
  { flag: 'tz', code: '255', name: 'Tanzania' },
  { flag: 'ug', code: '256', name: 'Uganda' },
  { flag: 'sd', code: '249', name: 'Sudan' },
  { flag: 'eg', code: '20', name: 'Egypt' },
  { flag: 'ng', code: '234', name: 'Nigeria' },
  { flag: 'za', code: '27', name: 'South Africa' },
  { flag: 'gh', code: '233', name: 'Ghana' },
  { flag: 'rw', code: '250', name: 'Rwanda' },
  { flag: 'ae', code: '971', name: 'UAE' },
  { flag: 'sa', code: '966', name: 'Saudi Arabia' },
  { flag: 'il', code: '972', name: 'Israel' },
  { flag: 'us', code: '1', name: 'United States' },
  { flag: 'ca', code: '1', name: 'Canada' },
  { flag: 'gb', code: '44', name: 'United Kingdom' },
  { flag: 'de', code: '49', name: 'Germany' },
  { flag: 'se', code: '46', name: 'Sweden' },
];

// Pick the visitor's own country code from their browser locale (falls back to +251).
const detectDefaultDial = (): string => {
  try {
    if (typeof navigator === 'undefined' || !navigator.language) return '251';
    const region = (navigator.language.split('-')[1] || '').toLowerCase();
    const match = region ? PHONE_CODES.find((c) => c.flag === region) : undefined;
    return match ? match.code : '251';
  } catch {
    return '251';
  }
};

/** Country + dial code dropdown, shared by the join form and the member login. */
function DialCodePicker({
  value,
  onChange,
  am
}: {
  value: string;
  onChange: (code: string) => void;
  am: boolean;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
    };
  }, [open]);

  return (
    <div className="relative shrink-0" ref={wrapRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={am ? 'የአገር ስልክ ኮድ ይምረጡ' : 'Select country dialing code'}
        className="input appearance-none pl-3 pr-8 min-w-[118px] font-semibold cursor-pointer bg-white min-h-11 inline-flex items-center justify-between gap-2"
      >
        <span className="inline-flex items-center gap-2">
          <FlagIcon iso={PHONE_CODES.find((c) => c.code === value)?.flag || 'et'} className="rounded-[3px] shadow-sm" />
          <span>+{value}</span>
        </span>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      {open && (
        <div role="listbox" aria-label={am ? 'የአገር ስልክ ኮድ' : 'Country dialing code'} className="absolute left-0 top-full mt-1 w-[min(18rem,calc(100vw-3rem))] max-h-60 overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-xl z-20 p-1.5">
          {PHONE_CODES.map((c) => {
            const selected = c.code === value;
            return (
              <button
                key={`${c.code}-${c.name}`}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => { onChange(c.code); setOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 min-h-11 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${selected ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-100'}`}
              >
                <FlagIcon iso={c.flag} className="rounded-[3px] shadow-sm shrink-0" />
                <span className="flex-1 text-left">{c.name}</span>
                <span className="text-slate-400 font-bold">+{c.code}</span>
                {selected && <Check className="w-4 h-4 text-indigo-600" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

type MemberType = 'person' | 'organization';
type Currency = 'ETB' | 'USD';
type Frequency = 'monthly' | 'yearly' | 'three_months';
type GivingLocation = 'ethiopia' | 'foreign';

export default function MembershipPortal({ isOpen, onClose, onAdminLogin, onSubmitRequest, onMemberRequestUpdated }: MembershipPortalProps) {
  const { language } = useLanguage();
  const am = language === 'am';

  const [portalMode, setPortalMode] = useState<'join' | 'login'>('join');
  const [loginRole, setLoginRole] = useState<'member' | 'admin'>('member');
  const [loggedInMember, setLoggedInMember] = useState<MembershipRequest | null>(null);
  const [loginEmailInput, setLoginEmailInput] = useState('');
  const [loginPhoneInput, setLoginPhoneInput] = useState('');
  const [loginDial, setLoginDial] = useState<string>(() => detectDefaultDial());
  const [showLoginPhone, setShowLoginPhone] = useState(false);
  const [loginError, setLoginError] = useState(false);
  const [loginErrorMessage, setLoginErrorMessage] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [memberType, setMemberType] = useState<MemberType>('person');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneDial, setPhoneDial] = useState<string>(() => detectDefaultDial());

  useLockBodyScroll(isOpen);

  const [email, setEmail] = useState('');
  const [currency, setCurrency] = useState<Currency>('ETB');
  const [amount, setAmount] = useState('');
  const [frequency, setFrequency] = useState<Frequency>('monthly');
  const [givingLocation, setGivingLocation] = useState<GivingLocation>('ethiopia');
  const [bank, setBank] = useState<'awash' | 'berhan'>('awash');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Compact recurring-giving widget on the member dashboard
  const [giveAmount, setGiveAmount] = useState('');
  const [giveShot, setGiveShot] = useState<string | null>(null);
  const [editingCycle, setEditingCycle] = useState(false);
  const [giveError, setGiveError] = useState('');
  const cycleFileRef = useRef<HTMLInputElement>(null);

  // Reset the form each time the portal is opened
  useEffect(() => {
    if (isOpen) {
      setPortalMode('join');
      setLoginRole('member');
      setLoggedInMember(null);
      setLoginEmailInput('');
      setLoginPhoneInput('');
      setLoginError(false);
      setLoginErrorMessage(null);
      setLoginLoading(false);
      setStep(1);
      setMemberType('person');
      setName('');
      setPhone('');
      setEmail('');
      setCurrency('ETB');
      setAmount('');
      setFrequency('monthly');
      setGivingLocation('ethiopia');
      setBank('awash');
      setCopiedId(null);
      setScreenshot(null);
      setFileName('');
      setGiveShot(null);
      setGiveAmount('');
      setEditingCycle(false);
      setGiveError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const quickAmounts = currency === 'USD' ? [25, 50, 100, 250] : [500, 1000, 5000, 10000];

  const frequencies: { key: Frequency; label: string; callLabel: string }[] = [
    { key: 'monthly', label: am ? 'ወርሃዊ' : 'Monthly', callLabel: am ? 'በየወሩ' : 'every month' },
    { key: 'yearly', label: am ? 'ዓመታዊ' : 'Yearly', callLabel: am ? 'በየዓመቱ' : 'every year' },
    { key: 'three_months', label: am ? 'በየ3 ወሩ' : 'Every 3 Months', callLabel: am ? 'በየ3 ወሩ' : 'every 3 months' },
  ];

  const locations: { key: GivingLocation; label: string }[] = [
    { key: 'ethiopia', label: am ? 'በኢትዮጵያ (በአገራችን)' : 'In Ethiopia (Our Country)' },
    { key: 'foreign', label: am ? 'የባዕድ ሀገር (ኢትዮጵያዊ ያልሆነ)' : 'Foreign (Non-Ethiopian)' },
  ];

  const activeFrequency = frequencies.find((f) => f.key === frequency)!;

  const handleCopy = async (accountId: string, accountNumber: string) => {
    try {
      await navigator.clipboard.writeText(accountNumber);
    } catch {
      // Clipboard unavailable — still show the copied state so the user knows the number is visible.
    }
    setCopiedId(accountId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    void readImageAsDataUrl(file).then((dataUrl) => {
      if (dataUrl) setScreenshot(dataUrl);
    });
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setStep(2);
  };

  // Reduce a phone to bare digits with any international prefix removed, so
  // "+251 91…" / "091…" / "25191…" all compare equal.
  const normalizePhone = (p: string) => {
    let digits = p.trim().replace(/[^\d]/g, '');
    if (digits.startsWith('00')) digits = digits.slice(2);
    if (digits.startsWith('0')) digits = digits.slice(1);
    const dial = new Set(PHONE_CODES.map((c) => c.code));
    for (const code of PHONE_CODES.map((c) => c.code).sort((a, b) => b.length - a.length)) {
      if (dial.has(code) && digits.startsWith(code) && digits.length > code.length) {
        digits = digits.slice(code.length);
        break;
      }
    }
    return digits;
  };

  const clearLoginError = () => {
    setLoginError(false);
    setLoginErrorMessage(null);
  };

  const handleMemberLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearLoginError();

    if (loginRole === 'admin') {
      const email = loginEmailInput.trim();
      if (!email || !loginPhoneInput) {
        setLoginError(true);
        setLoginErrorMessage(
          am ? 'እባክዎ የአስተዳዳሪ ኢሜይልና የይለፍ ቃል ያስገቡ።' : 'Please enter your admin email and password.'
        );
        return;
      }
      setLoginLoading(true);
      try {
        const result = await onAdminLogin(email, loginPhoneInput);
        if (result.ok) {
          setLoginError(false);
          setLoginErrorMessage(null);
        } else {
          setLoginError(true);
          setLoginErrorMessage(
            result.error || (am
              ? 'የአስተዳዳሪ ኢሜይል ወይም የይለፍ ቃል ትክክል አይደለም።'
              : 'Incorrect administrator email or password. Please try again.')
          );
        }
      } finally {
        setLoginLoading(false);
      }
      return;
    }

    const emailNorm = loginEmailInput.trim().toLowerCase();
    if (!emailNorm || !loginPhoneInput.trim()) {
      setLoginError(true);
      setLoginErrorMessage(am ? 'Please enter your account email and phone.' : 'Please enter your account email and phone.');
      return;
    }
    setLoginLoading(true);
    try {
      const result = await loginMember(emailNorm, loginPhoneInput.trim());
      if (result.ok && result.member) {
        setLoggedInMember(result.member);
        setLoginError(false);
        setLoginErrorMessage(null);
      } else {
        setLoginError(true);
        setLoginErrorMessage(result.error || (am
          ? 'The email or phone number could not be verified.'
          : 'Email or phone number not recognized. Use the email and phone number you registered with.'));
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const handleDone = () => {
    if (!screenshot) return;
    const digits = phone.trim().replace(/[\s\-().]/g, '');
    const intlPhone = `+${phoneDial}${digits.replace(/^0/, '')}`;
    const request: MembershipRequest = {
      id: `req-${Date.now().toString().slice(-6)}`,
      memberType,
      name: name.trim(),
      phone: intlPhone,
      email: email.trim() || undefined,
      amount: parseFloat(amount) || 0,
      monthlyPledge: parseFloat(amount) || 0,
      currency,
      frequency,
      givingLocation,
      bank,
      screenshot,
      timestamp: new Date().toISOString(),
      status: 'new',
      givingLog: [],
    };
    onSubmitRequest(request);
    setStep(3);
  };

  // Records this cycle's gift on the member's own record. A screenshot is required.
  const submitCycleGiving = async () => {
    const member = loggedInMember;
    if (!member) return;
    if (!giveShot) {
      setGiveError(am ? 'Please attach a screenshot.' : 'Please attach a screenshot.');
      return;
    }
    const parsed = parseFloat(giveAmount);
    if (!giveAmount.trim() || Number.isNaN(parsed) || parsed <= 0) {
      setGiveError(am ? 'Enter a valid amount.' : 'Enter a valid amount.');
      return;
    }
    const cycle = currentCycle(member.frequency, member.timestamp);
    setGiveError('');
    const result = await submitMemberGiving(cycle.key, parsed, giveShot);
    if (!result.ok || !result.member) {
      setGiveError(result.error || 'Unable to save your gift right now.');
      return;
    }
    setLoggedInMember(result.member);
    onMemberRequestUpdated?.(result.member);
    setGiveShot(null);
    setGiveAmount('');
    setEditingCycle(false);
    setGiveError('');
  };

  const segmentedClass = (active: boolean) =>
    `px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
      active ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
    }`;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-md flex items-start justify-center p-3 sm:p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97 }}
        transition={{ duration: 0.22 }}
        className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-slate-200/80 my-auto text-left relative flex flex-col max-h-[94dvh]"
        role="dialog"
        aria-modal="true"
        aria-label={am ? 'አባል ይሁኑ' : 'Become a Member'}
      >
        {/* Header */}
        <div className="px-4 sm:px-8 py-5 bg-white border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl overflow-hidden ring-1 ring-slate-200 bg-white shrink-0">
              <img src={churchLogo} alt="Ethiopian Full Gospel Believers Church logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-tight">
                {loggedInMember
                  ? (am ? 'የአባልነት መለያዬ' : 'My Membership')
                  : step === 3
                  ? (am ? 'እንኳን ደስ አለዎት!' : 'Congratulations!')
                  : portalMode === 'login'
                  ? (am ? 'የአባል መግቢያ' : 'Member Login')
                  : (am ? 'አባል ይሁኑ' : 'Become a Member')}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                {am ? 'የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን • የልጆችና የጉርምስና አገልግሎት' : 'Ethiopia Meshualkiya Full Gospel Believer Local Church • Kids and Teen Ministry'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-11 h-11 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label={am ? 'ፖርታሉን ዝጋ' : 'Close portal'}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 overflow-y-auto">
          {loggedInMember ? (
            /* MEMBER LOGGED-IN VIEW */
            (() => {
              const m = loggedInMember;
              const freq = frequencies.find((f) => f.key === m.frequency) || frequencies[0];
              const loc = locations.find((l) => l.key === m.givingLocation) || locations[0];
              const bankAcc = MINISTRY_ACCOUNTS.find((a) => a.id === m.bank) || MINISTRY_ACCOUNTS[0];
              const confirmed = m.status === 'contacted';
              return (
                <div className="space-y-5">
                  {/* Greeting banner */}
                  <div className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 text-white rounded-3xl p-6 relative overflow-hidden">
                    <div className="absolute -top-16 -right-16 w-56 h-56 bg-white/10 rounded-full blur-2xl" aria-hidden="true" />
                    <div className="relative space-y-2.5">
                      <div className="inline-flex items-center gap-1.5 bg-white/15 border border-white/25 text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
                        <HandHeart className="w-3.5 h-3.5" aria-hidden="true" />
                        {am ? 'የኢትዮጵያ መሿለኪያ አባል' : 'Ethiopia Meshualkiya Kingdom Member'} • {m.id}
                      </div>
                      <h2 className="text-2xl font-extrabold text-white">
                        {am ? `እንኳን ደህና መጡ፣ ${m.name}!` : `Welcome Back, ${m.name}!`}
                      </h2>
                      <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full ${confirmed ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-300/40' : 'bg-amber-400/20 text-amber-100 border border-amber-300/40'}`}>
                        {confirmed ? (
                          <>{am ? 'አባልነት ተረጋግጧል ✓' : 'Membership Confirmed ✓'}</>
                        ) : (
                          <>{am ? 'በመጠባበቅ ላይ — ቡድናችን ይደውልልዎታል' : 'Pending — our team will call you'}</>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Member stats */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="card p-4 space-y-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">{am ? 'የተለገሰ መጠን' : 'Amount Donated'}</span>
                      <span className="text-xl font-black text-indigo-600">{m.amount.toLocaleString()} {m.currency}</span>
                    </div>
                    <div className="card p-4 space-y-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">{am ? 'እቅድ' : 'Your Plan'}</span>
                      <span className="text-sm font-black text-slate-900">{freq.label}</span>
                    </div>
                    <div className="card p-4 space-y-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">{am ? 'የተቀላቀሉበት ቀን' : 'Member Since'}</span>
                      <span className="text-sm font-black text-slate-900">{new Date(m.timestamp).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {/* Reminder note */}
                  <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-950 flex gap-2.5">
                    <Phone className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="font-normal leading-relaxed">
                      {am
                        ? `ቡድናችን በ${m.phone} ${freq.callLabel} ይደውልልዎታል — ስለ ${freq.label} የመስጫ እቅድዎ ለማስታወስ።`
                        : `Our team will call you at ${m.phone} ${freq.callLabel} to remind you about your ${freq.label} giving plan.`}
                    </p>
                  </div>

                  {/* Details + screenshot */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="card p-4 space-y-2 text-sm">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">{am ? 'የመለያ ዝርዝሮች' : 'Account Details'}</span>
                      <p className="text-slate-700 font-medium"><strong className="text-slate-900">{am ? 'ስልክ:' : 'Phone:'}</strong> {m.phone}</p>
                      {m.email && <p className="text-slate-700 font-medium break-all"><strong className="text-slate-900">{am ? 'ኢሜይል:' : 'Email:'}</strong> {m.email}</p>}
                      <p className="text-slate-700 font-medium"><strong className="text-slate-900">{am ? 'አድራሻ:' : 'Location:'}</strong> {loc.label}</p>
                      <p className="text-slate-700 font-medium break-all"><strong className="text-slate-900">{am ? 'ባንክ:' : 'Bank:'}</strong> {bankAcc.label} · {bankAcc.account}</p>
                      <p className="text-slate-700 font-medium"><strong className="text-slate-900">{am ? 'ዓይነት:' : 'Type:'}</strong> {m.memberType === 'organization' ? (am ? 'ድርጅት' : 'Organization') : (am ? 'ግለሰብ' : 'Person')}</p>
                    </div>
                    <div className="card p-4 space-y-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">{am ? 'የልገሳ ማስረጃ' : 'Donation Proof'}</span>
                      {m.screenshot ? (
                        <>
                          <img src={m.screenshot} alt={`${m.name} donation proof`} className="h-24 w-24 object-cover rounded-xl border border-slate-200" />
                          <a href={m.screenshot} target="_blank" rel="noreferrer" className="text-xs font-bold text-indigo-600 hover:underline inline-block">
                            {am ? 'ሙሉ ይመልከቱ' : 'View full screenshot'}
                          </a>
                        </>
                      ) : (
                        <p className="text-sm text-slate-500 font-normal">{am ? 'ምንም ማስረጃ የለም።' : 'No screenshot uploaded.'}</p>
                      )}
                    </div>
                  </div>

                  {/* Recurring giving — pops up automatically every cycle */}
                  {(() => {
                    const cycle = currentCycle(m.frequency, m.timestamp);
                    const record = (m.givingLog || []).find((r) => r.cycleKey === cycle.key);
                    const overdue = missedCycleKeys(m.frequency, m.timestamp, m.givingLog).length;
                    const suggested = m.monthlyPledge ?? m.amount;
                    const title = m.frequency === 'yearly'
                      ? (am ? 'የዚህ ዓመት ርክብ' : 'Give for this year')
                      : m.frequency === 'three_months'
                        ? (am ? 'የዚህ 3 ወር ርክብ' : 'Give for this 3 months')
                        : (am ? 'የዚህ ወር ርክብ' : 'Give for this month');

                    if (record) {
                      return (
                        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 flex items-center gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                          <p className="text-xs font-bold text-emerald-900 min-w-0 flex-1">
                            {am ? `${title} — ተልኳል` : `${title} — received`}
                            <span className="font-medium text-emerald-700"> · {record.amount.toLocaleString()} {record.currency}</span>
                          </p>
                          <span className="text-[10px] font-bold text-emerald-700/70 tabular-nums shrink-0">
                            {new Date(cycle.end).toLocaleDateString()}
                          </span>
                        </div>
                      );
                    }

                    return (
                      <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 px-3 py-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <HandHeart className="w-4 h-4 text-indigo-600 shrink-0" aria-hidden="true" />
                          <p className="text-xs font-black text-slate-900 min-w-0 flex-1 truncate basis-full sm:basis-auto">
                            {title}
                            {overdue > 0 && (
                              <span className="ml-1.5 font-bold text-amber-700">
                                ({am ? `${overdue} ወር ያልተከፈለ` : `${overdue} missed`})
                              </span>
                            )}
                          </p>
                          {editingCycle ? (
                            <input
                              type="number"
                              min={0}
                              value={giveAmount}
                              onChange={(e) => setGiveAmount(e.target.value)}
                              className="w-20 h-10 sm:h-8 px-2 text-xs font-bold text-slate-900 rounded-lg border border-slate-300 text-right shrink-0"
                              aria-label={am ? 'የልገሳ መጠን' : 'Gift amount'}
                            />
                          ) : (
                            <button
                              type="button"
                              onClick={() => { setGiveAmount(String(suggested)); setEditingCycle(true); }}
                              className="h-10 sm:h-8 px-2.5 rounded-lg text-xs font-black text-indigo-700 tabular-nums hover:bg-indigo-100 shrink-0"
                              title={am ? 'መጠኑን ያስተካክሉ' : 'Change amount'}
                            >
                              {suggested.toLocaleString()} {m.currency}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => cycleFileRef.current?.click()}
                            className={`w-10 h-10 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                              giveShot ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-slate-500 border border-slate-200 hover:text-indigo-600'
                            }`}
                            aria-label={am ? 'የልገሳ ስክሪንሾት ያክሉ' : 'Attach donation screenshot'}
                            title={am ? 'ስክሪንሾት ያክሉ' : 'Attach screenshot (required)'}
                          >
                            {giveShot ? <Check className="w-4 h-4" aria-hidden="true" /> : <ImagePlus className="w-4 h-4" aria-hidden="true" />}
                          </button>
                          <button
                            type="button"
                            onClick={submitCycleGiving}
                            className="h-10 sm:h-8 px-3 rounded-lg bg-indigo-600 text-white text-xs font-black hover:bg-indigo-700 shrink-0"
                          >
                            {am ? 'ክፈል' : 'Give'}
                          </button>
                          {giveShot && (
                            <button
                              type="button"
                              onClick={() => setGiveShot(null)}
                              className="w-9 h-9 sm:w-6 sm:h-6 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center shrink-0"
                              aria-label={am ? 'ስክሪንሾት አስወግድ' : 'Remove screenshot'}
                            >
                              <X className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                        <input
                          ref={cycleFileRef}
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            void readImageAsDataUrl(f).then((dataUrl) => {
                              if (dataUrl) setGiveShot(dataUrl);
                            });
                          }}
                          className="hidden"
                          aria-label={am ? 'የልገሳ ስክሪንሾት' : 'Donation screenshot'}
                        />
                        {!giveShot && (
                          <p className="mt-1 pl-6 text-[10px] font-medium text-amber-700">
                            {am ? 'የልገሳ ስክሪንሾት ያስገቡ' : 'Screenshot required to send'}
                          </p>
                        )}
                        {giveError && <p className="mt-1 pl-6 text-[10px] font-bold text-red-600">{giveError}</p>}
                      </div>
                    );
                  })()}

                  <button
                    onClick={() => {
                      setLoggedInMember(null);
                      void logoutMember();
                      setLoginEmailInput('');
                      setLoginPhoneInput('');
                      setLoginError(false);
                      setLoginErrorMessage(null);
                      setPortalMode('login');
                    }}
                    className="btn btn-secondary w-full"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                    {am ? 'መውጣት' : 'Log Out'}
                  </button>
                </div>
              );
            })()
          ) : (
            <>
              {/* Become a Member / Member Login filter */}
              {!(portalMode === 'join' && step === 3) && (
                <div className="flex flex-wrap justify-center mb-6">
                  <div className="flex flex-wrap justify-center items-center gap-1 bg-slate-100 p-1 rounded-2xl">
                    <button
                      type="button"
                      onClick={() => setPortalMode('join')}
                      aria-pressed={portalMode === 'join'}
                      className={`px-3 sm:px-4 py-2 min-h-11 rounded-xl text-[13px] font-semibold transition-colors cursor-pointer ${portalMode === 'join' ? 'bg-white text-slate-900 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-700 border border-transparent'}`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5" aria-hidden="true" />
                        {am ? 'አባል ይሁኑ' : 'Become a Member'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPortalMode('login')}
                      aria-pressed={portalMode === 'login'}
                      className={`px-3 sm:px-4 py-2 min-h-11 rounded-xl text-[13px] font-semibold transition-colors cursor-pointer ${portalMode === 'login' ? 'bg-white text-slate-900 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-700 border border-transparent'}`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                        {am ? 'የአባል መግቢያ' : 'Member Login'}
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {portalMode === 'login' ? (
                /* MEMBER LOGIN */
                <div className="max-w-md mx-auto space-y-4">
                  <div className="text-center space-y-1.5">
                    <h3 className="text-xl font-extrabold text-slate-900">{am ? 'መግቢያ' : 'Sign In'}</h3>
                    <p className="text-sm text-slate-500 font-medium">
                      {loginRole === 'admin'
                        ? (am ? 'የቤተክርስቲያን አስተዳዳሪ መግቢያ።' : 'Church administrator sign in.')
                        : (am ? 'በተመዘገቡበት ኢሜይልና ስልክ ቁጥር ይግቡ።' : 'Sign in with the email and phone number you registered with.')}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1" role="group" aria-label={am ? 'የመግቢያ ዓይነት' : 'Sign-in type'}>
                    <button
                      type="button"
                      onClick={() => { setLoginRole('member'); clearLoginError(); }}
                      aria-pressed={loginRole === 'member'}
                      className={`min-h-11 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
                        loginRole === 'member'
                          ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                          : 'text-slate-500 hover:text-slate-700 border border-transparent'
                      }`}
                    >
                      {am ? 'አባል' : 'Member'}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setLoginRole('admin'); clearLoginError(); }}
                      aria-pressed={loginRole === 'admin'}
                      className={`min-h-11 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
                        loginRole === 'admin'
                          ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                          : 'text-slate-500 hover:text-slate-700 border border-transparent'
                      }`}
                    >
                      {am ? 'አስተዳዳሪ' : 'Admin'}
                    </button>
                  </div>

                  <form onSubmit={handleMemberLogin} className="card p-6 space-y-4">
                    <div>
                      <label htmlFor="member-login-email" className="label">
                        {loginRole === 'admin'
                          ? (am ? 'የአስተዳዳሪ ኢሜይል' : 'Admin Email')
                          : (am ? 'ኢሜይል አድራሻ' : 'Email Address')} *
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                        <input
                          id="member-login-email"
                          type="email"
                          required
                          value={loginEmailInput}
                          onChange={(e) => { setLoginEmailInput(e.target.value); clearLoginError(); }}
                          placeholder={loginRole === 'admin' ? 'admin@mmwnextgen.com' : 'you@example.com'}
                          autoComplete="email"
                          className="input pl-10"
                        />
                      </div>
                    </div>

                    {loginRole === 'admin' ? (
                      <div>
                        <label htmlFor="member-login-password" className="label">{am ? 'የይለፍ ቃል' : 'Password'} *</label>
                        <div className="relative">
                          <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                          <input
                            id="member-login-password"
                            type={showLoginPhone ? 'text' : 'password'}
                            required
                            value={loginPhoneInput}
                            onChange={(e) => { setLoginPhoneInput(e.target.value); clearLoginError(); }}
                            placeholder={am ? 'የይለፍ ቃልዎን ያስገቡ' : 'Enter your password'}
                            autoComplete="current-password"
                            className="input pl-10 pr-11"
                          />
                          <button
                            type="button"
                            onClick={() => setShowLoginPhone((s) => !s)}
                            aria-label={showLoginPhone ? (am ? 'የይለፍ ቃሉን ደብቅ' : 'Hide password') : (am ? 'የይለፍ ቃሉን አሳይ' : 'Show password')}
                            className="absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                          >
                            {showLoginPhone ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <label htmlFor="member-login-phone" className="label">{am ? 'ስልክ ቁጥር' : 'Phone Number'} *</label>
                        <div className="flex gap-2">
                          <DialCodePicker value={loginDial} onChange={setLoginDial} am={am} />
                          <div className="relative flex-1 min-w-0">
                            <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                            <input
                              id="member-login-phone"
                              type={showLoginPhone ? 'text' : 'password'}
                              required
                              value={loginPhoneInput}
                              onChange={(e) => { setLoginPhoneInput(e.target.value); clearLoginError(); }}
                              placeholder={am ? '9 10 000 000' : '910 000 000'}
                              autoComplete="tel"
                              className="input pl-10 pr-11"
                            />
                            <button
                              type="button"
                              onClick={() => setShowLoginPhone((s) => !s)}
                              aria-label={showLoginPhone ? (am ? 'ስልኩን ደብቅ' : 'Hide phone number') : (am ? 'ስልኩን አሳይ' : 'Show phone number')}
                              className="absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                            >
                              {showLoginPhone ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                            </button>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-400 font-medium mt-1">
                          {am ? 'የተመዘገቡበት ስልክ ቁጥርዎን ያስገቡ።' : 'Enter the phone number you registered with.'}
                        </p>
                      </div>
                    )}

                    {(loginError || loginErrorMessage) && (
                      <div role="alert" className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm font-bold text-red-700">
                        {loginErrorMessage || (loginRole === 'admin'
                          ? (am
                              ? 'የአስተዳዳሪ ኢሜይል ወይም የይለፍ ቃል ትክክል አይደለም። እባክዎ የአስተዳዳሪ ኢሜይልና የይለፍ ቃል ያረጋግጡ።'
                              : 'Incorrect administrator email or password. Please check the admin email and password and try again.')
                          : (am
                              ? 'ኢሜይል ወይም ስልክ ቁጥር አልታወቀም። የተመዘገቡበትን ኢሜይልና ስልክ ቁጥር ይጠቀሙ።'
                              : 'Email or phone number not recognized. Use the email and phone number you registered with.'))}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loginLoading}
                      className="btn btn-lg btn-primary w-full rounded-xl disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {loginLoading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                      {loginLoading
                        ? (am ? 'በመግባት ላይ...' : 'Signing In...')
                        : loginRole === 'admin'
                          ? (am ? 'ወደ አስተዳዳሪ ዳሽቦርድ ግባ' : 'Sign In to Admin Dashboard')
                          : (am ? 'ግባ' : 'Sign In')}
                    </button>
                  </form>

                  <p className="text-center text-xs text-slate-400 font-medium">
                    {am ? 'ገና አባል አይደሉም?' : 'Not a member yet?'}{' '}
                    <button type="button" onClick={() => setPortalMode('join')} className="font-bold text-indigo-600 hover:underline cursor-pointer">
                      {am ? 'አባል ይሁኑ' : 'Become a Member'}
                    </button>
                  </p>
                </div>
              ) : step === 3 ? (
            /* STEP 3: CONGRATULATIONS */
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-6 text-center space-y-5"
            >
              <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full mx-auto flex items-center justify-center">
                <PartyPopper className="w-8 h-8" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-slate-900">
                  {am ? `እንኳን ደስ አለዎት፣ ${name}!` : `Congratulations, ${name}!`}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed font-normal max-w-md mx-auto">
                  {am
                    ? `አሁን የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን ኪንግደም አጋርነት አባል ነዎት! ቡድናችን በ${phone} ${activeFrequency.callLabel} ይደውልልዎታል — ስለ ${activeFrequency.label} የመስጫ እቅድዎ ለማስታወስ።`
                    : `You are now a member of the Ethiopia Meshualkiya Full Gospel Believer Local Church Kingdom Partnership! Our team will call you at ${phone} ${activeFrequency.callLabel} to remind you about your ${activeFrequency.label} giving plan.`}
                </p>
                <p className="text-sm font-bold text-emerald-600">
                  {am ? `በ${currency} ${amount ? parseFloat(amount).toLocaleString() : '—'} የመስጫ እቅድዎ ተመዝግቧል።` : `Your ${currency} ${amount ? parseFloat(amount).toLocaleString() : '—'} giving plan has been registered.`}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button onClick={onClose} className="btn btn-primary w-full sm:w-auto">
                  {am ? 'ዝጋ' : 'Close'}
                </button>
                <button onClick={() => { setStep(1); setScreenshot(null); setFileName(''); }} className="btn btn-secondary w-full sm:w-auto">
                  {am ? 'ሌላ አባል ይመዝገቡ' : 'Register Another Member'}
                </button>
              </div>
            </motion.div>
          ) : step === 2 ? (
            /* STEP 2: PAY & UPLOAD SCREENSHOT */
            <div className="space-y-6">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                {am ? 'ወደ ቅጹ ተመለስ' : 'Back to form'}
              </button>

              {/* Summary */}
              <div className="bg-indigo-50/70 border border-indigo-100 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-500 block">{am ? 'የመስጫ እቅድዎ' : 'Your giving plan'}</span>
                  <span className="text-lg font-black text-slate-900">
                    {amount ? parseFloat(amount).toLocaleString() : '—'} {currency}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 text-[11px] font-bold">
                  <span className="badge-indigo !px-2 !py-1">{activeFrequency.label}</span>
                  <span className="badge-indigo !px-2 !py-1">{locations.find((l) => l.key === givingLocation)!.label}</span>
                </div>
              </div>

              {/* Bank Transfer */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
                <div className="space-y-1">
                  <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                    <Landmark className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                    {am ? '1. በባንክ ይለግሱ (በእጅ ብቻ)' : '1. Donate by Bank Transfer (Manual Only)'}
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed font-normal">
                    {am
                      ? 'የተመረጠውን የባንክ ሂሳብ ቁጥር ቀድተው ስጦታዎን ከባንክ መተግበሪያዎ ይላኩ።'
                      : 'Copy the account number of the bank you choose and send your gift from your bank app.'}
                  </p>
                </div>

                <div className="space-y-2.5">
                  {MINISTRY_ACCOUNTS.map((acc) => {
                    const isSelected = bank === acc.id;
                    return (
                      <div
                        key={acc.id}
                        onClick={() => setBank(acc.id as 'awash' | 'berhan')}
                        className={`bg-white border rounded-xl p-4 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                          isSelected ? 'border-indigo-500 ring-2 ring-indigo-500/20' : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 block">{acc.label}</span>
                          <span className="text-sm font-black text-slate-900 block font-mono break-all">{acc.account}</span>
                          <span className="text-xs text-slate-500 font-medium block truncate">{acc.name}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${isSelected ? 'border-indigo-600 bg-indigo-600' : 'border-slate-300'}`}>
                            {isSelected && <Check className="w-3 h-3 text-white" aria-hidden="true" />}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopy(acc.id, acc.account);
                            }}
                            className={`btn btn-sm min-h-[44px] rounded-xl ${copiedId === acc.id ? 'btn-success' : 'btn-secondary'}`}
                          >
                            {copiedId === acc.id ? (
                              <>
                                <Check className="w-4 h-4" aria-hidden="true" />
                                {am ? 'ተቀድቷል!' : 'Copied!'}
                              </>
                            ) : (
                              <>
                                <Copy className="w-4 h-4" aria-hidden="true" />
                                {am ? 'ቁጥሩን ቀዳ' : 'Copy Number'}
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Screenshot Upload */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
                <div className="space-y-1">
                  <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                    <ImagePlus className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                    {am ? '2. የልገሳ ስክሪንሾት ይስቀሉ' : '2. Upload Your Donation Screenshot'}
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed font-normal">
                    {am
                      ? 'ከለገሱ በኋላ የባንክ ማስረጃ ስክሪንሾትዎን ይስቀሉ።'
                      : 'After you send your donation, upload a screenshot of the transfer as proof.'}
                  </p>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  aria-label={am ? 'የልገሳ ስክሪንሾት ይስቀሉ' : 'Upload donation screenshot'}
                />

                {screenshot ? (
                  <div className="space-y-3">
                    <img
                      src={screenshot}
                      alt="Donation screenshot preview"
                      className="w-full max-h-56 object-contain rounded-xl border border-slate-200 bg-white"
                    />
<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="text-xs text-slate-500 font-medium truncate">{fileName}</span>
                      <button
                        type="button"
                        onClick={() => { setScreenshot(null); setFileName(''); }}
                        className="btn btn-xs min-h-[44px] bg-red-50 hover:bg-red-100 text-red-600"
                      >
                        {am ? 'አስወግድ' : 'Remove'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full border-2 border-dashed border-slate-300 rounded-xl py-8 text-center hover:border-indigo-400 hover:bg-indigo-50/40 transition-colors cursor-pointer"
                  >
                    <ImagePlus className="w-8 h-8 text-slate-300 mx-auto" aria-hidden="true" />
                    <span className="block text-sm font-bold text-slate-600 mt-2">{am ? 'ስክሪንሾት ይምረጡ' : 'Choose a screenshot'}</span>
                    <span className="block text-xs text-slate-400 font-normal mt-0.5">{am ? 'JPG, PNG' : 'JPG or PNG'}</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleDone}
                disabled={!screenshot}
                className="btn btn-lg btn-primary w-full rounded-xl whitespace-normal disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                {am ? 'ጨርሻለሁ — ለግሻለሁ፣ አባል ነኝ' : "Done — I've Donated & I'm a Member"}
              </button>
            </div>
          ) : (
            /* STEP 1: DETAILS FORM */
            <form onSubmit={handleSubmitForm} className="space-y-6">
              {/* Intro */}
              <div className="flex items-start gap-3 bg-indigo-50/70 border border-indigo-100 rounded-2xl p-4">
                <HandHeart className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-sm text-indigo-950 leading-relaxed font-normal">
                  {am
                    ? 'ኪዳኑን ለመቀላቀል ዝርዝሮችዎን ይሙሉ። ልገሳ በእጅ ነው — የባንክ ሂሳባችንን ቀድተው ስጦታዎን ይላኩ። ቡድናችን ይደውልልዎታል።'
                    : 'Join our Kingdom Partnership. Donations are manual — copy the bank account below, donate, and upload your screenshot. Our team will call you.'}
                </p>
              </div>

              {/* Member Type */}
              <div>
                <span className="label">{am ? 'የሚሰጡት በ:' : 'I am giving as:'}</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setMemberType('person')}
                    aria-pressed={memberType === 'person'}
                    className={segmentedClass(memberType === 'person')}
                  >
                    <span className="inline-flex items-center gap-2 justify-center w-full">
                      <User className="w-4 h-4" aria-hidden="true" />
                      {am ? 'ግለሰብ' : 'Person'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMemberType('organization')}
                    aria-pressed={memberType === 'organization'}
                    className={segmentedClass(memberType === 'organization')}
                  >
                    <span className="inline-flex items-center gap-2 justify-center w-full">
                      <Building2 className="w-4 h-4" aria-hidden="true" />
                      {am ? 'ድርጅት' : 'Organization'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Name & Phone */}
              <div className="space-y-4">
                <div>
                  <label htmlFor="member-name" className="label">
                    {memberType === 'organization'
                      ? am ? 'የድርጅት ስም' : 'Organization Name'
                      : am ? 'ሙሉ ስም' : 'Full Name'} *
                  </label>
                  <input
                    id="member-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={memberType === 'organization'
                      ? am ? 'ምሳሌ፡ አዲስ ንግድ PLC' : 'e.g. Addis Trading PLC'
                      : am ? 'ምሳሌ፡ ሳሙኤል ተድስሴ' : 'e.g. Samuel Tadesse'}
                    className="input"
                  />
                </div>

                <div>
                  <label htmlFor="member-phone" className="label">{am ? 'ስልክ ቁጥር' : 'Phone Number'} *</label>
                  <div className="flex gap-2">
                    <DialCodePicker value={phoneDial} onChange={setPhoneDial} am={am} />
                    <div className="relative flex-1 min-w-0">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                      <input
                        id="member-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={am ? '9 10 000 000' : '910 000 000'}
                        className="input pl-10"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Email (required) */}
              <div>
                <label htmlFor="member-email" className="label">
                  {am ? 'ኢሜይል አድራሻ' : 'Email Address'} *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    id="member-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="input pl-10"
                  />
                </div>
              </div>

              {/* Custom Amount (small currency filter above the input) */}
              <div>
                <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                  <span className="text-sm font-semibold text-slate-700">
                    {am ? 'ምን ያህል መስጠት ይፈልጋሉ?' : 'How much would you like to give?'}
                  </span>
                  <div className="inline-flex items-center bg-slate-100 rounded-full p-0.5 shrink-0" role="group" aria-label={am ? 'ምንዛሬ' : 'Currency'}>
                    <button
                      type="button"
                      onClick={() => setCurrency('ETB')}
                      aria-pressed={currency === 'ETB'}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                        currency === 'ETB'
                          ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                          : 'text-slate-500 hover:text-slate-700 border border-transparent'
                      }`}
                    >
                      {am ? 'ETB (ብር)' : 'ETB (Birr)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrency('USD')}
                      aria-pressed={currency === 'USD'}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                        currency === 'USD'
                          ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                          : 'text-slate-500 hover:text-slate-700 border border-transparent'
                      }`}
                    >
                      {am ? 'USD (አማራጭ)' : 'USD (Optional)'}
                    </button>
                  </div>
                </div>

                <div className="relative mt-2">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                    {currency === 'USD' ? '$' : 'ብር'}
                  </span>
                  <input
                    id="member-amount"
                    type="number"
                    min={1}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder={currency === 'USD' ? 'e.g. 50' : 'ምሳሌ፡ 5000'}
                    className="input pl-9"
                  />
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {quickAmounts.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setAmount(amt.toString())}
                      aria-pressed={amount === amt.toString()}
                      className={`btn btn-xs min-h-[44px] rounded-lg ${
                        amount === amt.toString()
                          ? 'bg-indigo-600 text-white border border-indigo-600'
                          : 'bg-white text-slate-600 border border-slate-300 hover:border-slate-400'
                      }`}
                    >
                      {currency === 'USD' ? `$${amt}` : `${amt.toLocaleString()} ብር`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Frequency */}
              <div>
                <span className="label">{am ? 'በምን ድግግሞሽ ይሰጣሉ?' : 'How often will you give?'}</span>
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                  {frequencies.map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setFrequency(f.key)}
                      aria-pressed={frequency === f.key}
                      className={segmentedClass(frequency === f.key)}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Giving Location */}
              <div>
                <span className="label">{am ? 'ከየት ነው የሚሰጡት?' : 'Where are you giving from?'}</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {locations.map((l) => (
                    <button
                      key={l.key}
                      type="button"
                      onClick={() => setGivingLocation(l.key)}
                      aria-pressed={givingLocation === l.key}
                      className={segmentedClass(givingLocation === l.key)}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>

              <button type="submit" className="btn btn-lg btn-primary w-full rounded-xl">
                {am ? 'ወደ ልገሳ ይቀጥሉ' : 'Continue to Donate'}
              </button>
            </form>
              )}
              </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 sm:px-8 py-3 border-t border-slate-100 bg-slate-50/60 flex items-center justify-center shrink-0">
          <p className="text-[11px] text-slate-400 font-medium">
            {am ? 'ቡድናችን ሁሉንም ጥያቄዎች በስልክ ያረጋግጣል።' : 'Our team confirms every request by phone.'}
          </p>
        </div>
      </motion.div>
    </div>
  );
}