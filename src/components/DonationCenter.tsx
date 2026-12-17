import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GoalType, Donation, PaymentProof } from '../types';
import { useLanguage } from '../LanguageContext';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';
import { readImageAsDataUrl } from '../imageUpload';
import {
  Heart, School, Coins, Copy, Check, ImagePlus, CheckCircle2,
  Landmark, ShieldCheck, AlertCircle
} from 'lucide-react';

interface DonationCenterProps {
  onAddDonation: (donation: Donation) => void;
  onSubmitProof: (proof: PaymentProof) => void;
  preFilledAmount?: number;
  preFilledGoal?: GoalType;
  preFilledReason?: string;
  onClearPreFill?: () => void;
}

const CURRENCIES = ['ETB', 'USD', 'EUR', 'CAD'] as const;
type Currency = (typeof CURRENCIES)[number];

const CURRENCY_PLACEHOLDER: Record<Currency, string> = {
  ETB: 'e.g. 2000',
  USD: 'e.g. 100',
  EUR: 'e.g. 90',
  CAD: 'e.g. 140',
};

const MINISTRY_ACCOUNTS = [
  {
    id: 'awash',
    icon: Landmark,
    label: 'Awash Bank',
    account: '013521609275000',
    name: 'Ethiopia Meshualkiya Full Gospel Believer Local Church',
    note: 'Send via Awash International mobile app.',
    amNote: 'በአዋሽ ኢንተርናሽናል ሞባይል መተግበሪያ ይላኩ።',
  },
  {
    id: 'berhan',
    icon: Landmark,
    label: 'Berhan Bank',
    account: '1600160000960',
    name: 'Ethiopia Meshualkiya Full Gospel Believer Local Church',
    note: 'Send via Berhan Bank mobile app.',
    amNote: 'በብርሃን ባንክ ሞባይል መተግበሪያ ይላኩ።',
  },
];

export default function DonationCenter({
  onSubmitProof,
  preFilledAmount,
  preFilledGoal,
  preFilledReason,
  onClearPreFill,
}: DonationCenterProps) {
  const { language } = useLanguage();
  const [selectedGoal, setSelectedGoal] = useState<GoalType>('children');
  const [customAmount, setCustomAmount] = useState<string>('');
  const [currency, setCurrency] = useState<Currency>('ETB');
  const [donorName, setDonorName] = useState('');
  const [donorMessage, setDonorMessage] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState(MINISTRY_ACCOUNTS[0].id);
  const [copied, setCopied] = useState(false);
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [amountError, setAmountError] = useState<string | null>(null);
  const [proofError, setProofError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  useLockBodyScroll(showSuccess);

  useEffect(() => {
    if (preFilledAmount) setCustomAmount(preFilledAmount.toString());
    if (preFilledGoal) setSelectedGoal(preFilledGoal);
    if (preFilledReason) setDonorMessage(`Sponsoring: ${preFilledReason}`);  }, [preFilledAmount, preFilledGoal, preFilledReason]);

  const activeAccount = MINISTRY_ACCOUNTS.find((a) => a.id === selectedAccount)!;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeAccount.account);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    if (proofError) setProofError(null);
    void readImageAsDataUrl(file).then((dataUrl) => {
      if (dataUrl) setScreenshot(dataUrl);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(customAmount);
    if (isNaN(amount) || amount <= 0) {
      setAmountError(language === 'am' ? 'እባክዎ ትክክለኛ የስጦታ መጠን ያስገቡ።' : 'Please enter a valid donation amount.');
      return;
    }
    setAmountError(null);
    if (!screenshot) {
      setProofError(language === 'am' ? 'እባክዎ የልገሳ ማስረጃ ስክሪንሾት ይስቀሉ።' : 'Please upload your donation proof screenshot.');
      return;
    }
    setProofError(null);

    const proof: PaymentProof = {
      id: `proof-${Date.now()}`,
      donorName: isAnonymous ? (language === 'am' ? 'ማንነት የማይገለጽ' : 'Anonymous') : donorName.trim() || (language === 'am' ? 'ጋላክሲ ወዳጅ' : 'Generous Friend'),
      amount,
      goal: selectedGoal,
      message: donorMessage.trim() || undefined,
      channel: activeAccount.label,
      currency,
      screenshot,
      timestamp: new Date().toISOString(),
      status: 'received',
    };

    onSubmitProof(proof);

    setDonorName('');
    setDonorMessage('');
    setIsAnonymous(false);
    setCustomAmount('');
    setScreenshot(null);
    setFileName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (onClearPreFill) onClearPreFill();
    setShowSuccess(true);
  };

  const goals: { id: GoalType; icon: typeof Heart; activeClass: string; label: string }[] = [
    {
      id: 'children',
      icon: Heart,
      activeClass: 'border-pink-500 bg-pink-50 text-pink-900',
      label: language === 'am' ? 'የህፃናት እና ቤተሰብ ድጋፍ' : 'Children & Family',
    },
    {
      id: 'school_build',
      icon: School,
      activeClass: 'border-indigo-500 bg-indigo-50 text-indigo-900',
      label: language === 'am' ? 'የመንግሥት ትምህርት ቤት እና ካምፕ' : 'Kingdom Academy & Camp',
    },
    {
      id: 'classroom_renovation',
      icon: Coins,
      activeClass: 'border-amber-500 bg-amber-50 text-amber-900',
      label: language === 'am' ? 'የክፍል እና መሳሪያዎች' : 'Classroom & Materials',
    },
  ];

  const stepLabel = 'block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2';
  const steps = language === 'am'
    ? ['ምድብ', 'መጠን', 'የባንክ ዝውውር', 'ማስረጃ']
    : ['Category', 'Amount', 'Bank transfer', 'Upload proof'];

  return (
    <section className="bg-slate-50/60 border-b border-slate-200/60">
      <div className="container-app pt-4 sm:pt-8 pb-10 sm:pb-14">

        <div className="text-center space-y-2 mb-5 sm:mb-7 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
            {language === 'am' ? 'የስጦታ መንገድ' : 'How to Give'}
          </h2>
          <p className="text-sm text-slate-500 font-medium max-w-2xl mx-auto">
            {language === 'am'
              ? 'ምድብ ይምረጡ፣ ወደ ኦፊሴላዊ የባንክ ሂሳባችን ይላኩ፣ ከዚያ ደረሰኙን ይስቀሉ።'
              : 'Pick a category, send to our official bank account, then upload your receipt.'}
          </p>
          <ol className="mt-4 grid grid-cols-4 gap-1.5 sm:gap-3" aria-label={language === 'am' ? 'የስጦታ ደረጃዎች' : 'Giving steps'}>
            {steps.map((step, i) => (
              <li key={step} className="flex flex-col items-center gap-1.5 text-center">
                <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-slate-900 text-white text-[11px] sm:text-xs font-black flex items-center justify-center tabular-nums">
                  {i + 1}
                </span>
                <span className="text-[10px] sm:text-xs font-bold text-slate-600 leading-tight">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="max-w-4xl mx-auto card rounded-3xl overflow-hidden">
          <form onSubmit={handleSubmit} className="p-4 sm:p-7 space-y-5 sm:space-y-6 text-left">

            {/* Step 1: Designation */}
            <div className="space-y-4">
              <span className={stepLabel}>1. {language === 'am' ? 'ምድብ' : 'Category'}</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
                {goals.map(({ id, icon: Icon, activeClass, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSelectedGoal(id)}
                    aria-pressed={selectedGoal === id}
                    className={`px-4 py-3 sm:p-5 rounded-xl border font-semibold flex flex-row sm:flex-col items-center justify-start sm:justify-center gap-3 sm:gap-2.5 transition-all min-h-[56px] sm:min-h-[88px] ${
                      selectedGoal === id ? activeClass + ' shadow-sm' : 'border-slate-200 text-slate-600 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <span className={`w-9 h-9 sm:w-auto sm:h-auto rounded-xl sm:rounded-none flex items-center justify-center shrink-0 ${selectedGoal === id ? 'bg-white/70 sm:bg-transparent' : 'bg-slate-100 sm:bg-transparent'}`}>
                      <Icon
                        className={`w-5 h-5 sm:w-6 sm:h-6 ${id === 'children' ? 'text-pink-500 fill-pink-500' : id === 'school_build' ? 'text-indigo-600' : 'text-amber-600'}`}
                        aria-hidden="true"
                      />
                    </span>
                    <span className="text-sm font-bold text-slate-900 text-left sm:text-center leading-snug">{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Amount & Donor details */}
            <div className="space-y-4">
              <span className={stepLabel}>2. {language === 'am' ? 'መጠንና ዝርዝር' : 'Amount & details'}</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 min-h-10">
                    <label htmlFor="give-amount" className="label !mb-0">{language === 'am' ? 'መጠን' : 'Amount'}</label>
                    <div
                      className="inline-flex items-center gap-0.5 p-0.5 rounded-full bg-slate-100 border border-slate-200"
                      role="group"
                      aria-label={language === 'am' ? 'ምንዛሬ' : 'Currency'}
                    >
                      {CURRENCIES.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setCurrency(c)}
                          aria-pressed={currency === c}
                          className={`h-9 min-w-9 px-2.5 sm:h-7 sm:min-w-0 rounded-full text-[11px] font-black transition-colors ${
                            currency === c ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    id="give-amount"
                    type="number"
                    min="1"
                    placeholder={CURRENCY_PLACEHOLDER[currency]}
                    value={customAmount}
                    onChange={(e) => {
                      setCustomAmount(e.target.value);
                      if (amountError) setAmountError(null);
                    }}
                    aria-invalid={!!amountError}
                    aria-describedby={amountError ? 'give-amount-error' : undefined}
                    className={amountError ? 'input !border-red-400 !ring-red-300' : 'input'}
                  />
                  {amountError && (
                    <p id="give-amount-error" role="alert" className="text-xs font-semibold text-red-600 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      {amountError}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center min-h-10">
                    <label htmlFor="give-name" className="label !mb-0">{language === 'am' ? 'ሙሉ ስም' : 'Full Name'}</label>
                  </div>
                  <input
                    id="give-name"
                    type="text"
                    placeholder={language === 'am' ? 'ለምሳሌ ራሄል ከበደ' : 'e.g. Rachel Kebede'}
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    disabled={isAnonymous}
                    className="input disabled:bg-slate-100 disabled:text-slate-400"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 cursor-pointer pt-1 min-h-[44px]">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => {
                    setIsAnonymous(e.target.checked);
                    if (e.target.checked) setDonorName('');
                  }}
                  className="rounded-md text-indigo-600 focus:ring-indigo-500 border-slate-300 w-5 h-5"
                />
                <span className="text-sm font-semibold text-slate-600">
                  {language === 'am' ? 'ስሜን ሳልገልጽ ልለግስ' : 'Give anonymously'}
                </span>
              </label>

              <div className="space-y-1.5 pt-2">
                <label htmlFor="give-message" className="label">{language === 'am' ? 'መልዕክት (አማራጭ)' : 'Encouragement Message (Optional)'}</label>
                <textarea
                  id="give-message"
                  placeholder={language === 'am' ? 'ለኢትዮጵያ ልጆች በእምነት እንቆማለን!' : 'e.g. Standing with Ethiopia children in faith!'}
                  value={donorMessage}
                  onChange={(e) => setDonorMessage(e.target.value)}
                  rows={2}
                  className="textarea"
                />
              </div>
            </div>

            {/* Step 3: Ministry accounts & manual payment */}
            <div className="space-y-4">
              <span className={stepLabel}>3. {language === 'am' ? 'የባንክ ዝውውር' : 'Bank transfer'}</span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
                {MINISTRY_ACCOUNTS.map((acc) => {
                  const Icon = acc.icon;
                  const active = selectedAccount === acc.id;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => setSelectedAccount(acc.id)}
                      aria-pressed={active}
                      className={`p-3.5 rounded-xl border text-left transition-all flex items-start gap-3 sm:flex-col sm:gap-2 ${
                        active ? 'border-indigo-500 bg-indigo-50/40 shadow-sm' : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${active ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-400'}`}>
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-slate-800 leading-tight">{acc.label}</p>
                        <p className="text-xs text-slate-400 font-medium mt-0.5">{language === 'am' ? acc.amNote : acc.note}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Selected account copy box */}
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-700">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                    {activeAccount.label}
                  </span>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    {language === 'am' ? 'የቤተ ክርስቲያን ኦፊሴላዊ ቁጥር' : 'Official Church Account'}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl bg-white border border-slate-200 p-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {language === 'am' ? 'መለያ / ቁጥር' : 'Account / Number'}
                    </p>
                    <p className="text-lg font-extrabold text-slate-900 break-all">{activeAccount.account}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="btn btn-secondary shrink-0 !rounded-full !px-5"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                        {language === 'am' ? 'ተቀድቷል!' : 'Copied!'}
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        {language === 'am' ? 'ቁጥሩን ቅዳ' : 'Copy'}
                      </>
                    )}
                  </button>
                </div>

                <div className="text-sm text-slate-600">
                  <span className="font-bold text-slate-800">{language === 'am' ? 'የባለፓምፕ ስም' : 'Account Name'}:</span> {activeAccount.name}
                </div>

                <p className="text-xs text-slate-500">
                  {language === 'am'
                    ? 'ገንዘቡን ወደዚህ ሂሳብ ይላኩ፣ ከዚያ ስክሪንሾቱን ከታች ይስቀሉ።'
                    : 'Send to this account, then upload the screenshot below.'}
                </p>
              </div>
            </div>

            {/* Step 4: Upload proof */}
            <div className="space-y-4">
              <span className={stepLabel}>4. {language === 'am' ? 'ማስረጃ ይስቀሉ (ያስፈልጋል)' : 'Upload proof (required)'}</span>
              <p className="text-xs font-semibold text-amber-700">
                {language === 'am'
                  ? 'የውል ማረጋገጫ ስክሪንሾት ያስፈልጋል።'
                  : 'Required to verify your transfer.'}
              </p>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-invalid={!!proofError}
                className={`w-full rounded-2xl border-2 border-dashed bg-white transition-all p-6 text-center ${
                  proofError ? 'border-red-400 bg-red-50/40' : 'border-slate-300 hover:border-indigo-400 hover:bg-indigo-50/40'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                {screenshot ? (
                  <div className="flex items-center justify-center gap-4 flex-wrap">
                    <img src={screenshot} alt="Donation proof preview" className="h-20 w-20 object-cover rounded-xl border border-slate-200 shrink-0" />
                    <div className="text-left">
                      <p className="text-sm font-bold text-emerald-600 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" /> {language === 'am' ? 'ስክሪንሾት ተያይዟል' : 'Screenshot attached'}
                      </p>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">{fileName}</p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setScreenshot(null);
                          setFileName('');
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="text-xs font-bold text-red-500 hover:text-red-700 mt-1"
                      >
                        {language === 'am' ? 'አስወግድ' : 'Remove'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-3">
                    <ImagePlus className="w-8 h-8 text-slate-400" aria-hidden="true" />
                    <div className="text-left">
                      <p className="text-sm font-bold text-slate-700">
                        {language === 'am' ? 'የልገሳ ማስረጃ ይስቀሉ' : 'Click to upload your screenshot'}
                      </p>
                      <p className="text-xs text-slate-400 font-medium mt-0.5">
                        {language === 'am' ? 'ደረሰኝ ወይም ስክሪንሾት ያያይዙ' : 'PNG/JPG of your mobile bank receipt'}
                      </p>
                    </div>
                  </div>
                )}
              </button>
              {proofError && (
                <p role="alert" className="text-xs font-semibold text-red-600 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {proofError}
                </p>
              )}
            </div>

            {/* Submit */}
            <button type="submit" className="btn btn-lg btn-primary w-full rounded-full" id="btn-submit-seed">
              {language === 'am'
                ? 'የስጦታ ማስረጃ ያስገቡ'
                : 'Submit Donation Proof'}
            </button>
          </form>
        </div>
      </div>

      {/* Success Modal */}
      <AnimatePresence>
        {showSuccess && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="card max-w-md w-full p-5 sm:p-8 text-center shadow-pop relative overflow-hidden max-h-[90dvh] overflow-y-auto my-auto"
              role="alertdialog"
              aria-label={language === 'am' ? 'የልገሳ ማስረጃ ቀርቧል' : 'Donation proof submitted'}
            >
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-emerald-600" aria-hidden="true" />
              </div>
              <h3 className="text-2xl font-extrabold text-slate-900">
                {language === 'am' ? 'እናመሰግናለን! ማስረጃ ቀርቧል' : 'Thank you! Proof submitted'}
              </h3>
              <p className="text-sm text-slate-500 font-semibold mt-2">
                {language === 'am'
                  ? 'የፋይናንስ ቢሮው ማስረጃዎን በቅርቡ ያረጋግጣል።'
                  : 'Our finance office will verify your screenshot shortly.'}
              </p>
              <button
                onClick={() => setShowSuccess(false)}
                className="btn btn-lg w-full mt-6 bg-slate-900 text-white hover:bg-slate-800 rounded-full"
              >
                {language === 'am' ? 'ተረድቻለሁ' : 'Got it'}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
