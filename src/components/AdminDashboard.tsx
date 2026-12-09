import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Donation, ChildProfile, PaymentProof, MembershipRequest, GoalType, PrayerPost, Expense } from '../types';
import { useLanguage } from '../LanguageContext';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';
import { CLASS_GROUPS, classGroupOf } from '../ageGroups';
import { MemoryPhotoItem, getMemories, addMemory, removeMemory, subscribe, togglePin, toggleBillboard } from '../memoryStore';
import {
  ShieldCheck, Settings, Users,
  Trash2, Plus, Edit2, LogOut, Save,
  Heart, School, Search, CheckCircle2, KeyRound,
  Camera, Globe, Home,
  Baby, ScrollText, PhoneCall, Music2, Armchair,
  Utensils, Stethoscope, Church, Shield, Image as ImageIcon, Eye, Video,
  Download, MapPin, X, Pin, PinOff, Tv, Crop as CropIcon, Info, Navigation, Flame,
  Wallet, ReceiptText, MinusCircle
} from 'lucide-react';
import { ethiopiaKidsLearning, ethiopiaKidsMeals, ethiopiaKidsChoir, 
christianSchoolImg, CHURCH_PLUS_CODE, CHURCH_MAPS_URL } from '../data';
interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  // Global States to manage/control
  totalRaised: number;
  onUpdateTotalRaised: (newTotal: number) => void;
  donorCount: number;
  onUpdateDonorCount: (newCount: number) => void;
  donations: Donation[];
  onAddDonation: (donation: Donation) => void;
  onDeleteDonation: (id: string) => void;
  // Children Management
  childrenList?: ChildProfile[];
  onAddChild?: (newChild: ChildProfile) => void;
  onUpdateChild?: (updatedChild: ChildProfile) => void;
  onDeleteChild?: (id: string) => void;
  // Payment Proofs (manual bank transfer)
  paymentProofs?: PaymentProof[];
  onUpdatePaymentProof?: (proof: PaymentProof) => void;
  onDeletePaymentProof?: (id: string) => void;
  onMarkProofsCounted?: (ids: string[]) => void;
  // Expenses — subtracted from the Total Raised balance
  expenses?: Expense[];
  onAddExpense?: (expense: Expense) => void;
  onDeleteExpense?: (id: string) => void;
  // Membership requests (Become a Member form)
  membershipRequests?: MembershipRequest[];
  onUpdateMembershipRequest?: (request: MembershipRequest) => void;
  onDeleteMembershipRequest?: (id: string) => void;
  // Prayer Wall posts
  prayers?: PrayerPost[];
  onUpdatePrayer?: (prayer: PrayerPost) => void;
  onDeletePrayer?: (id: string) => void;
  // Navigation callback
  onNavigateTab?: (tab: string) => void;
}


/* ------------------------------------------------------------------ */
/* Proof / screenshot row model shared by the merged Overview screenshots */
/* ------------------------------------------------------------------ */
interface ProofRowData {
  id: string;
  name: string;
  kind: 'Donation' | 'Membership' | 'Member' | 'Request';
  statusLabel: string;
  statusOk: boolean;
  counted?: boolean;
  amountLine: string;
  categoryLine: string;
  bankLine: string;
  addressLine: string;
  dateLine: string;
  screenshot?: string;
  extraLine?: string;
}

/* Detail popup shown when the admin clicks a donor / member */
interface DetailViewerData {
  title: string;
  screenshot?: string;
  fields: { label: string; value: string }[];
}

function moneyLabel(amount: number, currency?: string): string {
  const value = amount.toLocaleString();
  if (currency === 'USD') return `$${value}`;
  if (currency === 'EUR') return `€${value}`;
  if (currency === 'CAD') return `CA$${value}`;
  return `${value} ${currency || 'ETB'}`;
}

function goalLabel(g: GoalType): string {
  return g === 'children'
    ? 'Category 1 • Children Support'
    : g === 'school_build'
      ? 'Category 2 • School Build'
      : g === 'classroom_renovation'
        ? 'Category 3 • Classroom Renovation'
        : 'Category 4 • Sunday School';
}

/* One card for a screenshot-backed payment / membership row */
function ProofRowCard({
  row,
  onOpen,
  onVerify,
  onAddToTotal,
  onContact,
  onDelete
}: {
  row: ProofRowData;
  onOpen?: (row: ProofRowData) => void;
  onVerify?: () => void;
  onAddToTotal?: () => void;
  onContact?: () => void;
  onDelete?: () => void;
}) {
  const kindBadge =
    row.kind === 'Donation'
      ? 'bg-indigo-100 text-indigo-700'
      : row.kind === 'Membership' || row.kind === 'Request'
      ? 'bg-violet-100 text-violet-700'
      : row.kind === 'Member'
      ? 'bg-emerald-100 text-emerald-700'
      : 'bg-amber-100 text-amber-800';

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 grid grid-cols-1 md:grid-cols-[auto_1fr_auto] gap-4 items-start">
      {/* Clickable screenshot thumbnail */}
      <button
        type="button"
        disabled={!row.screenshot || !onOpen}
        onClick={() => row.screenshot && onOpen?.(row)}
        className={`relative h-24 w-24 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0 flex items-center justify-center ${row.screenshot && onOpen ? 'cursor-pointer hover:ring-2 hover:ring-indigo-400 transition' : 'cursor-default opacity-80'}`}
        title={row.screenshot ? 'Click to view screenshot' : 'No screenshot uploaded'}
      >
        {row.screenshot ? (
          <img src={row.screenshot} alt={`${row.name} screenshot`} className="h-full w-full object-cover" />
        ) : (
          <ImageIcon className="w-7 h-7 text-slate-300" aria-hidden="true" />
        )}
      </button>

      {/* Donor details */}
      <div className="min-w-0 space-y-1">
        <div className="flex items-center gap-2 flex-wrap">
          {onOpen ? (
            <button
              type="button"
              onClick={() => onOpen(row)}
              className="font-bold text-slate-900 hover:text-indigo-700 hover:underline text-left cursor-pointer"
              title="Click for full details & screenshot"
            >
              {row.name}
            </button>
          ) : (
            <span className="font-bold text-slate-900">{row.name}</span>
          )}
          <span className={`badge !px-2 !py-0.5 text-[11px] ${kindBadge}`}>{row.kind}</span>
          <span className={`badge !px-2 !py-0.5 text-[11px] ${row.statusOk ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{row.statusLabel}</span>
        </div>
        <p className="text-sm font-black text-indigo-600">{row.amountLine}</p>
        {row.extraLine && (
          <p className="text-xs font-semibold text-slate-700 break-words">{row.extraLine}</p>
        )}
        <p className="text-xs text-slate-600 flex items-center gap-1">
          <MapPin className="w-3 h-3 text-slate-400 shrink-0" aria-hidden="true" />
          <span className="font-semibold text-slate-700">Location:</span> {row.addressLine}
        </p>
        <p className="text-xs text-slate-500">
          {row.categoryLine} • {row.bankLine}
        </p>
        <p className="text-xs text-slate-400">{row.dateLine}</p>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2 justify-start md:justify-end md:flex-col md:min-w-[150px]">
        <button
          type="button"
          disabled={!row.screenshot || !onOpen}
          onClick={() => row.screenshot && onOpen?.(row)}
          className="btn btn-xs min-h-11 bg-slate-900 hover:bg-slate-800 text-white"
        >
          <Eye className="w-3.5 h-3.5" aria-hidden="true" /> View Screenshot
        </button>
        {row.screenshot && (
          <button
            type="button"
            onClick={() => {
              const dataUrl = row.screenshot as string;
              const img = new Image();
              img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.naturalWidth;
                canvas.height = img.naturalHeight;
                const ctx = canvas.getContext('2d');
                if (!ctx) return;
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0);
                const a = document.createElement('a');
                a.href = canvas.toDataURL('image/jpeg', 0.92);
                a.download = `${row.name.replace(/[^a-zA-Z0-9]+/g, '_')}_screenshot.jpg`;
                document.body.appendChild(a);
                a.click();
                a.remove();
              };
              img.src = dataUrl;
            }}
            className="btn btn-xs min-h-11 bg-slate-100 hover:bg-slate-200 text-slate-700"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" /> Download JPG
          </button>
        )}
        {row.kind === 'Donation' && !row.statusOk && onVerify && (
          <button type="button" onClick={onVerify} className="btn btn-xs min-h-11 bg-emerald-600 hover:bg-emerald-700 text-white">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> Mark Verified
          </button>
        )}
        {row.kind === 'Donation' && row.statusOk && row.counted && (
          <span className="btn btn-xs min-h-11 bg-emerald-50 text-emerald-700 cursor-default">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> Added to Total
          </span>
        )}
        {row.kind === 'Donation' && row.statusOk && !row.counted && onAddToTotal && (
          <button type="button" onClick={onAddToTotal} className="btn btn-xs min-h-11 bg-indigo-600 hover:bg-indigo-700 text-white">
            <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Add to Total
          </button>
        )}
        {(row.kind === 'Membership' || row.kind === 'Request') && !row.statusOk && onContact && (
          <button type="button" onClick={onContact} className="btn btn-xs min-h-11 bg-emerald-600 hover:bg-emerald-700 text-white">
            <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" /> Mark Contacted
          </button>
        )}
        {onDelete && (
          <button type="button" onClick={onDelete} className="btn btn-xs min-h-11 bg-red-50 hover:bg-red-100 text-red-600">
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Delete
          </button>
        )}
      </div>
    </div>
  );
}

export default function AdminDashboard({
  isOpen,
  onClose,
  totalRaised,
  onUpdateTotalRaised,
  donorCount,
  onUpdateDonorCount,
  donations = [],
  onAddDonation,
  onDeleteDonation,
  childrenList = [],
  onAddChild,
  onUpdateChild,
  onDeleteChild,
  paymentProofs = [],
  onUpdatePaymentProof,
  onDeletePaymentProof,
  onMarkProofsCounted,
  expenses = [],
  onAddExpense,
  onDeleteExpense,
  membershipRequests = [],
  onUpdateMembershipRequest,
  onDeleteMembershipRequest,
  prayers = [],
  onUpdatePrayer,
  onDeletePrayer,
  onNavigateTab
}: AdminDashboardProps) {
  const { language } = useLanguage();
  const am = language === 'am';

  // Active Tab
  type TabType = 'overview' | 'donations' | 'expenses' | 'children' | 'memories' | 'members' | 'settings';
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  // Overview / Home Banner state
  const [editTotalInput, setEditTotalInput] = useState<string>(totalRaised.toString());
  const [editDonorInput, setEditDonorInput] = useState<string>(donorCount.toString());
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');
  const [showExactEditor, setShowExactEditor] = useState(false);
  // Expense form state
  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseCategory, setExpenseCategory] = useState('Program');
  const [expenseNote, setExpenseNote] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [detailViewer, setDetailViewer] = useState<DetailViewerData | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  useLockBodyScroll(isOpen);

  const showFeedback = (msg: string) => {
    setFeedbackMsg(msg);
    window.setTimeout(() => setFeedbackMsg(null), 3500);
  };

  // Keep the exact-total inputs in sync with the live counters
  useEffect(() => {
    setEditTotalInput(totalRaised.toString());
    setEditDonorInput(donorCount.toString());
  }, [totalRaised, donorCount]);

  // Children Management Form State
  const [childSearch, setChildSearch] = useState('');
  // Prayer Wall editing
  const [editingPrayerId, setEditingPrayerId] = useState<string | null>(null);
  const [prayerDraft, setPrayerDraft] = useState({ author: '', location: '', message: '' });
  const [isAddingChild, setIsAddingChild] = useState(false);
  const [editingChildId, setEditingChildId] = useState<string | null>(null);
  const [newChildName, setNewChildName] = useState('');
  const [newChildAge, setNewChildAge] = useState('8');
  const [newChildGrade, setNewChildGrade] = useState('Grade 3');
  const [newChildDream, setNewChildDream] = useState('');
  const [newChildVerse, setNewChildVerse] = useState('');
  const [newChildHobby, setNewChildHobby] = useState('Singing & Reading');
  const [newChildStory, setNewChildStory] = useState('');
  const [newChildPhotoUrl, setNewChildPhotoUrl] = useState('');

  // Child photo crop tool — lets the admin frame the picture like a social-media
  // square profile (same 1:1 shape used on the Our Children page).
  const [cropSrc, setCropSrc] = useState('');
  const [cropZoom, setCropZoom] = useState(1);
  const [cropDrag, setCropDrag] = useState({ x: 0, y: 0 });
  const [cropImgSize, setCropImgSize] = useState({ w: 1, h: 1 });
  const [cropDragState, setCropDragState] = useState(false);
  const [cropPointerId, setCropPointerId] = useState<number | null>(null);
  const [cropLastPos, setCropLastPos] = useState({ x: 0, y: 0 });
  const CROP_VIEW = 260;
  const CROP_OUT = 512;

  // Memories / Gallery Management State
  const [photos, setPhotos] = useState<MemoryPhotoItem[]>(() => getMemories());

  useEffect(() => {
    return subscribe(() => {
      setPhotos(getMemories());
    });
  }, []);
  const [isAddingPhoto, setIsAddingPhoto] = useState(false);
  const [newPhotoTitle, setNewPhotoTitle] = useState('');
  const [newPhotoCategory, setNewPhotoCategory] = useState<'Class Learning' | 'Events' | 'Summer Camp'>('Class Learning');
  const [newPhotoDate, setNewPhotoDate] = useState('Current Term');
  const [newPhotoPhotographer, setNewPhotoPhotographer] = useState('Sunday School Media Team');
  const [newPhotoDesc, setNewPhotoDesc] = useState('');
  const [newPhotoImage, setNewPhotoImage] = useState('');
  const [newPhotoVideo, setNewPhotoVideo] = useState('');

  // Search terms
  const [donationSearch, setDonationSearch] = useState('');
  const [memberSearch, setMemberSearch] = useState('');

  useEffect(() => {
    if (!cropSrc) return;
    const img = new Image();
    img.onload = () => setCropImgSize({ w: Math.max(1, img.naturalWidth), h: Math.max(1, img.naturalHeight) });
    img.onerror = () => setCropImgSize({ w: 1, h: 1 });
    img.src = cropSrc;
  }, [cropSrc]);

  if (!isOpen) return null;

  const handleSaveTotals = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedTotal = parseFloat(editTotalInput);
    const parsedDonors = parseInt(editDonorInput, 10);

    if (!isNaN(parsedTotal) && parsedTotal >= 0) {
      onUpdateTotalRaised(parsedTotal);
    }
    if (!isNaN(parsedDonors) && parsedDonors >= 0) {
      onUpdateDonorCount(parsedDonors);
    }

    setShowExactEditor(false);
    setSaveSuccessMsg('Exact home page totals saved — live on the site now!');
    setTimeout(() => setSaveSuccessMsg(''), 3500);
  };

  const totalExpenses = expenses.reduce((sum, exp) => sum + (Number(exp.amount) || 0), 0);

  const handleAddExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(expenseAmount);
    if (!expenseTitle.trim()) {
      showFeedback(am ? 'የወጪውን ርዕስ ያስገቡ።' : 'Please enter an expense title.');
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      showFeedback(am ? 'ትክክለኛ የወጪ መጠን ያስገቡ።' : 'Please enter a valid expense amount.');
      return;
    }
    const expense: Expense = {
      id: `exp-${Date.now()}`,
      title: expenseTitle.trim(),
      amount,
      category: expenseCategory,
      note: expenseNote.trim() || undefined,
      timestamp: new Date().toISOString(),
    };
    onAddExpense?.(expense);
    setExpenseTitle('');
    setExpenseAmount('');
    setExpenseNote('');
    showFeedback(
      am
        ? `ወጪ ተመዝግቧል — $${amount.toLocaleString()} ከጠቅላላው ተቀናሽ ሆኗል።`
        : `Expense recorded — $${amount.toLocaleString()} deducted from Total Raised.`
    );
  };

  const handleDeleteExpenseClick = (expense: Expense) => {
    if (!window.confirm(
      am
        ? `«${expense.title}» የሚለውን ወጪ ያጥፉ? $${expense.amount.toLocaleString()} ወደ ጠቅላላው ይመለሳል።`
        : `Delete the expense “${expense.title}”? $${expense.amount.toLocaleString()} will be added back to Total Raised.`
    )) return;
    onDeleteExpense?.(expense.id);
    showFeedback(
      am
        ? `ወጪ ተሰርዟል — $${expense.amount.toLocaleString()} ወደ ጠቅላላው ተመልሷል።`
        : `Expense deleted — $${expense.amount.toLocaleString()} restored to Total Raised.`
    );
  };

  const startPrayerEdit = (prayer: PrayerPost) => {
    setEditingPrayerId(prayer.id);
    setPrayerDraft({ author: prayer.author, location: prayer.location, message: prayer.message });
  };

  const savePrayerEdit = (prayer: PrayerPost) => {
    const message = prayerDraft.message.trim();
    if (!message) {
      showFeedback('The prayer message cannot be empty.');
      return;
    }
    onUpdatePrayer?.({
      ...prayer,
      author: prayerDraft.author.trim() || prayer.author,
      location: prayerDraft.location.trim() || prayer.location,
      message,
    });
    setEditingPrayerId(null);
    showFeedback('Prayer updated — it is live on the home page now.');
  };

  const openMemberDetail = (req: MembershipRequest) => {
    setDetailViewer({
      title: req.name,
      screenshot: req.screenshot,
      fields: [
        { label: 'Type', value: req.memberType === 'organization' ? 'Organization' : 'Person' },
        { label: 'Amount', value: `${req.amount.toLocaleString()} ${req.currency}` },
        { label: 'Plan', value: req.frequency === 'monthly' ? 'Monthly' : req.frequency === 'yearly' ? 'Yearly' : 'Every 3 Months' },
        { label: 'Location', value: req.givingLocation === 'ethiopia' ? 'In Ethiopia' : 'Foreign (Non-Ethiopian)' },
        { label: 'Phone', value: req.phone },
        ...(req.email ? [{ label: 'Email', value: req.email }] : []),
        { label: 'Bank', value: req.bank === 'berhan' ? 'Berhan' : 'Awash' },
        { label: 'Status', value: req.status === 'contacted' ? 'Contacted' : 'Pending — call this person' },
        { label: 'Submitted', value: new Date(req.timestamp).toLocaleString() }
      ]
    });
  };

  // Crop geometry: image always covers the square viewport in a "cover fit", then zoom
  // and drag (clamped so no empty edges) fine-tune the framing — like a social profile crop.
  const getCropGeom = () => {
    const fit = Math.max(CROP_VIEW / cropImgSize.w, CROP_VIEW / cropImgSize.h);
    const s = fit * cropZoom;
    const dispW = cropImgSize.w * s;
    const dispH = cropImgSize.h * s;
    const maxDX = Math.max(0, (dispW - CROP_VIEW) / 2);
    const maxDY = Math.max(0, (dispH - CROP_VIEW) / 2);
    return {
      s,
      dispW,
      dispH,
      dx: Math.max(-maxDX, Math.min(maxDX, cropDrag.x)),
      dy: Math.max(-maxDY, Math.min(maxDY, cropDrag.y)),
    };
  };

  const getCropStyle = (): React.CSSProperties => {
    if (!cropSrc) return {};
    const { s, dispW, dispH, dx, dy } = getCropGeom();
    return {
      position: 'absolute',
      left: (CROP_VIEW - dispW) / 2 + dx,
      top: (CROP_VIEW - dispH) / 2 + dy,
      width: dispW,
      height: dispH,
      maxWidth: 'none',
      maxHeight: 'none',
    };
  };

  const startCropDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    setCropDragState(true);
    setCropPointerId(e.pointerId);
    setCropLastPos({ x: e.clientX, y: e.clientY });
    try {
      (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    } catch {
      // capture is best-effort; dragging still works on pointermove
    }
  };

  const moveCropDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!cropDragState || cropPointerId !== e.pointerId) return;
    const dx = e.clientX - cropLastPos.x;
    const dy = e.clientY - cropLastPos.y;
    setCropDrag((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
    setCropLastPos({ x: e.clientX, y: e.clientY });
  };

  const endCropDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (cropPointerId !== e.pointerId) return;
    setCropDragState(false);
    setCropPointerId(null);
  };

  const openCropForPhoto = (src: string) => {
    setCropZoom(1);
    setCropDrag({ x: 0, y: 0 });
    setCropSrc(src);
  };

  const applyChildCrop = () => {
    if (!cropSrc) return;
    const { dispW, dispH, dx, dy } = getCropGeom();
    const canvas = document.createElement('canvas');
    canvas.width = CROP_OUT;
    canvas.height = CROP_OUT;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      if (!ctx) { setNewChildPhotoUrl(cropSrc); setCropSrc(''); return; }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, CROP_OUT, CROP_OUT);
      const k = CROP_OUT / CROP_VIEW;
      ctx.drawImage(img, (CROP_OUT - dispW * k) / 2 + dx * k, (CROP_OUT - dispH * k) / 2 + dy * k, dispW * k, dispH * k);
      setNewChildPhotoUrl(canvas.toDataURL('image/jpeg', 0.88));
      setCropSrc('');
      setCropZoom(1);
      setCropDrag({ x: 0, y: 0 });
    };
    img.onerror = () => { setNewChildPhotoUrl(cropSrc); setCropSrc(''); };
    img.src = cropSrc;
  };

  const handleChildPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      openCropForPhoto(String(reader.result || ''));
    };
    reader.readAsDataURL(file);
  };

  /* Donor list: ONLY payments that carry a screenshot. Anything without proof
     of transfer (including old sample gifts) is removed from this view. */
  const donorRows: { key: string; source: 'donation' | 'proof'; donation?: Donation; proof?: PaymentProof; row: ProofRowData; goal: GoalType; currency: 'USD' | 'ETB' | 'EUR' }[] = [];
  const usedProofs = new Set<string>();
  donations.forEach((d) => {
    const matched = paymentProofs.find(
      (p) => !usedProofs.has(p.id) && !!p.screenshot && p.amount === d.amount && p.goal === d.goal && (p.donorName === d.name || (d.isAnonymous && /anon/i.test(p.donorName)))
    );
    // No screenshot => no payment record in the admin list.
    if (!matched || !matched.screenshot) return;
    usedProofs.add(matched.id);
    const currency = d.paymentCurrency === 'ETB' || d.paymentCurrency === 'USD' || d.paymentCurrency === 'EUR' ? d.paymentCurrency : 'USD';
    const amountLabel = d.paymentCurrency === 'ETB'
      ? `${d.amount.toLocaleString()} ETB`
      : d.paymentCurrency === 'EUR'
      ? `€${d.amount.toLocaleString()}`
      : `$${d.amount.toLocaleString()}`;
    donorRows.push({
      key: `d-${d.id}`,
      source: 'donation',
      donation: d,
      proof: matched,
      goal: d.goal,
      currency,
      row: {
        id: `d-${d.id}`,
        name: d.isAnonymous ? 'Anonymous Donor' : d.name,
        kind: 'Donation',
        statusLabel: matched.status === 'verified' ? 'Verified ✓' : 'Pending',
        statusOk: matched.status === 'verified',
        counted: !!matched.countedInTotal,
        amountLine: amountLabel,
        categoryLine: goalLabel(d.goal),
        bankLine: d.paymentMethod ? `Via ${d.paymentMethod}` : 'Via website',
        addressLine: d.isAnonymous ? 'Anonymous giver — address not shared' : 'No street address captured for this gift',
        dateLine: new Date(d.timestamp).toLocaleString(),
        screenshot: matched.screenshot
      }
    });
  });
  paymentProofs.forEach((p) => {
    if (usedProofs.has(p.id) || !p.screenshot) return;
    donorRows.push({
      key: `p-${p.id}`,
      source: 'proof',
      proof: p,
      goal: p.goal,
      currency: 'ETB',
      row: {
        id: `p-${p.id}`,
        name: p.donorName,
        kind: 'Donation',
        statusLabel: p.status === 'verified' ? 'Verified ✓' : 'Pending',
        statusOk: p.status === 'verified',
        counted: !!p.countedInTotal,
        amountLine: moneyLabel(p.amount, p.currency),
        categoryLine: goalLabel(p.goal),
        bankLine: `Bank proof via ${p.channel}`,
        addressLine: 'Addis Ababa, Ethiopia (no street address captured)',
        dateLine: new Date(p.timestamp).toLocaleString(),
        screenshot: p.screenshot
      }
    });
  });

  const donorSearchTerm = (donationSearch || '').toLowerCase();
  const visibleDonorRows = donorRows.filter(
    (r) => !donorSearchTerm || r.row.name.toLowerCase().includes(donorSearchTerm) || r.row.amountLine.toLowerCase().includes(donorSearchTerm)
  );

  /* Members = Become-a-Member signups only — a donation screenshot is REQUIRED with every membership */
  const memberCards: { key: string; row: ProofRowData; req: MembershipRequest }[] = membershipRequests.map((req) => ({
    key: `req-${req.id}`,
    req,
    row: {
      id: req.id,
      name: req.name,
      kind: 'Request',
      statusLabel: !req.screenshot
        ? 'Missing Screenshot'
        : req.status === 'contacted'
        ? 'Contacted'
        : 'Pending',
      statusOk: !!req.screenshot && req.status === 'contacted',
      amountLine: `${req.amount.toLocaleString()} ${req.currency}`,
      categoryLine: `${req.memberType === 'organization' ? 'Organization' : 'Person'} • ${req.frequency === 'monthly' ? 'Monthly' : req.frequency === 'yearly' ? 'Yearly' : 'Every 3 Months'}`,
      bankLine: req.bank === 'berhan' ? 'Berhan Bank' : 'Awash Bank',
      addressLine: req.givingLocation === 'ethiopia' ? 'In Ethiopia' : 'Foreign (Non-Ethiopian)',
      dateLine: new Date(req.timestamp).toLocaleString(),
      screenshot: req.screenshot,
      extraLine: `Phone: ${req.phone}${req.email ? ` • Email: ${req.email}` : ''}`
    }
  }));

  const memberSearchTerm = (memberSearch || '').toLowerCase();
  const visibleMemberCards = memberCards.filter((c) => {
    if (!memberSearchTerm) return true;
    const hay = `${c.row.name} ${c.row.extraLine || ''} ${c.row.addressLine}`.toLowerCase();
    return hay.includes(memberSearchTerm);
  });

  const openDonorRowDetail = (entry: (typeof donorRows)[number]) => {
    const proofPending = entry.proof ? entry.proof.status !== 'verified' : false;
    setDetailViewer({
      title: entry.row.name,
      screenshot: entry.row.screenshot,
      fields: [
        { label: 'Donor', value: entry.donation && entry.donation.isAnonymous ? 'Anonymous' : entry.row.name === 'Anonymous' ? 'Anonymous' : 'Named donor' },
        { label: 'Amount', value: entry.row.amountLine },
        { label: 'Category', value: entry.row.categoryLine },
        { label: 'Method', value: entry.row.bankLine },
        { label: 'Screenshot', value: entry.row.screenshot ? 'Uploaded by donor — shown above' : 'No screenshot for this record' },
        { label: 'Status', value: entry.source === 'proof' ? (proofPending ? 'Pending — verify the screenshot below' : 'Verified ✓') : entry.row.statusLabel },
        ...((entry.donation?.message) ? [{ label: 'Note', value: entry.donation.message }] : []),
        ...((entry.proof?.message) ? [{ label: 'Donor note', value: entry.proof.message }] : []),
        { label: 'Date', value: entry.row.dateLine }
      ]
    });
  };

  const downloadProofAsJpg = (dataUrl: string, name: string) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/jpeg', 0.92);
      a.download = `${name.replace(/[^a-zA-Z0-9]+/g, '_')}_screenshot.jpg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    };
    img.src = dataUrl;
  };

  const copyTextToClipboard = (text: string, key: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch { /* ignore */ }
      ta.remove();
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleStartEditChild = (child: ChildProfile) => {
    setEditingChildId(child.id);
    setNewChildName(child.name || '');
    setNewChildAge((child.age || 8).toString());
    setNewChildGrade(child.grade || 'Grade 1');
    setNewChildDream(child.dream || '');
    setNewChildVerse(child.favoriteVerse || '');
    setNewChildHobby(child.hobby || 'Singing');
    setNewChildStory(child.story || '');
    setNewChildPhotoUrl(child.photoUrl || '');
    setIsAddingChild(true);
  };

  const handleSaveChildSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChildName.trim()) return;

    if (editingChildId) {
      if (onUpdateChild) {
        const updatedChild: ChildProfile = {
          id: editingChildId,
          name: newChildName.trim(),
          age: parseInt(newChildAge, 10) || 8,
          grade: newChildGrade.trim() || 'Grade 1',
          classCategory: (classGroupOf(parseInt(newChildAge, 10)) || CLASS_GROUPS[1]).label,
          dream: newChildDream.trim() || 'To become a godly leader and serve others',
          favoriteVerse: newChildVerse.trim(),
          hobby: newChildHobby.trim() || 'Singing hymns',
          story: newChildStory.trim() || 'Attends Sunday school faithfully.',
          avatarSeed: editingChildId,
          photoUrl: newChildPhotoUrl.trim() || undefined,
          sponsoredMonthly: false,
          needs: childrenList.find(c => c.id === editingChildId)?.needs ?? []
        };
        onUpdateChild(updatedChild);
        showFeedback(am ? `የ${updatedChild.name} መገለጫ ፎቶና ዝርዝሮች ተዘምነዋል!` : `Successfully updated profile photo & details for ${updatedChild.name}!`);
      }
    } else {
      if (onAddChild) {
        const newChild: ChildProfile = {
          id: `child-${Date.now()}`,
          name: newChildName.trim(),
          age: parseInt(newChildAge, 10) || 8,
          grade: newChildGrade.trim() || 'Grade 1',
          classCategory: (classGroupOf(parseInt(newChildAge, 10)) || CLASS_GROUPS[1]).label,
          dream: newChildDream.trim() || 'To become a godly doctor and serve the community',
          favoriteVerse: newChildVerse.trim(),
          hobby: newChildHobby.trim() || 'Singing hymns',
          story: newChildStory.trim() || 'Attends Sunday school faithfully and excels in Bible memorization.',
          avatarSeed: `child_${Date.now()}`,
          photoUrl: newChildPhotoUrl.trim() || undefined,
          sponsoredMonthly: false,
          needs: []
        };
        onAddChild(newChild);
        showFeedback(am ? `${newChild.name} ወደ ልጆች ምዝገባ ተጨምሯል!` : `Successfully registered ${newChild.name} into Our Children roster!`);
      }
    }

    // Reset Form State
    setEditingChildId(null);
    setNewChildName('');
    setNewChildDream('');
    setNewChildStory('');
    setNewChildPhotoUrl('');
    setIsAddingChild(false);
  };

  const handleAddPhotoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhotoTitle.trim()) return;
    if (!newPhotoImage) {
      showFeedback(am ? 'እባክዎ ለዚህ ትዝታ መጀመሪያ ፎቶ ይስቀሉ።' : 'Please upload a photo for this memory first.');
      return;
    }

    const newPhoto: MemoryPhotoItem = {
      id: `photo-${Date.now()}`,
      title: newPhotoTitle.trim(),
      category: newPhotoCategory,
      date: newPhotoDate.trim() || 'Current Term',
      photographer: newPhotoPhotographer.trim() || 'Sunday School Admin',
      description: newPhotoDesc.trim() || 'Church Sunday school memory photo.',
      image: newPhotoImage,
      video: newPhotoVideo.trim() || undefined
    };

    addMemory(newPhoto);
    setNewPhotoTitle('');
    setNewPhotoDesc('');
    setNewPhotoVideo('');
    setNewPhotoImage('');
    setIsAddingPhoto(false);
    showFeedback(am ? 'አዲስ የፎቶ ትዝታ ወደ ጋለሪ ተቀምጧል!' : 'New Photo Memory archived to Gallery!');
  };

  const handleMemoryPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const src = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        // Downscale so the gallery memory fits safely in browser storage
        const MAX = 1280;
        const scale = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) { setNewPhotoImage(src); return; }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setNewPhotoImage(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => setNewPhotoImage(src);
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const handleMemoryVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showFeedback(am ? 'እባክዎ ከ5 ሜባ በታች የሆነ ቪዲዮ ይምረጡ።' : 'Please choose a video under 5 MB so it can be saved in the browser storage.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setNewPhotoVideo(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const filteredDonations = (donations || []).filter(d => {
    if (!d) return false;
    const searchLower = (donationSearch || '').toLowerCase();
    const nameMatch = (d.name || '').toLowerCase().includes(searchLower);
    const msgMatch = (d.message || '').toLowerCase().includes(searchLower);
    const amtMatch = d.amount != null ? d.amount.toString().includes(donationSearch) : false;
    return nameMatch || msgMatch || amtMatch;
  });

  const filteredChildren = (childrenList || []).filter(c => {
    if (!c) return false;
    const searchLower = (childSearch || '').toLowerCase();
    return (c.name || '').toLowerCase().includes(searchLower) ||
           (c.dream || '').toLowerCase().includes(searchLower) ||
           (c.grade || '').toLowerCase().includes(searchLower);
  });

  const pendingProofs = paymentProofs.filter((p) => p.status !== 'verified').length;
  const uncountedVerifiedProofs = paymentProofs.filter(
    (p) => p.status === 'verified' && !p.countedInTotal && !!p.screenshot
  );
  const uncountedVerifiedTotal = uncountedVerifiedProofs.reduce(
    (sum, p) => sum + (Number(p.amount) || 0),
    0
  );

  // A verified screenshot is only ever ADDED to the running total when the
  // admin explicitly presses "+". This prevents double-counting and keeps a
  // clear audit trail of which screenshots have already been credited.
  const creditProofsToTotal = (proofs: PaymentProof[]) => {
    const ready = proofs.filter((p) => p.status === 'verified' && !p.countedInTotal && !!p.screenshot);
    if (ready.length === 0) {
      showFeedback(
        am
          ? 'ለመደመር የተረጋገጠ ስክሪንሾት የለም። መጀመሪያ ስክሪንሾቱን ያረጋግጡ።'
          : 'No verified screenshots are waiting to be added. Verify a screenshot first.'
      );
      return;
    }
    const credit = ready.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    const ok = window.confirm(
      am
        ? `$${credit.toLocaleString()} ወደ ጠቅላላው ይጨመር? አዲሱ ጠቅላላ $${(totalRaised + credit).toLocaleString()} ይሆናል።`
        : `Add $${credit.toLocaleString()} to Total Raised? The new total will be $${(totalRaised + credit).toLocaleString()}.`
    );
    if (!ok) return;
    onUpdateTotalRaised(totalRaised + credit);
    onMarkProofsCounted?.(ready.map((p) => p.id));
    showFeedback(
      am
        ? `$${credit.toLocaleString()} ተጨምሯል። አሁን ያለው ጠቅላላ $${(totalRaised + credit).toLocaleString()} ነው።`
        : `Added $${credit.toLocaleString()} to the total. The new total is $${(totalRaised + credit).toLocaleString()}.`
    );
  };

  const handleAddAllVerifiedToTotal = () => creditProofsToTotal(paymentProofs);

  const tabBtn = (tab: TabType) =>
    `btn btn-sm min-h-11 rounded-xl ${activeTab === tab ? 'btn-primary' : 'btn-secondary'}`;

  const headerInput = 'input input-sm';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-start justify-center p-3 sm:p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white w-full max-w-6xl rounded-[32px] shadow-2xl overflow-hidden border border-slate-100 my-auto text-left relative flex flex-col max-h-[92dvh]"
      >

        {/* Top Dark Header */}
        <div className="bg-slate-900 text-white px-4 sm:px-6 py-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500 flex items-center justify-center text-slate-950 shadow-md shrink-0">
              <ShieldCheck className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base lg:text-lg font-black text-white tracking-tight flex items-center gap-2 leading-tight">
                <span>{am ? 'የመሿለኪያ ማዕከላዊ የአስተዳዳሪ መቆጣጠሪያ ፓነል' : 'Meshualkia Central Admin Control Panel'}</span>
              </h3>
              <p className="text-[12px] text-slate-400 font-medium">
                {am ? 'የከፍተኛ ቁጥጥርና የጠቅላላ የገጽ አስተዳደር ሥርዓት (ሁሉም ገጾችና ሞጁሎች)' : 'Senior Oversight &amp; Overall Site Management System (All Pages &amp; Modules)'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-11 h-11 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label={am ? 'የአስተዳዳሪ ዳሽቦርዱን ዝጋ' : 'Close admin dashboard'}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Main Content Area */}
        <div className="p-4 sm:p-6 lg:p-8 overflow-y-auto space-y-6">

          {feedbackMsg && (
            <div role="status" className="flex items-start gap-2.5 rounded-xl bg-emerald-600 text-white px-4 py-3 text-sm font-bold shadow-lg">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              {feedbackMsg}
              <button
                onClick={() => setFeedbackMsg(null)}
                className="ml-auto -mr-1 w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/15 transition-colors"
                aria-label={am ? 'መልእክቱን ዝጋ' : 'Dismiss message'}
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* DASHBOARD VIEW — access is granted by the admin credentials entered
              on the portal sign-in, so no second login screen here. */}
          <div className="space-y-6">

              {/* Admin Management Navigation Tabs */}
              <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4">
                <button onClick={() => setActiveTab('overview')} className={tabBtn('overview')}>
                  <Home className="w-4 h-4" aria-hidden="true" /> {am ? 'አጠቃላይ እይታ' : 'Overview'}
                </button>
                <button onClick={() => setActiveTab('donations')} className={tabBtn('donations')}>
                  <ScrollText className="w-4 h-4" aria-hidden="true" /> {am ? 'ልገሳዎች' : 'Donations'} ({donorRows.length})
                </button>
                <button onClick={() => setActiveTab('expenses')} className={tabBtn('expenses')}>
                  <Wallet className="w-4 h-4" aria-hidden="true" /> {am ? 'ወጪዎች' : 'Expenses'} ({expenses.length})
                </button>
                <button onClick={() => setActiveTab('children')} className={tabBtn('children')}>
                  <Heart className="w-4 h-4" aria-hidden="true" /> {am ? 'ህፃናት' : 'Children'} ({childrenList.length})
                </button>
                <button onClick={() => setActiveTab('memories')} className={tabBtn('memories')}>
                  <Camera className="w-4 h-4" aria-hidden="true" /> {am ? 'ትዝታዎች' : 'Memories'} ({photos.length})
                </button>
                <button onClick={() => setActiveTab('members')} className={tabBtn('members')}>
                  <Users className="w-4 h-4" aria-hidden="true" /> {am ? 'አባላት' : 'Members'} ({membershipRequests.length})
                </button>
                <button onClick={() => setActiveTab('settings')} className={tabBtn('settings')}>
                  <Settings className="w-4 h-4" aria-hidden="true" /> {am ? 'ቅንብሮች' : 'Settings'}
                </button>
              </div>

              {/* TAB 1: OVERVIEW & HOME PAGE MANAGEMENT */}
              {activeTab === 'overview' && (
                <div className="space-y-6">

                  {/* Quick Stat Summary Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
                    <div className="card p-4 flex flex-col">
                      <span className="text-[11px] font-black uppercase text-slate-400 block">{am ? 'የተሰበሰበ ጠቅላላ' : 'Total Raised'}</span>
                      <span className="text-lg sm:text-xl font-black text-slate-900">${totalRaised.toLocaleString()} USD</span>
                      <button
                        type="button"
                        onClick={handleAddAllVerifiedToTotal}
                        disabled={uncountedVerifiedProofs.length === 0}
                        className="mt-2 inline-flex items-center gap-1.5 self-start rounded-lg bg-indigo-50 px-2.5 py-1.5 text-[11px] font-black text-indigo-700 hover:bg-indigo-100 transition-colors min-h-9 disabled:opacity-45 disabled:cursor-not-allowed"
                        title="Add every verified screenshot that has not yet been credited to the total"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        {uncountedVerifiedProofs.length > 0
                          ? `${am ? 'የተረጋገጠ ጨምር' : 'Add verified'} (+${uncountedVerifiedTotal.toLocaleString()})`
                          : am ? 'የተረጋገጠ የለም' : 'No verified to add'}
                      </button>
                    </div>
                    <div className="card p-4">
                      <span className="text-[11px] font-black uppercase text-slate-400 block">{am ? 'ጠቅላላ ለጋሾች' : 'Total Donors'}</span>
                      <span className="text-lg sm:text-xl font-black text-slate-900">{donorCount} {am ? 'ለጋሾች' : 'Donors'}</span>
                    </div>
                    <div className="card p-4">
                      <span className="text-[11px] font-black uppercase text-slate-400 block">{am ? 'የህፃናት ምዝገባ' : 'Children Roster'}</span>
                      <span className="text-lg sm:text-xl font-black text-slate-900">{childrenList.length} {am ? 'ልጆች' : 'Kids'}</span>
                    </div>
                    <div className="card p-4">
                      <span className="text-[11px] font-black uppercase text-slate-400 block">{am ? 'አባላት' : 'Members'}</span>
                      <span className="text-lg sm:text-xl font-black text-slate-900">{membershipRequests.length} {am ? 'አባላት' : 'Members'}</span>
                    </div>
                  </div>

                  {pendingProofs > 0 && (
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                          <ImageIcon className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-black text-amber-900">
                            {pendingProofs} {am ? 'ስክሪንሾት ለማረጋገጥ በመጠባበቅ ላይ' : `screenshot${pendingProofs === 1 ? '' : 's'} awaiting review`}
                          </p>
                          <p className="text-xs font-medium text-amber-800">
                            {am ? 'ስክሪንሾቱን ይክፈቱ፣ ያረጋግጡ፣ ከዚያ ጠቅላላውን በራስ-ሰር ያስሉ።' : 'Open the screenshot, verify it, then auto-calculate the total.'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('donations')}
                        className="btn btn-sm bg-amber-600 hover:bg-amber-700 text-white rounded-xl sm:ml-auto shrink-0"
                      >
                        <Eye className="w-4 h-4" aria-hidden="true" /> {am ? 'አሁን ተመልከት' : 'Review now'}
                      </button>
                    </div>
                  )}

                  <p className="text-xs text-slate-500 font-medium flex items-start gap-1.5">
                    <Info className="w-3.5 h-3.5 shrink-0 text-slate-400 mt-0.5" aria-hidden="true" />
                    <span>{am ? 'እነዚህ መቁጠሪያዎች' : 'These counters are'} <strong>{am ? 'በእጅ' : 'manual'}</strong>{am ? ' ናቸው። ስክሪንሾትን ካረጋገጡ በኋላ «+ የተረጋገጠ ጨምር» ይጫኑ፤ ወይም ትክክለኛውን ቁጥር ከታች ባለው አርታዒ ያስገቡ።' : ' — verify a screenshot, then press “+ Add verified” (or the + on a row) to credit it. You can also type an exact figure below.'}</span>
                  </p>

                  {/* Exact home page totals editor (replaces the old announcement-banner form) */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                    {!showExactEditor ? (
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                            <Edit2 className="w-5 h-5" aria-hidden="true" />
                          </div>
                          <div>
                            <p className="text-sm font-black text-slate-900">{am ? 'በመነሻ ገጽ ላይ የሚታየውን ትክክለኛ ጠቅላላ ያዘጋጁ' : 'Set the exact total shown on the home page'}</p>
                            <p className="text-xs text-slate-500 font-medium">
                              {am ? 'እውነተኛውን የተሰበሰበ ዘርና የለጋሾች ብዛት ይተይቡ — ወዲያውኑ የላይኛውን አሞሌና የመነሻ ቆጣሪዎችን ያዘምናል።' : 'Type the real Total Seed Raised &amp; donor count — it updates the top bar and home hero counters instantly.'}
                            </p>
                          </div>
                        </div>
                        <button onClick={() => setShowExactEditor(true)} className="btn btn-sm bg-slate-900 hover:bg-slate-800 text-white rounded-xl">
                          <Edit2 className="w-4 h-4" aria-hidden="true" /> {am ? 'ትክክለኛውን ጠቅላላ ያስገቡ' : 'Enter Exact Total'}
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleSaveTotals} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] items-end gap-3">
                        <div>
                          <label htmlFor="edit-total" className="label">{am ? 'የተሰበሰበ ዘር ($ USD) — ትክክለኛ መጠን' : 'Total Seed Raised ($ USD) — exact amount'}</label>
                          <input
                            id="edit-total"
                            type="number"
                            min="0"
                            value={editTotalInput}
                            onChange={(e) => setEditTotalInput(e.target.value)}
                            className="input"
                          />
                        </div>
                        <div>
                          <label htmlFor="edit-donors" className="label">{am ? 'ጠቅላላ የለጋሾች ብዛት' : 'Total Donors Count'}</label>
                          <input
                            id="edit-donors"
                            type="number"
                            min="0"
                            value={editDonorInput}
                            onChange={(e) => setEditDonorInput(e.target.value)}
                            className="input"
                          />
                        </div>
                        <div className="flex flex-wrap items-center gap-2 pb-0.5">
                          <button type="submit" className="btn btn-primary rounded-xl">
                            <Save className="w-4 h-4" aria-hidden="true" /> Save Exact Totals
                          </button>
                          <button type="button" onClick={() => setShowExactEditor(false)} className="btn btn-sm min-h-11 bg-slate-100 hover:bg-slate-200 text-slate-700">
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                    {saveSuccessMsg && (
                      <p className="text-xs font-bold text-emerald-600 mt-2 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> {saveSuccessMsg}
                      </p>
                    )}
                  </div>

                  {/* Prayer Wall posts — the same list shown on the home page */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                          <Flame className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-900">{am ? 'የጸሎት ቅንጥራ ገጽ' : 'Prayer Wall — Home Page'}</p>
                          <p className="text-xs text-slate-500 font-medium">
                            {am ? 'በመነሻ ገጹ ላይ የሚታዩትን ጸሎቶች ያስተካክሉ፣ ያስተካክሉ ወይም ይሰርዙ።' : 'Edit, feature or remove the prayer posts visitors see on the home page.'}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-[11px] font-black text-slate-500 bg-slate-100 rounded-full px-2.5 py-1 tabular-nums">
                        {prayers.length}
                      </span>
                    </div>

                    {prayers.length === 0 ? (
                      <p className="text-sm text-slate-500 font-medium py-4 text-center">
                        {am ? 'በመነሻ ገጹ ላይ ገና አስተልጥጥ ጸሎት የለም።' : 'No prayer posts on the home page yet.'}
                      </p>
                    ) : (
                      <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                        {prayers.map((p) => (
                          <div key={p.id} className="rounded-xl border border-slate-200 p-3 flex items-start gap-3">
                            <div className="min-w-0 flex-1 space-y-1">
                              {editingPrayerId === p.id ? (
                                <div className="space-y-2">
                                  <input
                                    type="text"
                                    value={prayerDraft.author}
                                    onChange={(e) => setPrayerDraft((d) => ({ ...d, author: e.target.value }))}
                                    placeholder="Author"
                                    className="input"
                                    aria-label="Prayer author"
                                  />
                                  <input
                                    type="text"
                                    value={prayerDraft.location}
                                    onChange={(e) => setPrayerDraft((d) => ({ ...d, location: e.target.value }))}
                                    placeholder="Location"
                                    className="input"
                                    aria-label="Prayer location"
                                  />
                                  <textarea
                                    rows={2}
                                    value={prayerDraft.message}
                                    onChange={(e) => setPrayerDraft((d) => ({ ...d, message: e.target.value }))}
                                    placeholder="Prayer message"
                                    className="textarea"
                                    aria-label="Prayer message"
                                  />
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => savePrayerEdit(p)}
                                      className="btn btn-sm btn-primary rounded-lg"
                                    >
                                      <Save className="w-3.5 h-3.5" aria-hidden="true" /> Save
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingPrayerId(null)}
                                      className="btn btn-sm min-h-11 bg-slate-100 hover:bg-slate-200 text-slate-700"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <p className="text-sm font-bold text-slate-900 truncate">{p.author}</p>
                                  <p className="text-xs text-slate-500 font-medium">
                                    {p.location} · {new Date(p.timestamp).toLocaleDateString()} · {p.likes} {am ? 'እይታ' : 'likes'}
                                  </p>
                                  <p className="text-sm text-slate-700 font-normal line-clamp-2">{p.message}</p>
                                </>
                              )}
                            </div>
                            {editingPrayerId !== p.id && (
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => startPrayerEdit(p)}
                                  className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center"
                                  aria-label={`Edit prayer by ${p.author}`}
                                >
                                  <Edit2 className="w-4 h-4" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeletePrayer?.(p.id)}
                                  className="w-9 h-9 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center"
                                  aria-label={`Delete prayer by ${p.author}`}
                                >
                                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>
              )}

              {/* TAB 2: OUR CHILDREN PAGE MANAGEMENT */}
              {activeTab === 'children' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="relative w-full sm:w-72">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" aria-hidden="true" />
                      <input
                        type="text"
                        value={childSearch}
                        onChange={(e) => setChildSearch(e.target.value)}
                        placeholder="Search child name, grade, or dream..."
                        className="input pl-9"
                      />
                    </div>

                    <button
                      onClick={() => setIsAddingChild(!isAddingChild)}
                      className="btn btn-pink"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      {isAddingChild ? 'Cancel Form' : 'Register New Child Profile'}
                    </button>
                  </div>

                  {/* Add / Edit Child Form */}
                  {isAddingChild && (
                    <form onSubmit={handleSaveChildSubmit} className="bg-pink-50/70 p-6 rounded-3xl border border-pink-200 space-y-4 text-sm font-medium shadow-sm">
                      <div className="flex items-center justify-between border-b border-pink-200 pb-3 gap-2">
                        <h4 className="text-sm font-black text-pink-900 flex items-center gap-2">
                          <Heart className="w-4 h-4 text-pink-600 fill-pink-500" aria-hidden="true" />
                          {editingChildId ? 'Edit Profile & Photo for Child' : 'Register New Child to Sunday School'}
                        </h4>
                        <button
                          type="button"
                          onClick={() => {
                            setIsAddingChild(false);
                            setEditingChildId(null);
                          }}
                          className="btn btn-sm min-h-11 btn-secondary text-pink-700 border-pink-200"
                        >
                          <X className="w-4 h-4" aria-hidden="true" /> Cancel
                        </button>
                      </div>

                      {/* Profile Photo Upload Section */}
                      <div className="bg-white p-4 rounded-2xl border border-pink-200 space-y-3">
                        <label className="block text-slate-800 font-bold text-sm flex items-center gap-2">
                          <Camera className="w-4 h-4 text-pink-600" aria-hidden="true" /> Child Profile Photo (Upload from Device)
                        </label>

                        <div className="flex flex-col sm:flex-row items-center gap-4">
                          {/* Live Preview Avatar */}
                          <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-pink-400 bg-slate-100 shrink-0 shadow-card flex items-center justify-center">
                            {newChildPhotoUrl ? (
                              <img src={newChildPhotoUrl} alt="Child Profile" className="w-full h-full object-cover" />
                            ) : (
                              <div className="text-center p-1">
                                <Baby className="w-8 h-8 text-pink-300 mx-auto" aria-hidden="true" />
                                <span className="text-[11px] text-slate-400 font-bold block">No Photo</span>
                              </div>
                            )}
                          </div>

                          <div className="flex-1 space-y-2 w-full">
                            <label className="flex items-center justify-center gap-2 w-full sm:w-auto border-2 border-dashed border-pink-300 rounded-xl px-4 py-3 bg-pink-50/50 text-pink-700 text-sm font-bold cursor-pointer hover:bg-pink-100/70 transition">
                              <Camera className="w-4 h-4" aria-hidden="true" />
                              {newChildPhotoUrl ? 'Choose a Different Photo' : 'Upload Child Photo (JPG / PNG)'}
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleChildPhotoUpload}
                              />
                            </label>
                            <p className="text-[11px] text-slate-400 font-medium">
                              Pick a photo from this device — it is saved with the child's profile. No URL and no AI photo needed.
                            </p>
                            {newChildPhotoUrl && !cropSrc && (
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => openCropForPhoto(newChildPhotoUrl)}
                                  className="btn btn-xs min-h-11 bg-indigo-100 hover:bg-indigo-200 text-indigo-700"
                                >
                                  <CropIcon className="w-3.5 h-3.5" aria-hidden="true" /> Re-adjust Photo
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setNewChildPhotoUrl('')}
                                  className="btn btn-xs min-h-11 bg-slate-200 hover:bg-slate-300 text-slate-700"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Remove Photo
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Square 1:1 Profile Crop Tool — same photo shape as the Our Children page */}
                        {cropSrc && (
                          <div className="bg-slate-900 rounded-2xl p-4 sm:p-5 space-y-4 border border-pink-300/60">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-white text-sm font-bold">Adjust Photo to Square Profile</span>
                              <span className="text-[11px] text-slate-400">Drag to move • slider to zoom</span>
                            </div>

                            <div className="flex flex-col sm:flex-row items-center gap-5">
                              <div
                                className="relative w-[260px] h-[260px] shrink-0 rounded-2xl overflow-hidden bg-slate-950 touch-none select-none cursor-grab active:cursor-grabbing"
                                onPointerDown={startCropDrag}
                                onPointerMove={moveCropDrag}
                                onPointerUp={endCropDrag}
                                onPointerCancel={endCropDrag}
                              >
                                <img src={cropSrc} alt="Crop preview" draggable={false} className="pointer-events-none absolute" style={getCropStyle()} />
                                <div className="absolute inset-0 rounded-2xl border-2 border-white/80 pointer-events-none" />
                                <div className="absolute top-0 bottom-0 left-1/2 w-px bg-white/35 pointer-events-none" aria-hidden="true" />
                                <div className="absolute left-0 right-0 top-1/2 h-px bg-white/35 pointer-events-none" aria-hidden="true" />
                              </div>

                              <div className="flex-1 w-full space-y-3">
                                <label className="block text-white text-xs font-bold">
                                  Zoom: <span className="text-pink-300">{cropZoom.toFixed(2)}x</span>
                                  <input
                                    type="range"
                                    min="100"
                                    max="350"
                                    step="1"
                                    value={Math.round(cropZoom * 100)}
                                    onChange={(e) => setCropZoom(Math.round(Number(e.target.value)) / 100)}
                                    className="w-full mt-2 accent-pink-500"
                                  />
                                </label>
                                <div className="flex flex-wrap gap-2">
                                  <button type="button" onClick={applyChildCrop} className="btn btn-pink">
                                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> Apply Crop &amp; Use Photo
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => { setCropZoom(1); setCropDrag({ x: 0, y: 0 }); }}
                                    className="btn btn-sm min-h-11 bg-slate-700 hover:bg-slate-600 text-white"
                                  >
                                    Reset
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setCropSrc('')}
                                    className="btn btn-sm min-h-11 bg-slate-800 hover:bg-slate-700 text-slate-300"
                                  >
                                    Cancel
                                  </button>
                                </div>
                                <p className="text-[11px] text-slate-400 leading-relaxed">
                                  The cropped square matches the exact 1:1 photo shape shown on the Our Children page — the face stays centered and is never cut off.
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label htmlFor="child-name" className="label">Child Name</label>
                          <input
                            id="child-name"
                            type="text" required
                            value={newChildName}
                            onChange={(e) => setNewChildName(e.target.value)}
                            placeholder="e.g. Bethlehem Abebe"
                            className="input"
                          />
                        </div>

                        <div>
                          <label htmlFor="child-age" className="label">Age</label>
                          <input
                            id="child-age"
                            type="number" required
                            value={newChildAge}
                            onChange={(e) => setNewChildAge(e.target.value)}
                            className="input"
                          />
                        </div>

                        <div>
                          <label htmlFor="child-grade" className="label">Grade Level</label>
                          <input
                            id="child-grade"
                            type="text" required
                            value={newChildGrade}
                            onChange={(e) => setNewChildGrade(e.target.value)}
                            placeholder="e.g. Grade 4"
                            className="input"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="child-category" className="label">Sunday School Class Group</label>
                          <div className="input font-semibold flex items-center gap-2 text-slate-700 min-h-11">
                            <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0" aria-hidden="true" />
                            {language === 'am'
                              ? (classGroupOf(parseInt(newChildAge, 10)) || CLASS_GROUPS[1]).labelAm
                              : (classGroupOf(parseInt(newChildAge, 10)) || CLASS_GROUPS[1]).label}
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1.5">
                            {language === 'am'
                              ? 'የክፍል ምድቡ በዕድሜ ነው የሚወሰነው እንጂ በትምህርት ክፍል አይደለም።'
                              : 'Auto-set from the child age — Sunday school groups are by age range, not school grade.'}
                          </p>
                        </div>

                        <div>
                          <label htmlFor="child-dream" className="label">Dream Profession</label>
                          <input
                            id="child-dream"
                            type="text"
                            value={newChildDream}
                            onChange={(e) => setNewChildDream(e.target.value)}
                            placeholder="e.g. Doctor with Godly Manners / Preacher"
                            className="input"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="child-verse" className="label">Favorite Bible Verse</label>
                        <input
                          id="child-verse"
                          type="text"
                          value={newChildVerse}
                          onChange={(e) => setNewChildVerse(e.target.value)}
                          placeholder="e.g. Jeremiah 29:11"
                          className="input"
                        />
                      </div>

                      <div>
                        <label htmlFor="child-hobby" className="label">Favorite Hobby &amp; Activities</label>
                        <textarea
                          id="child-hobby"
                          rows={2}
                          value={newChildHobby}
                          onChange={(e) => setNewChildHobby(e.target.value)}
                          placeholder="e.g. Singing in the choir, reading storybooks, playing football..."
                          className="textarea"
                        />
                      </div>

                      <div className="flex flex-col sm:flex-row sm:justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setIsAddingChild(false);
                            setEditingChildId(null);
                          }}
                          className="btn btn-secondary w-full sm:w-auto"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="btn btn-pink w-full sm:w-auto whitespace-normal"
                        >
                          <Save className="w-4 h-4" aria-hidden="true" />
                          {editingChildId ? 'Save Updated Profile & Photo' : 'Save Child Profile to Database'}
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Children List Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {filteredChildren.map((c) => {
                      const displayPhoto = c.photoUrl || ethiopiaKidsLearning;
                      return (
                        <div key={c.id} className="card card-hover p-4 flex flex-col justify-between space-y-3">
                          <div className="space-y-3">
                            <div className="flex items-center gap-3">
                              {/* Photo Avatar */}
                              <div className="w-14 h-14 rounded-2xl overflow-hidden bg-slate-200 shrink-0 border border-slate-300 shadow-card">
                                <img
                                  src={displayPhoto}
                                  alt={c.name}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = ethiopiaKidsLearning;
                                  }}
                                />
                              </div>

                              <div className="flex-1 min-w-0">
                                <h5 className="font-black text-sm text-slate-900 truncate">{c.name}</h5>
                                <span className="badge-pink mt-0.5 !px-2 !py-0.5">
                                  {c.grade} • Age {c.age}
                                </span>
                              </div>
                            </div>

                            <p className="text-sm text-slate-600 font-medium leading-relaxed">
                              <strong>Dream:</strong> {c.dream}
                            </p>

                            {c.favoriteVerse?.trim() && (
                              <p className="text-[12px] text-slate-500 italic">
                                &quot;{c.favoriteVerse}&quot;
                              </p>
                            )}

                            <p className="text-[12px] text-slate-500 font-medium line-clamp-2">
                              {c.hobby?.trim()}
                            </p>
                          </div>

                          <div className="pt-3 border-t border-slate-200 flex flex-wrap justify-between items-center gap-2">
                            <span className="text-[11px] text-slate-500 font-bold truncate max-w-[120px]">{classGroupOf(c.age)?.short || '—'}</span>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                onClick={() => handleStartEditChild(c)}
                                className="btn btn-xs min-h-11 bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300"
                                title="Edit Child Profile & Photo"
                              >
                                <Edit2 className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" /> Edit
                              </button>

                              {onDeleteChild && (
                                <button
                                  onClick={() => {
                                    if (confirm(`Remove child ${c.name} from roster?`)) {
                                      onDeleteChild(c.id);
                                    }
                                  }}
                                  className="btn btn-xs min-h-11 bg-red-100 hover:bg-red-200 text-red-800 border border-red-300"
                                  title="Delete Child Profile"
                                >
                                  <Trash2 className="w-3.5 h-3.5 text-red-700" aria-hidden="true" /> Delete
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 3: 3 CORE CAUSES & VISION MANAGEMENT */}
              {/* TAB 4: MEMORY GALLERY MANAGEMENT */}
              {activeTab === 'memories' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                      <h4 className="text-base font-black text-slate-900">Memory &amp; Photo Gallery Control</h4>
                      <p className="text-sm text-slate-500">Archive photos and short 9:16 video clips documenting class learning, worship &amp; holy events, and summer camp memories.</p>
                      <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-1">
                        <Tv className="w-3.5 h-3.5" aria-hidden="true" />
                        Tap the TV icon on any photo to feature it on the home-page digital billboard (repeat cycle). Tap again to remove it.
                      </p>
                    </div>

                    <button
                      onClick={() => setIsAddingPhoto(!isAddingPhoto)}
                      className="btn btn-indigo"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      {isAddingPhoto ? 'Cancel Form' : 'Archive New Photo Memory'}
                    </button>
                  </div>

                  {/* Add Photo Form */}
                  {isAddingPhoto && (
                    <form onSubmit={handleAddPhotoSubmit} className="bg-indigo-50/60 p-5 rounded-3xl border border-indigo-200 space-y-4 text-sm font-medium">
                      <h4 className="text-sm font-black text-indigo-900 flex items-center gap-2">
                        <Camera className="w-4 h-4 text-indigo-600" aria-hidden="true" /> Add Memory Photo to Sunday School Gallery
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="photo-title" className="label">Photo Title</label>
                          <input
                            id="photo-title"
                            type="text" required
                            value={newPhotoTitle}
                            onChange={(e) => setNewPhotoTitle(e.target.value)}
                            placeholder="e.g. Sunday Class Writing Session"
                            className="input"
                          />
                        </div>

                        <div>
                          <label htmlFor="photo-category" className="label">Category</label>
                          <select
                            id="photo-category"
                            value={newPhotoCategory}
                            onChange={(e) => setNewPhotoCategory(e.target.value as any)}
                            className="input font-semibold"
                          >
                            <option value="Class Learning">Class Learning (Classroom &amp; Writing)</option>
                            <option value="Events">Events (Worship, Gubaye &amp; Holy Ceremonies)</option>
                            <option value="Summer Camp">Summer Camp (Camp Memories)</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="photo-date" className="label">Date / Period</label>
                          <input
                            id="photo-date"
                            type="text"
                            value={newPhotoDate}
                            onChange={(e) => setNewPhotoDate(e.target.value)}
                            placeholder="e.g. August 2025"
                            className="input"
                          />
                        </div>

                        <div>
                          <label htmlFor="photo-photographer" className="label">Photographer / Media Contributor</label>
                          <input
                            id="photo-photographer"
                            type="text"
                            value={newPhotoPhotographer}
                            onChange={(e) => setNewPhotoPhotographer(e.target.value)}
                            placeholder="e.g. Teacher Martha"
                            className="input"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="photo-desc" className="label">Photo Description</label>
                        <textarea
                          id="photo-desc"
                          rows={2}
                          value={newPhotoDesc}
                          onChange={(e) => setNewPhotoDesc(e.target.value)}
                          placeholder="Describe what is happening in this memory photo..."
                          className="textarea"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {/* Photo upload */}
                        <div className="rounded-2xl border border-indigo-200 bg-white p-4 space-y-2">
                          <span className="label flex items-center gap-1.5">
                            <Camera className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" /> Memory Photo (Upload)
                          </span>
                          <div className="flex flex-wrap items-center gap-3">
                            <div className="w-24 h-16 rounded-lg overflow-hidden border border-indigo-200 bg-slate-100 flex items-center justify-center shrink-0">
                              {newPhotoImage ? (
                                <img src={newPhotoImage} alt="Memory preview" className="w-full h-full object-cover" />
                              ) : (
                                <ImageIcon className="w-6 h-6 text-slate-300" aria-hidden="true" />
                              )}
                            </div>
                            <label className="btn btn-indigo cursor-pointer !mb-0">
                              {newPhotoImage ? 'Choose Different Photo' : 'Choose Photo'}
                              <input type="file" accept="image/*" className="hidden" onChange={handleMemoryPhotoUpload} />
                            </label>
                            {newPhotoImage && (
                              <button type="button" onClick={() => setNewPhotoImage('')} className="btn btn-xs min-h-11 bg-slate-200 hover:bg-slate-300 text-slate-700">
                                Remove
                              </button>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 font-medium">Upload a real photo from this device (JPG / PNG). No image URL needed.</p>
                        </div>

                        {/* Video upload (optional) */}
                        <div className="rounded-2xl border border-indigo-200 bg-white p-4 space-y-2">
                          <span className="label flex items-center gap-1.5">
                            <Video className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" /> Short Video Clip (Optional Upload)
                          </span>
                          <div className="flex flex-wrap items-center gap-3">
                            {newPhotoVideo ? (
                              <video src={newPhotoVideo} controls muted playsInline preload="metadata" className="w-24 h-16 rounded-lg bg-slate-100 border border-indigo-200 object-cover shrink-0" />
                            ) : (
                              <div className="w-24 h-16 rounded-lg border border-indigo-200 bg-slate-100 flex items-center justify-center shrink-0">
                                <Video className="w-6 h-6 text-slate-300" aria-hidden="true" />
                              </div>
                            )}
                            <label className="btn btn-indigo cursor-pointer !mb-0">
                              {newPhotoVideo ? 'Replace Video' : 'Upload Video'}
                              <input type="file" accept="video/*" className="hidden" onChange={handleMemoryVideoUpload} />
                            </label>
                            {newPhotoVideo && (
                              <button type="button" onClick={() => setNewPhotoVideo('')} className="btn btn-xs min-h-11 bg-slate-200 hover:bg-slate-300 text-slate-700">
                                Remove
                              </button>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 font-medium">Short MP4 clips, keep under ~5 MB (9:16 portrait works best).</p>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:justify-end gap-2">
                        <button
                          type="submit"
                          className="btn btn-indigo w-full sm:w-auto"
                        >
                          Archive Memory Photo
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Photos Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {photos.map((p) => (
                      <div key={p.id} className="card overflow-hidden flex flex-col justify-between">
                        {p.video ? (
                          <video
                            src={p.video}
                            poster={p.image}
                            controls
                            muted
                            playsInline
                            preload="metadata"
                            className="w-full h-36 object-cover bg-slate-100"
                          />
                        ) : (
                          <div className="relative">
                            <img src={p.image} alt={p.title} className="w-full h-36 object-cover" />
                            <button
                              type="button"
                              onClick={() => toggleBillboard(p.id)}
                              title={p.billboard ? 'Remove from home billboard' : 'Show on home billboard'}
                              aria-pressed={p.billboard}
                              className={`absolute top-2 right-2 w-9 h-9 rounded-full flex items-center justify-center shadow-md border transition-colors cursor-pointer ${
                                p.billboard
                                  ? 'bg-indigo-600 text-white border-indigo-700 hover:bg-indigo-700'
                                  : 'bg-white/95 text-slate-500 border-slate-200 hover:bg-indigo-50 hover:text-indigo-600'
                              }`}
                            >
                              <Tv className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                        <div className="p-3 space-y-1 text-left">
                          <span className="badge-indigo !px-2 !py-0.5 text-[11px]">
                            {p.video && <Video className="w-3 h-3 inline-block mr-1 -mt-0.5" aria-hidden="true" />}
                            {p.category} • {p.date}
                          </span>
                          <h5 className="font-bold text-sm text-slate-900 pt-1">{p.title}</h5>
                          <p className="text-[12px] text-slate-500 line-clamp-2">{p.description}</p>
                        </div>
                        <div className="p-3 pt-0 flex justify-between items-center text-[11px] text-slate-400 border-t border-slate-100">
                          <span>By: {p.photographer}</span>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => togglePin(p.id)}
                              title={p.pinned ? 'Unpin (remove from top)' : 'Pin to top of gallery'}
                              className={`btn btn-xs min-h-11 ${p.pinned ? 'text-amber-600 bg-amber-50 hover:bg-amber-100' : 'text-slate-500 bg-slate-50 hover:bg-slate-100'}`}
                            >
                              <Pin className="w-3.5 h-3.5" aria-hidden="true" />
                              {p.pinned ? 'Pinned' : 'Pin'}
                            </button>
                            <button
                              onClick={() => {
                                if (confirm('Delete this photo memory?')) {
                                  removeMemory(p.id);
                                }
                              }}
                              className="btn btn-xs min-h-11 text-red-600 bg-red-50 hover:bg-red-100"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: DONORS & DONATIONS — one list; click a donor's name for details + screenshot + add money */}
              {activeTab === 'donations' && (
                <div className="space-y-6">

                  {/* Simple toolbar */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                    <h4 className="text-lg font-black text-slate-900">Donors</h4>
                    <div className="relative w-full sm:w-72">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" aria-hidden="true" />
                      <input
                        type="text"
                        value={donationSearch}
                        onChange={(e) => setDonationSearch(e.target.value)}
                        placeholder="Search donor name or amount..."
                        className="input pl-9"
                      />
                    </div>
                  </div>

                  {visibleDonorRows.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
                      <Users className="w-9 h-9 text-slate-300 mx-auto" aria-hidden="true" />
                      <p className="text-sm font-semibold text-slate-500 mt-3">No screenshot-backed payments yet.</p>
                      <p className="text-xs text-slate-400 mt-1">Only payments with an uploaded screenshot appear here. A gift without a screenshot cannot be verified, so it is removed from this list.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {visibleDonorRows.map((entry) => (
                        <div key={entry.key}>
                          <ProofRowCard
                            row={entry.row}
                            onOpen={() => openDonorRowDetail(entry)}
                            onVerify={entry.proof && entry.proof.status !== 'verified' && onUpdatePaymentProof
                              ? () => onUpdatePaymentProof({ ...(entry.proof as PaymentProof), status: 'verified' })
                              : undefined}
                            onAddToTotal={entry.proof && entry.proof.status === 'verified' && !entry.proof.countedInTotal
                              ? () => creditProofsToTotal([entry.proof as PaymentProof])
                              : undefined}
                            onDelete={
                              entry.source === 'donation' && entry.donation
                                ? () => {
                                    if (confirm(`Delete the recorded gift from ${entry.row.name}?`)) onDeleteDonation((entry.donation as Donation).id);
                                  }
                                : entry.source === 'proof' && entry.proof
                                ? () => {
                                    if (confirm(`Remove the bank screenshot from ${entry.row.name}?`)) onDeletePaymentProof?.((entry.proof as PaymentProof).id);
                                  }
                                : undefined
                            }
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB: EXPENSES — every entry is subtracted from Total Raised */}
              {activeTab === 'expenses' && (
                <div className="space-y-6">

                  {/* Expense summary */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
                    <div className="card p-4">
                      <span className="text-[11px] font-black uppercase text-slate-400 block">{am ? 'የቀረው ጠቅላላ' : 'Remaining Total Raised'}</span>
                      <span className="text-lg sm:text-xl font-black text-slate-900">${totalRaised.toLocaleString()} USD</span>
                    </div>
                    <div className="card p-4">
                      <span className="text-[11px] font-black uppercase text-slate-400 block">{am ? 'ጠቅላላ ወጪ' : 'Total Expenses'}</span>
                      <span className="text-lg sm:text-xl font-black text-rose-600">-${totalExpenses.toLocaleString()} USD</span>
                    </div>
                    <div className="card p-4">
                      <span className="text-[11px] font-black uppercase text-slate-400 block">{am ? 'የወጪ መዝገቦች' : 'Expense Records'}</span>
                      <span className="text-lg sm:text-xl font-black text-slate-900">{expenses.length}</span>
                    </div>
                  </div>

                  {/* Record a new expense */}
                  <form onSubmit={handleAddExpenseSubmit} className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                        <ReceiptText className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900">{am ? 'አዲስ ወጪ ይመዝግቡ' : 'Record a new expense'}</p>
                        <p className="text-xs text-slate-500 font-medium">
                          {am ? 'እያንዳንዱ ወጪ ወዲያውኑ ከጠቅላላው ይቀናሻል።' : 'Each expense is subtracted from Total Raised immediately.'}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="expense-title" className="label">{am ? 'ርዕስ' : 'Title'}</label>
                        <input
                          id="expense-title"
                          type="text"
                          value={expenseTitle}
                          onChange={(e) => setExpenseTitle(e.target.value)}
                          placeholder={am ? 'ለምሳሌ፡ የትምህርት ቤት ወንበሮች' : 'e.g. School chairs'}
                          className="input"
                        />
                      </div>
                      <div>
                        <label htmlFor="expense-amount" className="label">{am ? 'መጠን ($ USD)' : 'Amount ($ USD)'}</label>
                        <input
                          id="expense-amount"
                          type="number"
                          min="0"
                          step="0.01"
                          value={expenseAmount}
                          onChange={(e) => setExpenseAmount(e.target.value)}
                          placeholder="0.00"
                          className="input"
                        />
                      </div>
                      <div>
                        <label htmlFor="expense-category" className="label">{am ? 'ምድብ' : 'Category'}</label>
                        <select
                          id="expense-category"
                          value={expenseCategory}
                          onChange={(e) => setExpenseCategory(e.target.value)}
                          className="input"
                        >
                          <option value="Program">Program</option>
                          <option value="Food & Meals">Food &amp; Meals</option>
                          <option value="Education">Education</option>
                          <option value="Construction">Construction</option>
                          <option value="Transport">Transport</option>
                          <option value="Medical">Medical</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="expense-note" className="label">{am ? 'ማስታወሻ (አማራጭ)' : 'Note (optional)'}</label>
                        <input
                          id="expense-note"
                          type="text"
                          value={expenseNote}
                          onChange={(e) => setExpenseNote(e.target.value)}
                          placeholder={am ? 'ተጨማሪ መረጃ' : 'Any extra detail'}
                          className="input"
                        />
                      </div>
                    </div>
                    <button type="submit" className="btn btn-primary rounded-xl">
                      <MinusCircle className="w-4 h-4" aria-hidden="true" /> {am ? 'ወጪ ጨምር' : 'Add Expense'}
                    </button>
                  </form>

                  {/* Expense history */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                        <Wallet className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <h4 className="text-sm font-black text-slate-900">{am ? 'የወጪ ታሪክ' : 'Expense history'}</h4>
                    </div>
                    {expenses.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                        <ReceiptText className="w-8 h-8 text-slate-300 mx-auto" aria-hidden="true" />
                        <p className="text-sm font-semibold text-slate-500 mt-2">{am ? 'እስካሁን ወጪ አልተመዘገበም።' : 'No expenses recorded yet.'}</p>
                        <p className="text-xs text-slate-400 mt-1">{am ? 'ከላይ ወጪ ይጨምሩ፤ ከጠቅላላው ይቀናሻል።' : 'Add one above and it will count down from Total Raised.'}</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {expenses.map((exp) => (
                          <div key={exp.id} className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                            <div className="w-9 h-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                              <MinusCircle className="w-4 h-4" aria-hidden="true" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-bold text-slate-900 break-words">{exp.title}</p>
                              <p className="text-xs text-slate-500">{exp.category} • {new Date(exp.timestamp).toLocaleString()}</p>
                              {exp.note && <p className="text-xs text-slate-500 mt-0.5">{exp.note}</p>}
                            </div>
                            <span className="text-sm font-black text-rose-600 shrink-0">-${exp.amount.toLocaleString()}</span>
                            <button
                              type="button"
                              onClick={() => handleDeleteExpenseClick(exp)}
                              className="btn btn-xs min-h-11 bg-red-50 hover:bg-red-100 text-red-600 shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Delete
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 6: MEMBERSHIP & PARTNERS MANAGEMENT */}
              {activeTab === 'members' && (
                <div className="space-y-6">

                  {/* Simple toolbar (same style as the Donors page) */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                    <h4 className="text-lg font-black text-slate-900">{am ? 'አባላት' : 'Members'}</h4>
                    <div className="relative w-full sm:w-72">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" aria-hidden="true" />
                      <input
                        type="text"
                        value={memberSearch}
                        onChange={(e) => setMemberSearch(e.target.value)}
                        placeholder={am ? 'በስም፣ ስልክ ወይም ኢሜይል ይፈልጉ...' : 'Search name, phone or email...'}
                        className="input pl-9"
                      />
                    </div>
                  </div>

                  {/* ONE member list — a screenshot is required for every member */}
                  {visibleMemberCards.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
                      <Users className="w-9 h-9 text-slate-300 mx-auto" aria-hidden="true" />
                      <p className="text-sm font-semibold text-slate-500 mt-3">
                        {memberCards.length === 0 ? (am ? 'እስካሁን አባላት የሉም።' : 'No members yet.') : (am ? 'ከፍለጋዎ ጋር የሚመሳሰል አባል የለም።' : 'No members match your search.')}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">{am ? 'የአባል ይሁኑ ቅጹን ያጠናቀቀ ማንኛውም ሰው (ከልገሳ ስክሪንሾቱ ጋር) እዚህ ይታያል። ሙሉ ዝርዝር ለማየት ስሙን ይጫኑ።' : 'Everyone who completes the Become a Member form (with their donation screenshot) appears here. Click a name for full details.'}</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {visibleMemberCards.map((c) => (
                        <div key={c.key}>
                          <ProofRowCard
                            row={c.row}
                            onOpen={() => openMemberDetail(c.req)}
                            onContact={c.req.screenshot && c.req.status !== 'contacted' && onUpdateMembershipRequest
                              ? () => onUpdateMembershipRequest({ ...c.req, status: 'contacted' })
                              : undefined}
                            onDelete={onDeleteMembershipRequest
                              ? () => {
                                  if (confirm(`Remove member ${c.req.name}?`)) onDeleteMembershipRequest(c.req.id);
                                }
                              : undefined}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 8: SETTINGS — counters, bank channels & church contact information */}
              {activeTab === 'settings' && (
                <div className="space-y-6">

                  {/* 1. Bank transfer channels shown to donors */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-card space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                        <ScrollText className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h4 className="text-base font-black text-slate-900">Bank Transfer Channels (Manual Giving)</h4>
                        <p className="text-xs sm:text-sm text-slate-500">
                          Donors copy one of these account numbers on the Donation Center and Become a Member pages and send their gift manually — there is no automatic payment.
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="rounded-2xl border border-slate-200 p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-red-600" aria-hidden="true" />
                            <span className="font-black text-slate-900">Awash Bank</span>
                          </div>
                          <span className="badge !px-2 !py-0.5 text-[10px] bg-slate-100 text-slate-600">Official Church Account</span>
                        </div>
                        <p className="break-all text-base sm:text-lg font-black text-indigo-700 font-mono tracking-wide">013521609275000</p>
                        <button
                          type="button"
onClick={() => copyTextToClipboard('013521609275000', 'awash')}
                  className="btn btn-xs min-h-11 bg-slate-100 hover:bg-slate-200 text-slate-700"
                        >
                          {copiedKey === 'awash' ? 'Copied ✓' : 'Copy Number'}
                        </button>
                      </div>
                      <div className="rounded-2xl border border-slate-200 p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-cyan-700" aria-hidden="true" />
                            <span className="font-black text-slate-900">Berhan Bank</span>
                          </div>
                          <span className="badge !px-2 !py-0.5 text-[10px] bg-slate-100 text-slate-600">Official Church Account</span>
                        </div>
                        <p className="break-all text-base sm:text-lg font-black text-indigo-700 font-mono tracking-wide">1600160000960</p>
                        <button
                          type="button"
onClick={() => copyTextToClipboard('1600160000960', 'berhan')}
                  className="btn btn-xs min-h-11 bg-slate-100 hover:bg-slate-200 text-slate-700"
                        >
                          {copiedKey === 'berhan' ? 'Copied ✓' : 'Copy Number'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 3. Church contact information shown on the Contact page */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-card space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                        <PhoneCall className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h4 className="text-base font-black text-slate-900">Church Contact Information</h4>
                        <p className="text-xs sm:text-sm text-slate-500">The contact details currently displayed on the Contact Us page, footer and trust section.</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                      <div className="rounded-2xl border border-slate-200 p-4 space-y-1">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Sunday School Phone</p>
                        <p className="font-black text-slate-900 text-base">0907082821</p>
                        <p className="text-xs text-slate-500">Calls &amp; WhatsApp for giving, membership and child sponsorship.</p>
                      </div>
                      <div className="rounded-2xl border border-slate-200 p-4 space-y-1">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Official Email</p>
                        <p className="font-black text-slate-900 text-base break-all">mmwsundayschool@gmail.com</p>
                        <p className="text-xs text-slate-500">Used on the Contact Us page and website footer.</p>
                      </div>
                      <div className="rounded-2xl border border-slate-200 p-4 space-y-1 sm:col-span-2">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" aria-hidden="true" /> Church Location
                        </p>
                        <p className="font-black text-slate-900">Kirkos Sub-City, Woreda 10, Meshualkia (100m below Astara Hotel), Addis Ababa, Ethiopia</p>
                        <p className="text-xs text-slate-500">Sunday School Office — Meshualkia area, Kirkos.</p>
                        <a
                          href={CHURCH_MAPS_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-indigo-600 hover:text-indigo-800 text-xs font-bold underline-offset-2 hover:underline transition-colors min-h-11"
                        >
                          <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                          Get directions • {CHURCH_PLUS_CODE}
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Close panel */}
                  <div className="flex justify-end pt-1">
                    <button
                      onClick={onClose}
                      className="btn bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200"
                    >
                      <LogOut className="w-4 h-4" aria-hidden="true" /> Close Panel
                    </button>
                  </div>
                </div>
              )}

            </div>

        </div>

        {/* Donor / member detail popup (screenshot + other information) */}
        {detailViewer && (
          <div
            className="absolute inset-0 z-40 bg-slate-950/90 backdrop-blur-sm flex items-start justify-center overflow-y-auto p-3 sm:p-6"
            onClick={() => setDetailViewer(null)}
          >
            <div
              className="bg-white rounded-3xl overflow-hidden max-w-2xl w-full shadow-2xl my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-4 bg-slate-900 text-white">
                <p className="text-sm font-black text-white truncate min-w-0 flex-1">{detailViewer.title}</p>
                <button
                  onClick={() => setDetailViewer(null)}
                  className="w-11 h-11 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
                  aria-label="Close detail popup"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="p-4 sm:p-5 space-y-4 max-h-[70dvh] sm:max-h-[75vh] overflow-auto bg-slate-50">
                {detailViewer.screenshot ? (
                  <div className="rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden">
                    <img
                      src={detailViewer.screenshot}
                      alt={detailViewer.title}
                      className="w-full h-auto max-h-[55vh] object-contain bg-white"
                    />
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
                    <ImageIcon className="w-8 h-8 text-slate-300 mx-auto" aria-hidden="true" />
                    <p className="text-sm font-semibold text-slate-500 mt-2">No screenshot uploaded for this person.</p>
                  </div>
                )}

                <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
                  {detailViewer.fields.map((f, idx) => (
                    <div key={idx} className="grid grid-cols-[minmax(0,90px)_minmax(0,1fr)] sm:grid-cols-[110px_1fr] gap-3 px-4 py-2.5 text-sm">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 pt-0.5">{f.label}</span>
                      <span className="font-semibold text-slate-800 break-words">{f.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:justify-end gap-2 px-5 py-4 border-t border-slate-200 bg-white">
                {detailViewer.screenshot && (
                  <button
                    onClick={() => downloadProofAsJpg(detailViewer.screenshot as string, detailViewer.title)}
                    className="btn btn-primary rounded-xl w-full sm:w-auto whitespace-normal"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" /> Download Screenshot as JPG
                  </button>
                )}
                <button onClick={() => setDetailViewer(null)} className="btn bg-slate-100 hover:bg-slate-200 text-slate-700 w-full sm:w-auto">
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

      </motion.div>
    </div>
  );
}
