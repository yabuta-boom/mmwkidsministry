import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Donation, ChildProfile, PaymentProof, MembershipRequest, GoalType, PrayerPost, Expense, FinanceIncomeEntry, ContactMessage, MemberActivity, SentMessage } from '../types';
import type { SendAdminMessagePayload } from '../api';
import { useLanguage } from '../LanguageContext';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';
import { CLASS_GROUPS, classGroupOf } from '../ageGroups';
import { MemoryPhotoItem, getMemories, addMemory, removeMemory, subscribe, togglePin } from '../memoryStore';
import {
  ChildrenMemoryPhoto,
  getChildrenMemories,
  getChildrenMemoryImages,
  getChildrenMemoryEvents,
  saveChildrenMemoryBatch,
  removeChildrenMemory,
  subscribeChildrenMemories,
  toggleChildrenMemoryPin,
  renameChildrenMemoryEvent,
  orderChildrenMemoriesForDisplay,
  reorderChildrenMemoryCards,
} from '../childrenGalleryStore';
import {
  ShieldCheck, Settings, Users,
  Trash2, Plus, Edit2, LogOut, Save,
  Heart, School, Search, CheckCircle2, KeyRound,
  Camera, Globe, Home,
  Baby, ScrollText, PhoneCall, Music2, Armchair,
  Utensils, Stethoscope, Church, Shield, Image as ImageIcon, Eye, Video,
  Download, MapPin, X, Pin, PinOff, Crop as CropIcon, Info, Navigation, Flame,
  Wallet, ReceiptText, MinusCircle,
  Inbox, Mail, RefreshCw, Send, Reply, Bell, Clock, Paperclip,
  CalendarDays, TrendingUp, GripVertical, ChevronLeft, ChevronRight
} from 'lucide-react';
import {
  ETHIOPIAN_MONTHS,
  dateToJdn,
  dateToEthiopian,
  ethiopianAndGregorianDateLabel,
  ethiopianMonthKey,
  formatEthiopianDate,
  formatGregorianShort,
  getEthiopianMonthInfo,
  jdnToEthiopian,
} from '../ethiopianCalendar';
import { CHURCH_PLUS_CODE, CHURCH_MAPS_URL } from '../data';
import { readImageWithMeta, captureVideoPosterResult, uploadVideoFile } from '../imageUpload';
import type { ImageMeta } from '../imageLayout';
import SmartImage from './SmartImage';
import AdaptiveImageFrame from './AdaptiveImageFrame';

interface ChildMemoryImageDraft {
  id: string;
  image: string;
  existing?: boolean;
  meta?: ImageMeta;
}

const MEMORY_CROP_RATIOS: { key: string; label: string; labelAm: string; value: number | null }[] = [
  { key: 'original', label: 'Original', labelAm: 'ዋናው', value: null },
  { key: '1:1', label: '1:1', labelAm: '1:1', value: 1 },
  { key: '4:5', label: '4:5', labelAm: '4:5', value: 4 / 5 },
  { key: '3:4', label: '3:4', labelAm: '3:4', value: 3 / 4 },
  { key: '4:3', label: '4:3', labelAm: '4:3', value: 4 / 3 },
  { key: '16:9', label: '16:9', labelAm: '16:9', value: 16 / 9 },
  { key: '9:16', label: '9:16', labelAm: '9:16', value: 9 / 16 },
];
interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout?: () => void;
  role?: 'admin' | 'staff';
  // Global States to manage/control
  totalRaised: number;
  donorCount: number;
  childrenCount?: number;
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
  financeIncome?: FinanceIncomeEntry[];
  onAddFinanceIncome?: (entry: FinanceIncomeEntry) => void;
  onUpdateFinanceIncome?: (entry: FinanceIncomeEntry) => void;
  onDeleteFinanceIncome?: (id: string) => void;
  // Membership requests (Become a Member form)
  membershipRequests?: MembershipRequest[];
  onUpdateMembershipRequest?: (request: MembershipRequest) => void;
  onDeleteMembershipRequest?: (id: string) => void;
  // Prayer Wall posts
  prayers?: PrayerPost[];
  onUpdatePrayer?: (prayer: PrayerPost) => void;
  onDeletePrayer?: (id: string) => void;
  // Messages: inbox, sent mail, and member signup/login activity
  contactMessages?: ContactMessage[];
  memberActivity?: MemberActivity[];
  sentMessages?: SentMessage[];
  onSendAdminMessage?: (payload: SendAdminMessagePayload) => Promise<{ ok: boolean; error?: string }>;
  onDeleteAdminMessage?: (type: 'inbox' | 'sent', id: number) => Promise<{ ok: boolean; error?: string }>;
  onRefreshAdminData?: () => Promise<boolean>;
  // Navigation callback
  onNavigateTab?: (tab: string) => void;
}

interface ComposeAttachment {
  name: string;
  type: string;
  size: number;
  dataUrl: string;
}

function attachmentSizeLabel(bytes: number): string {
  const size = Math.max(0, Number(bytes) || 0);
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function inboxDateLabel(value: string): string {
  const iso = String(value || '').includes('T') ? String(value) : String(value || '').replace(' ', 'T');
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? String(value || '') : date.toLocaleString();
}

function usdLabel(amount: number): string {
  const value = Math.abs(Number(amount) || 0).toLocaleString();
  return `${amount < 0 ? '-' : ''}$${value} USD`;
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
  onContact,
  onDelete
}: {
  row: ProofRowData;
  onOpen?: (row: ProofRowData) => void;
  onVerify?: () => void;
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
          <SmartImage
            src={row.screenshot}
            alt={`${row.name} screenshot`}
            fill
            wrapperClassName="bg-slate-50"
            sizes="96px"
          />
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
  onLogout,
  role = 'admin',
  totalRaised,
  donorCount,
  childrenCount,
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
  financeIncome = [],
  onAddFinanceIncome,
  onUpdateFinanceIncome,
  onDeleteFinanceIncome,
  membershipRequests = [],
  onUpdateMembershipRequest,
  onDeleteMembershipRequest,
  prayers = [],
  onUpdatePrayer,
  onDeletePrayer,
  contactMessages = [],
  memberActivity = [],
  sentMessages = [],
  onSendAdminMessage,
  onDeleteAdminMessage,
  onRefreshAdminData,
  onNavigateTab
}: AdminDashboardProps) {
  const { language } = useLanguage();
  const am = language === 'am';

  const isStaff = role === 'staff';
  // Active Tab
  type TabType = 'overview' | 'finance' | 'donations' | 'expenses' | 'children' | 'memories' | 'members' | 'inbox' | 'settings';
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  useEffect(() => {
    if (isStaff && !['overview', 'donations', 'members'].includes(activeTab)) {
      setActiveTab('overview');
    }
  }, [isStaff, activeTab]);
  const [financeYear, setFinanceYear] = useState<number>(() => {
    const today = dateToEthiopian(new Date());
    return today ? today.year : new Date().getFullYear();
  });

  // Messages state
  const [inboxSection, setInboxSection] = useState<'inbox' | 'sent' | 'activity'>('inbox');
  const [inboxRefreshing, setInboxRefreshing] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  const [composeReplyId, setComposeReplyId] = useState<number | null>(null);
  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const [composeAttachment, setComposeAttachment] = useState<ComposeAttachment | null>(null);
  const [composeSending, setComposeSending] = useState(false);
  const [composeError, setComposeError] = useState<string | null>(null);
  const [deletingMessageKey, setDeletingMessageKey] = useState<string | null>(null);

  // Expense form state
  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseCategory, setExpenseCategory] = useState('Program');
  const [expenseNote, setExpenseNote] = useState('');
  const [editingFinanceMonthKey, setEditingFinanceMonthKey] = useState<string | null>(null);
  const [editingManualIncomeId, setEditingManualIncomeId] = useState<string | null>(null);
  const [manualIncomeTitle, setManualIncomeTitle] = useState('');
  const [manualIncomeAmount, setManualIncomeAmount] = useState('');
  const [manualIncomeNote, setManualIncomeNote] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [detailViewer, setDetailViewer] = useState<DetailViewerData | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  useLockBodyScroll(isOpen);

  const showFeedback = (msg: string) => {
    setFeedbackMsg(msg);
    window.setTimeout(() => setFeedbackMsg(null), 3500);
  };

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

  // Memory photo adjustment tool — lets the admin choose any aspect ratio
  // (like Instagram) and frame the photo before upload.
  const [memCropSrc, setMemCropSrc] = useState('');
  const [memCropTargetId, setMemCropTargetId] = useState<string | null>(null);
  const [memCropRatioKey, setMemCropRatioKey] = useState('original');
  const [memCropZoom, setMemCropZoom] = useState(1);
  const [memCropDrag, setMemCropDrag] = useState({ x: 0, y: 0 });
  const [memCropImgSize, setMemCropImgSize] = useState({ w: 1, h: 1 });
  const [memCropDragState, setMemCropDragState] = useState(false);
  const [memCropPointerId, setMemCropPointerId] = useState<number | null>(null);
  const [memCropLastPos, setMemCropLastPos] = useState({ x: 0, y: 0 });
  const MEM_CROP_VIEW = 320;
  const MEM_CROP_OUT = 1080;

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
  const [newPhotoImageMeta, setNewPhotoImageMeta] = useState<ImageMeta | undefined>(undefined);
  const [newPhotoVideo, setNewPhotoVideo] = useState('');

  // Children Memories / event gallery management state
  const [childMemories, setChildMemories] = useState<ChildrenMemoryPhoto[]>(() => getChildrenMemories());
  useEffect(() => {
    return subscribeChildrenMemories(() => setChildMemories(getChildrenMemories()));
  }, []);
  const [isAddingChildMemory, setIsAddingChildMemory] = useState(false);
  const [editingChildMemoryId, setEditingChildMemoryId] = useState<string | null>(null);
  const [newChildMemTitle, setNewChildMemTitle] = useState('');
  const [newChildMemEvent, setNewChildMemEvent] = useState('');
  const [newChildMemDate, setNewChildMemDate] = useState('Current Term');
  const [newChildMemDesc, setNewChildMemDesc] = useState('');
  const [newChildMemImages, setNewChildMemImages] = useState<ChildMemoryImageDraft[]>([]);
  const [childMemImageUploading, setChildMemImageUploading] = useState(false);
  const [newChildMemVideo, setNewChildMemVideo] = useState('');
  const [childMemorySearch, setChildMemorySearch] = useState('');
  const [draggingChildMemoryDraftId, setDraggingChildMemoryDraftId] = useState<string | null>(null);
  const [draggingChildMemoryCardId, setDraggingChildMemoryCardId] = useState<string | null>(null);
  const [memoryOrderDraft, setMemoryOrderDraft] = useState<string[] | null>(null);
  const [videoUploadPercent, setVideoUploadPercent] = useState<number | null>(null);
  const [savingMemoryOrder, setSavingMemoryOrder] = useState(false);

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

  useEffect(() => {
    if (!memCropSrc) return;
    const img = new Image();
    img.onload = () => setMemCropImgSize({ w: Math.max(1, img.naturalWidth), h: Math.max(1, img.naturalHeight) });
    img.onerror = () => setMemCropImgSize({ w: 1, h: 1 });
    img.src = memCropSrc;
  }, [memCropSrc]);

  useEffect(() => {
    if (!isOpen || !isAddingChildMemory) return;
    const timer = window.setTimeout(() => {
      document.getElementById('child-memory-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isOpen, isAddingChildMemory, editingChildMemoryId]);

  if (!isOpen) return null;

  const totalExpenses = expenses.reduce((sum, exp) => sum + (Number(exp.amount) || 0), 0);

  /* Ethiopian-calendar monthly totals. Income combines verified screenshots
     and manual income entries. Expenses count every recorded expense. */
  const todayJdn = dateToJdn(new Date());
  const todayEth = todayJdn !== null ? jdnToEthiopian(todayJdn) : null;
  const currentEthYear = todayEth?.year ?? financeYear;
  const currentEthMonth = todayEth?.month ?? 1;
  const currentMonthInfo = getEthiopianMonthInfo(currentEthYear, currentEthMonth);
  const currentMonthKey = currentMonthInfo.key;
  const daysLeftInMonth = todayJdn !== null
    ? Math.max(0, currentMonthInfo.endJdn - todayJdn + 1)
    : 0;

  const verifiedProofs = paymentProofs.filter((p) => p.status === 'verified' && !!p.screenshot);
  const approvedProofTotal = verifiedProofs.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  const monthlyProofIncome: Record<string, number> = {};
  verifiedProofs.forEach((proof) => {
    const key = ethiopianMonthKey(proof.timestamp);
    if (!key) return;
    monthlyProofIncome[key] = (monthlyProofIncome[key] || 0) + (Number(proof.amount) || 0);
  });
  const monthlyManualIncome: Record<string, number> = {};
  financeIncome.forEach((entry) => {
    if (!entry.monthKey) return;
    monthlyManualIncome[entry.monthKey] = (monthlyManualIncome[entry.monthKey] || 0) + (Number(entry.amount) || 0);
  });
  const monthlyIncome: Record<string, number> = {};
  Array.from(new Set([...Object.keys(monthlyProofIncome), ...Object.keys(monthlyManualIncome)])).forEach((key) => {
    monthlyIncome[key] = (monthlyProofIncome[key] || 0) + (monthlyManualIncome[key] || 0);
  });
  const monthlyExpense: Record<string, number> = {};
  expenses.forEach((expense) => {
    const key = ethiopianMonthKey(expense.timestamp);
    if (!key) return;
    monthlyExpense[key] = (monthlyExpense[key] || 0) + (Number(expense.amount) || 0);
  });

  const currentMonthIncome = monthlyIncome[currentMonthKey] || 0;
  const currentMonthProofIncome = monthlyProofIncome[currentMonthKey] || 0;
  const currentMonthManualIncome = monthlyManualIncome[currentMonthKey] || 0;
  const currentMonthExpenses = monthlyExpense[currentMonthKey] || 0;
  const currentMonthBalance = currentMonthIncome - currentMonthExpenses;
  const currentMonthProofs = verifiedProofs.filter((p) => ethiopianMonthKey(p.timestamp) === currentMonthKey);
  const currentMonthExpenseItems = expenses.filter((e) => ethiopianMonthKey(e.timestamp) === currentMonthKey);

  const totalForEthYear = (year: number) => {
    let income = 0;
    let expense = 0;
    for (let month = 1; month <= 13; month++) {
      const key = `${year}-${month}`;
      income += monthlyIncome[key] || 0;
      expense += monthlyExpense[key] || 0;
    }
    return { income, expense, balance: income - expense };
  };
  const currentYearTotals = totalForEthYear(currentEthYear);
  const financeYearTotals = totalForEthYear(financeYear);

  const financeMonthRows = ETHIOPIAN_MONTHS.map((monthNames, idx) => {
    const month = idx + 1;
    const info = getEthiopianMonthInfo(financeYear, month);
    const income = monthlyIncome[info.key] || 0;
    const manualIncome = monthlyManualIncome[info.key] || 0;
    const manualCount = financeIncome.filter((entry) => entry.monthKey === info.key).length;
    const expense = monthlyExpense[info.key] || 0;
    let status: 'closed' | 'current' | 'upcoming' = 'upcoming';
    if (financeYear < currentEthYear) status = 'closed';
    else if (financeYear === currentEthYear) {
      if (month < currentEthMonth) status = 'closed';
      else if (month === currentEthMonth) status = 'current';
    }
    return {
      ...info,
      monthName: monthNames.en,
      monthNameAm: monthNames.am,
      income,
      manualIncome,
      manualCount,
      expense,
      balance: income - expense,
      status,
    };
  });
  const closedFinanceMonths = financeMonthRows.filter((m) => m.status === 'closed');
  const closedFinanceIncome = closedFinanceMonths.reduce((sum, m) => sum + m.income, 0);
  const closedFinanceExpense = closedFinanceMonths.reduce((sum, m) => sum + m.expense, 0);

  const financeYears = Array.from(new Set([
    currentEthYear,
    financeYear,
    ...Object.keys(monthlyIncome).map((k) => Number(k.split('-')[0])),
    ...Object.keys(monthlyManualIncome).map((k) => Number(k.split('-')[0])),
    ...Object.keys(monthlyExpense).map((k) => Number(k.split('-')[0])),
  ])).filter((year) => Number.isFinite(year) && year > 0).sort((a, b) => b - a);

  const manualIncomeMonthParts = editingFinanceMonthKey
    ? editingFinanceMonthKey.split('-').map((part) => Number(part))
    : null;
  const manualIncomeMonthInfo = manualIncomeMonthParts && manualIncomeMonthParts.length === 2
    ? getEthiopianMonthInfo(manualIncomeMonthParts[0], manualIncomeMonthParts[1])
    : null;
  const editingMonthManualIncome = editingFinanceMonthKey
    ? financeIncome.filter((entry) => entry.monthKey === editingFinanceMonthKey)
    : [];

  const resetManualIncomeForm = () => {
    setEditingManualIncomeId(null);
    setManualIncomeTitle('');
    setManualIncomeAmount('');
    setManualIncomeNote('');
  };

  const openManualIncomeEditor = (monthKey: string) => {
    setEditingFinanceMonthKey(monthKey);
    resetManualIncomeForm();
  };

  const handleManualIncomeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFinanceMonthKey) return;
    const title = manualIncomeTitle.trim();
    const amount = parseFloat(manualIncomeAmount);
    if (!title) {
      showFeedback('Please enter an income source or title.');
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      showFeedback('Please enter a valid income amount.');
      return;
    }
    const note = manualIncomeNote.trim() || undefined;
    if (editingManualIncomeId) {
      const existing = financeIncome.find((entry) => entry.id === editingManualIncomeId);
      if (existing) {
        onUpdateFinanceIncome?.({
          ...existing,
          title,
          amount,
          note,
        });
        showFeedback(`Manual income updated: ${title}.`);
      }
    } else {
      onAddFinanceIncome?.({
        id: `income-${Date.now()}`,
        monthKey: editingFinanceMonthKey,
        title,
        amount,
        note,
      });
      showFeedback(`Manual income added: ${title}.`);
    }
    resetManualIncomeForm();
  };

  const startEditManualIncome = (entry: FinanceIncomeEntry) => {
    setEditingManualIncomeId(entry.id);
    setManualIncomeTitle(entry.title);
    setManualIncomeAmount(String(entry.amount));
    setManualIncomeNote(entry.note || '');
  };

  const handleDeleteManualIncomeEntry = (entry: FinanceIncomeEntry) => {
    if (!window.confirm(`Delete manual income "${entry.title}" ($${Number(entry.amount).toLocaleString()})?`)) return;
    onDeleteFinanceIncome?.(entry.id);
    if (editingManualIncomeId === entry.id) resetManualIncomeForm();
    showFeedback(`Manual income deleted: ${entry.title}.`);
  };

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

  const memCropRatioOption = MEMORY_CROP_RATIOS.find((option) => option.key === memCropRatioKey) ?? MEMORY_CROP_RATIOS[0];
  const memCropAspect = memCropRatioOption.value ?? (memCropImgSize.w / memCropImgSize.h);
  const memCropView = memCropAspect >= 1
    ? { w: MEM_CROP_VIEW, h: Math.max(1, Math.round(MEM_CROP_VIEW / memCropAspect)) }
    : { w: Math.max(1, Math.round(MEM_CROP_VIEW * memCropAspect)), h: MEM_CROP_VIEW };

  const getMemCropGeom = () => {
    const fit = Math.max(memCropView.w / memCropImgSize.w, memCropView.h / memCropImgSize.h);
    const s = fit * memCropZoom;
    const dispW = memCropImgSize.w * s;
    const dispH = memCropImgSize.h * s;
    const maxDX = Math.max(0, (dispW - memCropView.w) / 2);
    const maxDY = Math.max(0, (dispH - memCropView.h) / 2);
    return {
      s,
      dispW,
      dispH,
      dx: Math.max(-maxDX, Math.min(maxDX, memCropDrag.x)),
      dy: Math.max(-maxDY, Math.min(maxDY, memCropDrag.y)),
    };
  };

  const getMemCropStyle = (): React.CSSProperties => {
    if (!memCropSrc) return {};
    const { dispW, dispH, dx, dy } = getMemCropGeom();
    return {
      width: dispW,
      height: dispH,
      left: (memCropView.w - dispW) / 2 + dx,
      top: (memCropView.h - dispH) / 2 + dy,
    };
  };

  const startMemCropDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    setMemCropDragState(true);
    setMemCropPointerId(e.pointerId);
    setMemCropLastPos({ x: e.clientX, y: e.clientY });
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Best-effort capture; pointermove still tracks the drag.
    }
  };

  const moveMemCropDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!memCropDragState || memCropPointerId !== e.pointerId) return;
    const dx = e.clientX - memCropLastPos.x;
    const dy = e.clientY - memCropLastPos.y;
    setMemCropDrag((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
    setMemCropLastPos({ x: e.clientX, y: e.clientY });
  };

  const endMemCropDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (memCropPointerId !== e.pointerId) return;
    setMemCropDragState(false);
    setMemCropPointerId(null);
  };

  const openMemCropForPhoto = (src: string, targetId: string) => {
    setMemCropTargetId(targetId);
    setMemCropRatioKey('original');
    setMemCropZoom(1);
    setMemCropDrag({ x: 0, y: 0 });
    setMemCropSrc(src);
  };

  const closeMemCrop = () => {
    setMemCropSrc('');
    setMemCropTargetId(null);
    setMemCropRatioKey('original');
    setMemCropZoom(1);
    setMemCropDrag({ x: 0, y: 0 });
  };

  const selectMemCropRatio = (key: string) => {
    setMemCropRatioKey(key);
    setMemCropZoom(1);
    setMemCropDrag({ x: 0, y: 0 });
  };

  const applyMemCrop = () => {
    if (!memCropSrc) return;
    const targetId = memCropTargetId;
    const { dispW, dispH, dx, dy } = getMemCropGeom();
    const outW = memCropAspect >= 1 ? MEM_CROP_OUT : Math.max(1, Math.round(MEM_CROP_OUT * memCropAspect));
    const outH = memCropAspect >= 1 ? Math.max(1, Math.round(MEM_CROP_OUT / memCropAspect)) : MEM_CROP_OUT;
    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    const applyCroppedImage = (nextImage: string, nextMeta?: ImageMeta) => {
      if (targetId) {
        setNewChildMemImages((prev) =>
          prev.map((item) =>
            item.id === targetId
              ? { ...item, image: nextImage, meta: nextMeta ?? item.meta }
              : item
          )
        );
      }
      closeMemCrop();
    };
    img.onload = () => {
      if (!ctx) {
        applyCroppedImage(memCropSrc);
        return;
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, outW, outH);
      const k = outW / memCropView.w;
      ctx.drawImage(
        img,
        (outW - dispW * k) / 2 + dx * k,
        (outH - dispH * k) / 2 + dy * k,
        dispW * k,
        dispH * k
      );
      applyCroppedImage(canvas.toDataURL('image/jpeg', 0.88), { width: outW, height: outH });
    };
    img.onerror = () => applyCroppedImage(memCropSrc);
    img.src = memCropSrc;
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
        dateLine: ethiopianAndGregorianDateLabel(d.timestamp),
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
        dateLine: ethiopianAndGregorianDateLabel(p.timestamp),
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
    if (videoUploadPercent !== null) {
      showFeedback('Please wait until the video upload finishes.');
      return;
    }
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
    setNewPhotoImageMeta(undefined);
    setIsAddingPhoto(false);
    showFeedback(am ? 'አዲስ የፎቶ ትዝታ ወደ ጋለሪ ተቀምጧል!' : 'New Photo Memory archived to Gallery!');
  };

  const handleMemoryPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const result = await readImageWithMeta(file, 1280, 0.85);
    if (!result.dataUrl) {
      showFeedback(am ? 'ፎቶውን ማንበብ አልተቻለም።' : 'Could not read that photo. Please try again.');
      return;
    }
    setNewPhotoImage(result.dataUrl);
    setNewPhotoImageMeta(
      result.width > 0 && result.height > 0
        ? { width: result.width, height: result.height }
        : undefined
    );
  };

  const handleMemoryVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('video/') || file.size > 50 * 1024 * 1024) {
      showFeedback(am ? 'እባክዎ ከ50 ሜባ በታች የሆነ ቪዲዮ ይምረጡ።' : 'Please choose a video under 50 MB.');
      return;
    }
    setVideoUploadPercent(0);
    const result = await uploadVideoFile(file, (percent) => setVideoUploadPercent(percent));
    setVideoUploadPercent(null);
    if (!result.ok || !result.url) {
      showFeedback(result.error || 'The video upload failed. Please try again.');
      return;
    }
    setNewPhotoVideo(result.url);
    if (!newPhotoImage) {
      const poster = await captureVideoPosterResult(result.url);
      if (poster.dataUrl) {
        setNewPhotoImage(poster.dataUrl);
        setNewPhotoImageMeta(
          poster.width > 0 && poster.height > 0
            ? { width: poster.width, height: poster.height }
            : undefined
        );
      }
    }
    showFeedback(am ? 'ቪዲዮ ተዘጋጅቷል።' : 'Video ready.');
  };

  const childMemoryEvents = getChildrenMemoryEvents();

  const resetChildMemoryForm = () => {
    setEditingChildMemoryId(null);
    setNewChildMemTitle('');
    setNewChildMemEvent('');
    setNewChildMemDate('Current Term');
    setNewChildMemDesc('');
    setNewChildMemImages([]);
    setChildMemImageUploading(false);
    setNewChildMemVideo('');
    setDraggingChildMemoryDraftId(null);
    closeMemCrop();
  };

  const startEditChildMemory = (m: ChildrenMemoryPhoto) => {
    closeMemCrop();
    setEditingChildMemoryId(m.id);
    setNewChildMemTitle(m.title);
    setNewChildMemEvent(m.event);
    setNewChildMemDate(m.date);
    setNewChildMemDesc(m.description);
    setNewChildMemImages(
      getChildrenMemoryImages(m).map((image, index) => ({
        id: `edit-${m.id}-${index}`,
        image,
        existing: true,
        meta: m.imageMeta?.[index],
      }))
    );
    setNewChildMemVideo(m.video || '');
    setIsAddingChildMemory(true);
  };

  const handleAddChildMemorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (videoUploadPercent !== null) {
      showFeedback('Please wait until the video upload finishes.');
      return;
    }
    const title = newChildMemTitle.trim();
    if (!title) {
      showFeedback(am ? 'እባክዎ የትዝታውን ርዕስ ያስገቡ።' : 'Please enter a memory title first.');
      return;
    }
    const video = newChildMemVideo.trim() || undefined;
    const event = newChildMemEvent.trim() || 'General';
    const date = newChildMemDate.trim() || 'Current Term';
    const description = newChildMemDesc.trim() || 'Sunday school children memory photo.';
    let photos = newChildMemImages
      .filter((item) => Boolean(item.image))
      .map((item) => ({ image: item.image }));

    if (photos.length === 0) {
      if (!video) {
        showFeedback(am ? 'እባክዎ ለዚህ ትዝታ ፎቶ ወይም ቪዲዮ ይስቀሉ።' : 'Please upload a photo or video for this memory first.');
        return;
      }
      const poster = await captureVideoPosterResult(video);
      if (!poster.dataUrl) {
        showFeedback(am ? 'የቪዲዮ ፖስተር ማውጣት አልተቻለም።' : 'Could not generate a video poster. Please try another video.');
        return;
      }
      photos = [{ image: poster.dataUrl }];
    }

    const result = await saveChildrenMemoryBatch({
      existingId: editingChildMemoryId,
      photos,
      title,
      description,
      event,
      date,
      video,
    });
    if (!result.ok) {
      showFeedback(result.error || 'Unable to save this memory right now. Please try again.');
      return;
    }

    if (editingChildMemoryId) {
      showFeedback(
        photos.length > 1
          ? `Memory updated with ${photos.length} photos in the new order!`
          : 'Memory updated!'
      );
    } else {
      showFeedback(
        am
          ? `${photos.length} ፎቶ${photos.length === 1 ? '' : 'ዎች'} በአንድ ትዝታ ተቀምጠዋል!`
          : `Memory saved with ${photos.length} ${photos.length === 1 ? 'photo' : 'photos'} in one post!`
      );
    }

    resetChildMemoryForm();
    setIsAddingChildMemory(false);
    setMemoryOrderDraft(null);
  };

  const handleChildMemoryVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('video/') || file.size > 50 * 1024 * 1024) {
      showFeedback(am ? 'እባክዎ ከ50 ሜባ በታች የሆነ ቪዲዮ ይምረጡ።' : 'Please choose a video under 50 MB.');
      return;
    }
    setVideoUploadPercent(0);
    const result = await uploadVideoFile(file, (percent) => setVideoUploadPercent(percent));
    setVideoUploadPercent(null);
    if (!result.ok || !result.url) {
      showFeedback(result.error || 'The video upload failed. Please try again.');
      return;
    }
    setNewChildMemVideo(result.url);
    if (!newChildMemImages.length) {
      const poster = await captureVideoPosterResult(result.url);
      if (poster.dataUrl) {
        setNewChildMemImages([{
          id: `poster-${Date.now()}`,
          image: poster.dataUrl,
          meta: poster.width > 0 && poster.height > 0
            ? { width: poster.width, height: poster.height }
            : undefined,
        }]);
      }
    }
    showFeedback(am ? 'ቪዲዮ ተዘጋጅቷል።' : 'Video ready. Save to add it to Our Memories.');
  };

  const handleRenameEvent = (oldEvent: string, newEvent: string) => {
    const next = newEvent.trim();
    if (!next || next === oldEvent) return;
    renameChildrenMemoryEvent(oldEvent, next);
    showFeedback(am ? 'የምድቡ ስም ተስተካክሏል!' : 'Filter event name updated!');
  };

  const removeChildMemoryDraftImage = (id: string) => {
    setNewChildMemImages((prev) => prev.filter((item) => item.id !== id));
    if (memCropTargetId === id) closeMemCrop();
  };

  const moveChildMemoryDraft = (id: string, direction: -1 | 1) => {
    setNewChildMemImages((prev) => {
      const from = prev.findIndex((item) => item.id === id);
      const to = from + direction;
      if (from < 0 || to < 0 || to >= prev.length) return prev;
      const next = [...prev];
      [next[from], next[to]] = [next[to], next[from]];
      return next;
    });
  };

  const reorderChildMemoryDraft = (sourceId: string, targetId: string) => {
    if (!sourceId || sourceId === targetId) return;
    setNewChildMemImages((prev) => {
      const from = prev.findIndex((item) => item.id === sourceId);
      const to = prev.findIndex((item) => item.id === targetId);
      if (from < 0 || to < 0) return prev;
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const handleChildMemoryPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files: File[] = [];
    if (e.target.files) {
      for (let fileIndex = 0; fileIndex < e.target.files.length; fileIndex += 1) {
        const candidate = e.target.files.item(fileIndex);
        if (candidate && candidate.type.startsWith('image/')) {
          files.push(candidate);
        }
      }
    }
    e.target.value = '';
    if (!files.length) return;

    setChildMemImageUploading(true);
    const stamp = Date.now();
    const nextItems: ChildMemoryImageDraft[] = [];
    for (let index = 0; index < files.length; index += 1) {
      const result = await readImageWithMeta(files[index], 1400, 0.82);
      if (!result.dataUrl) continue;
      nextItems.push({
        id: `draft-${stamp}-${index}-${Math.random().toString(36).slice(2, 6)}`,
        image: result.dataUrl,
        meta: result.width > 0 && result.height > 0
          ? { width: result.width, height: result.height }
          : undefined,
      });
    }
    setChildMemImageUploading(false);
    if (!nextItems.length) {
      showFeedback(am ? 'ፎቶዎቹን ማንበብ አልተቻለም።' : 'Could not read those photos. Please try again.');
      return;
    }
    setNewChildMemImages((prev) => [...prev, ...nextItems]);
    showFeedback(
      am
        ? `${nextItems.length} ፎቶ${nextItems.length === 1 ? '' : 'ዎች'} ተዘጋጅቷል።`
        : `${nextItems.length} photo${nextItems.length === 1 ? '' : 's'} ready to save.`
    );
  };

  const orderedChildMemoriesAll = orderChildrenMemoriesForDisplay(childMemories);
  const allChildMemoryIds = orderedChildMemoriesAll.map((m) => m.id);
  const baseMemoryOrder = (memoryOrderDraft ?? allChildMemoryIds).filter((id) => allChildMemoryIds.includes(id));
  allChildMemoryIds.forEach((id) => {
    if (!baseMemoryOrder.includes(id)) baseMemoryOrder.push(id);
  });
  const childMemoriesById = new Map<string, ChildrenMemoryPhoto>(
    childMemories.map((m) => [m.id, m] as [string, ChildrenMemoryPhoto])
  );
  const orderedChildMemories = orderChildrenMemoriesForDisplay(
    baseMemoryOrder
      .map((id) => childMemoriesById.get(id))
      .filter((m): m is ChildrenMemoryPhoto => Boolean(m))
  );
  const childMemoryOrderDirty =
    memoryOrderDraft !== null && baseMemoryOrder.join('|') !== allChildMemoryIds.join('|');

  const reorderChildMemoryCard = (sourceId: string, targetId: string) => {
    if (!sourceId || sourceId === targetId) return;
    const source = childMemoriesById.get(sourceId);
    const target = childMemoriesById.get(targetId);
    // Pinned cards always stay at the front, so drag only changes order
    // inside the pinned group or inside the normal group.
    if (!source || !target || Boolean(source.pinned) !== Boolean(target.pinned)) return;
    const current = orderedChildMemories.map((m) => m.id);
    const from = current.indexOf(sourceId);
    const to = current.indexOf(targetId);
    if (from < 0 || to < 0) return;
    const next = [...current];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setMemoryOrderDraft(next);
  };

  const moveChildMemoryCard = (id: string, direction: -1 | 1) => {
    const current = orderedChildMemories.map((m) => m.id);
    const from = current.indexOf(id);
    const to = from + direction;
    if (from < 0 || to < 0 || to >= current.length) return;
    const moving = orderedChildMemories[from];
    const neighbor = orderedChildMemories[to];
    if (Boolean(moving.pinned) !== Boolean(neighbor.pinned)) return;
    const next = [...current];
    [next[from], next[to]] = [next[to], next[from]];
    setMemoryOrderDraft(next);
  };

  const saveChildMemoryOrder = async () => {
    if (!memoryOrderDraft || savingMemoryOrder) return;
    setSavingMemoryOrder(true);
    const ids = orderedChildMemories.map((m) => m.id);
    const result = await reorderChildrenMemoryCards(ids);
    setSavingMemoryOrder(false);
    if (!result.ok) {
      showFeedback(result.error || (am ? 'ቅደም ተከተሉን ማስቀመጥ አልተቻለም።' : 'Could not save the new order. Please try again.'));
      return;
    }
    setMemoryOrderDraft(null);
    showFeedback(am ? 'የትዝታዎች ቅደም ተከተል ተቀምጧል!' : 'Memory order saved! The Our Memories page now shows this order.');
  };

  const filteredChildMemories = orderedChildMemories.filter((m) => {
    const term = (childMemorySearch || '').toLowerCase();
    if (!term) return true;
    return (
      (m.title || '').toLowerCase().includes(term) ||
      (m.description || '').toLowerCase().includes(term) ||
      (m.date || '').toLowerCase().includes(term) ||
      (m.event || '').toLowerCase().includes(term)
    );
  });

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

  const tabBtn = (tab: TabType) =>
    `btn btn-sm min-h-11 rounded-xl ${activeTab === tab ? 'btn-primary' : 'btn-secondary'}`;

  const headerInput = 'input input-sm';

  const resetCompose = () => {
    setComposeReplyId(null);
    setComposeTo('');
    setComposeSubject('');
    setComposeBody('');
    setComposeAttachment(null);
    setComposeError(null);
  };

  const openCompose = (msg?: ContactMessage) => {
    if (msg) {
      setComposeReplyId(msg.id);
      setComposeTo(msg.email || '');
      setComposeSubject(msg.subject ? `Re: ${msg.subject}` : 'Re: Your message to MMW NextGen');
    } else {
      setComposeReplyId(null);
      setComposeTo('');
      setComposeSubject('');
    }
    setComposeBody('');
    setComposeAttachment(null);
    setComposeError(null);
    setComposeOpen(true);
  };

  const closeCompose = () => {
    if (composeSending) return;
    setComposeOpen(false);
    resetCompose();
  };

  const handleComposeAttachment = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setComposeError(am ? 'አባሪው ከ4 ሜባ መብለጥ የለበትም።' : 'Attachment must be 4 MB or smaller.');
      return;
    }
    setComposeError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setComposeAttachment({
          name: file.name || 'attachment',
          type: file.type || 'application/octet-stream',
          size: file.size,
          dataUrl: reader.result,
        });
      }
    };
    reader.onerror = () => {
      setComposeError(am ? 'አባሪውን ማንበብ አልተቻለም።' : 'Unable to read the attachment.');
    };
    reader.readAsDataURL(file);
  };

  const sendComposedMessage = async () => {
    if (composeSending) return;
    const to = composeTo.trim().toLowerCase();
    const subject = composeSubject.trim();
    const message = composeBody.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      setComposeError(am ? 'ትክክለኛ የተቀባይ ኢሜይል ያስገቡ።' : 'Please enter a valid recipient email address.');
      return;
    }
    if (!message) {
      setComposeError(am ? 'የመልእክት ጽሑፍ ያስገቡ።' : 'Please enter the message text.');
      return;
    }
    setComposeSending(true);
    setComposeError(null);
    try {
      const payload: SendAdminMessagePayload = {
        to,
        subject: subject || undefined,
        message,
        attachment: composeAttachment
          ? {
              name: composeAttachment.name,
              type: composeAttachment.type,
              dataUrl: composeAttachment.dataUrl,
            }
          : undefined,
        contactMessageId: composeReplyId ?? undefined,
      };
      const result = await onSendAdminMessage?.(payload);
      if (!result || !result.ok) {
        setComposeError(result?.error || (am ? 'መልእክቱን መላክ አልተቻለም።' : 'Unable to send the message.'));
        return;
      }
      setComposeOpen(false);
      resetCompose();
      showFeedback(am ? `መልእክት ወደ ${to} ተልኳል።` : `Message sent to ${to}.`);
    } finally {
      setComposeSending(false);
    }
  };

  const refreshInbox = async () => {
    if (!onRefreshAdminData || inboxRefreshing) return;
    setInboxRefreshing(true);
    try {
      await onRefreshAdminData();
      showFeedback(am ? 'መልእክት ሳጥኑ ተሰብስቧል።' : 'Inbox refreshed.');
    } finally {
      setInboxRefreshing(false);
    }
  };

  const handleDeleteAdminMessageClick = async (type: 'inbox' | 'sent', id: number) => {
    const key = `${type}-${id}`;
    if (deletingMessageKey) return;
    const prompt = type === 'inbox'
      ? (am ? `ይህን የገባ መልእክት በቋሚነት ይሰርዙ?` : 'Delete this inbox message permanently?')
      : (am ? `ይህን የተላከ መልእክት በቋሚነት ይሰርዙ?` : 'Delete this sent message permanently?');
    if (!confirm(prompt)) return;
    setDeletingMessageKey(key);
    try {
      const result = await onDeleteAdminMessage?.(type, id);
      if (!result || !result.ok) {
        showFeedback(result?.error || (am ? 'መልእክቱን መሰረዝ አልተቻለም።' : 'Unable to delete the message.'));
        return;
      }
      showFeedback(type === 'inbox'
        ? (am ? 'የገባው መልእክት ተሰርዟል።' : 'Inbox message deleted.')
        : (am ? 'የተላከው መልእክት ተሰርዟል።' : 'Sent message deleted.'));
    } finally {
      setDeletingMessageKey(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 w-screen h-screen bg-slate-50 flex flex-col overflow-hidden text-left">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="w-full h-full flex flex-col bg-slate-50 relative"
      >

        {/* Top Dark Header */}
        <div className="shrink-0 w-full bg-slate-900 text-white px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex items-center justify-between gap-3 border-b border-slate-800">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-amber-500 flex items-center justify-center text-slate-950 shadow-md shrink-0">
              <ShieldCheck className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base lg:text-lg font-black text-white tracking-tight leading-tight truncate">
                {isStaff
                  ? (am ? 'የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን — የቤተክርስቲያን ሠራተኞች መቆጣጠሪያ' : 'Ethiopia Meshualkiya Full Gospel Believer Local Church — Church Staff Dashboard')
                  : (am ? 'የኢትዮጵያ መሿለኪያ ሙሉ ወንጌል አማኞች አጥቢያ ቤተክርስቲያን — ማዕከላዊ የአስተዳዳሪ መቆጣጠሪያ' : 'Ethiopia Meshualkiya Full Gospel Believer Local Church — Central Admin')}
              </h3>
              <p className="text-[12px] text-slate-400 font-medium">
                {isStaff
                  ? (am ? 'የአጠቃላይ እይታ፣ ልገሳዎችና አባላት ውስን አስተዳደር' : 'Limited Access: Overview, Donations & Members')
                  : (am ? 'የከፍተኛ ቁጥጥርና የጠቅላላ የገጽ አስተዳደር ሥርዓት (ሁሉም ገጾችና ሞጁሎች)' : 'Senior Oversight & Overall Site Management System (All Pages & Modules)')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onClose}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white px-3 sm:px-4 min-h-11 transition-colors cursor-pointer text-xs sm:text-sm font-bold"
              aria-label={am ? 'ወደ ዋናው ገጽ ተመለስ' : 'Back to site'}
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">{am ? 'ወደ ዋናው ገጽ ተመለስ' : 'Back to Site'}</span>
            </button>
            {onLogout && (
              <button
                onClick={onLogout}
                className="inline-flex items-center gap-2 rounded-xl bg-red-500/90 hover:bg-red-500 text-white px-3 sm:px-4 min-h-11 transition-colors cursor-pointer text-xs sm:text-sm font-bold"
                aria-label={am ? 'ውጣ' : 'Sign out of admin'}
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">{am ? 'ውጣ' : 'Sign Out'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 w-full overflow-y-auto">
          <div className="w-full px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-6">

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
                {!isStaff && (
                  <>
                    <button onClick={() => setActiveTab('finance')} className={tabBtn('finance')}>
                      <CalendarDays className="w-4 h-4" aria-hidden="true" /> {am ? 'ወርሃዊ ሒሳብ' : 'Monthly Finance'}
                    </button>
                    <button onClick={() => setActiveTab('expenses')} className={tabBtn('expenses')}>
                      <Wallet className="w-4 h-4" aria-hidden="true" /> {am ? 'ወጪዎች' : 'Expenses'} ({expenses.length})
                    </button>
                    <button onClick={() => setActiveTab('children')} className={tabBtn('children')}>
                      <Heart className="w-4 h-4" aria-hidden="true" /> {am ? 'የእኛ ትዝታዎች' : 'Our Memories'} ({childMemories.length})
                    </button>
                  </>
                )}
                <button onClick={() => setActiveTab('donations')} className={tabBtn('donations')}>
                  <ScrollText className="w-4 h-4" aria-hidden="true" /> {am ? 'ልገሳዎች' : 'Donations'} ({donorRows.length})
                </button>
                <button onClick={() => setActiveTab('members')} className={tabBtn('members')}>
                  <Users className="w-4 h-4" aria-hidden="true" /> {am ? 'አባላት' : 'Members'} ({membershipRequests.length})
                </button>
                {!isStaff && (
                  <>
                    <button onClick={() => setActiveTab('inbox')} className={tabBtn('inbox')}>
                      <Mail className="w-4 h-4" aria-hidden="true" /> {am ? 'መልእክቶች' : 'Messages'} ({contactMessages.length})
                    </button>
                    <button onClick={() => setActiveTab('settings')} className={tabBtn('settings')}>
                      <Settings className="w-4 h-4" aria-hidden="true" /> {am ? 'ቅንብሮች' : 'Settings'}
                    </button>
                  </>
                )}
              </div>

              {/* TAB 1: OVERVIEW & HOME PAGE MANAGEMENT */}
              {activeTab === 'overview' && (
                <div className="space-y-6">

                  {/* Ethiopian month snapshot — income, expenses and balance for this month */}
                  <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 sm:p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                          <CalendarDays className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-black text-slate-900">
                            {am
                              ? `${currentMonthInfo.nameAm} ${currentEthYear} ዓ.ም — ወር ${currentEthMonth} ከ13`
                              : `${currentMonthInfo.name} ${currentEthYear} EC — Month ${currentEthMonth} of 13`}
                          </p>
                          <p className="text-xs font-semibold text-slate-600 mt-0.5">
                            {am
                              ? `ዛሬ ${formatEthiopianDate(new Date())} ነው። ወሩ ${formatGregorianShort(currentMonthInfo.end)} ይበቃል።`
                              : `Today is ${formatEthiopianDate(new Date())}. This month ends ${formatGregorianShort(currentMonthInfo.end)} (${daysLeftInMonth} day${daysLeftInMonth === 1 ? '' : 's'} left).`}
                          </p>
                        </div>
                      </div>
                      {!isStaff && (
                        <button
                          type="button"
                          onClick={() => setActiveTab('finance')}
                          className="btn btn-sm btn-primary rounded-xl min-h-11"
                        >
                          <TrendingUp className="w-4 h-4" aria-hidden="true" />
                          {am ? 'ሙሉ ወርሃዊ ሒሳብ' : 'Open Monthly Finance'}
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
                      <div className="rounded-xl bg-white border border-slate-200 p-3">
                        <span className="text-[11px] font-black uppercase text-slate-400 block">{am ? 'የዚህ ወር ገቢ' : 'Income This Month'}</span>
                        <span className="text-lg font-black text-emerald-700">{usdLabel(currentMonthIncome)}</span>
                        <span className="block text-[11px] font-semibold text-slate-500">{am ? 'የተረጋገጡ ስክሪንሾት + በእጅ የተጻፈ' : 'Verified screenshots + manual income'}</span>
                      </div>
                      <div className="rounded-xl bg-white border border-slate-200 p-3">
                        <span className="text-[11px] font-black uppercase text-slate-400 block">{am ? 'የዚህ ወር ወጪ' : 'Expenses This Month'}</span>
                        <span className="text-lg font-black text-rose-600">{usdLabel(currentMonthExpenses)}</span>
                        <span className="block text-[11px] font-semibold text-slate-500">{am ? 'የተመዘገቡ ወጪዎች' : 'Recorded expenses'}</span>
                      </div>
                      <div className="rounded-xl bg-white border border-slate-200 p-3">
                        <span className="text-[11px] font-black uppercase text-slate-400 block">{am ? 'የዚህ ወር ቀሪ' : 'Balance This Month'}</span>
                        <span className={`text-lg font-black ${currentMonthBalance < 0 ? 'text-rose-600' : 'text-slate-900'}`}>{usdLabel(currentMonthBalance)}</span>
                        <span className="block text-[11px] font-semibold text-slate-500">{am ? 'ገቢ − ወጪ' : 'Income − expenses'}</span>
                      </div>
                    </div>

                    <div className="rounded-xl bg-white/70 border border-indigo-100 px-3 py-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                      <div className="flex items-center justify-between gap-2 sm:block">
                        <span className="font-bold uppercase text-slate-400">{am ? `${currentEthYear} ዓ.ም ገቢ` : `${currentEthYear} EC Income`}</span>
                        <span className="block sm:mt-0.5 font-black text-slate-900">{usdLabel(currentYearTotals.income)}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 sm:block">
                        <span className="font-bold uppercase text-slate-400">{am ? `${currentEthYear} ዓ.ም ወጪ` : `${currentEthYear} EC Expenses`}</span>
                        <span className="block sm:mt-0.5 font-black text-slate-900">{usdLabel(currentYearTotals.expense)}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 sm:block">
                        <span className="font-bold uppercase text-slate-400">{am ? `${currentEthYear} ዓ.ም ቀሪ` : `${currentEthYear} EC Balance`}</span>
                        <span className={`block sm:mt-0.5 font-black ${currentYearTotals.balance < 0 ? 'text-rose-600' : 'text-slate-900'}`}>{usdLabel(currentYearTotals.balance)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Stat Summary Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
                    <div className="card p-4 flex flex-col">
                      <span className="text-[11px] font-black uppercase text-slate-400 block">{am ? 'የሁሉም ጊዜ ጠቅላላ' : 'All-Time Total Raised'}</span>
                      <span className="text-lg sm:text-xl font-black text-slate-900">${totalRaised.toLocaleString()} USD</span>
                      <span className="mt-1 text-[11px] font-semibold text-slate-500">
                        {am ? 'ሁሉም የተረጋገጡ ስክሪንሾት − ሁሉም ወጪዎች' : 'All approved screenshots − all expenses'}
                      </span>
                    </div>
                    <div className="card p-4">
                      <span className="text-[11px] font-black uppercase text-slate-400 block">{am ? 'ጠቅላላ ለጋሾች' : 'Total Donors'}</span>
                      <span className="text-lg sm:text-xl font-black text-slate-900">{donorCount} {am ? 'ለጋሾች' : 'Donors'}</span>
                      <span className="mt-1 block text-[11px] font-semibold text-slate-500">
                        {am ? 'ከተረጋገጡ ስክሪንሾት' : 'From approved screenshots'}
                      </span>
                    </div>
                    <div className="card p-4">
                      <span className="text-[11px] font-black uppercase text-slate-400 block">{am ? 'የህፃናት ምዝገባ' : 'Children Roster'}</span>
                      <span className="text-lg sm:text-xl font-black text-slate-900">{childrenCount ?? childrenList.length} {am ? 'ልጆች' : 'Kids'}</span>
                    </div>
                    <div className="card p-4">
                      <span className="text-[11px] font-black uppercase text-slate-400 block">{am ? 'አባላት' : 'Members'}</span>
                      <span className="text-lg sm:text-xl font-black text-slate-900">{membershipRequests.length} {am ? 'አባላት' : 'Members'}</span>
                    </div>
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

              {/* TAB: MONTHLY FINANCE — Ethiopian calendar months and yearly totals */}
              {!isStaff && activeTab === 'finance' && (
                <div className="space-y-6">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                          <CalendarDays className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-base font-black text-slate-900">
                            {am ? 'የኢትዮጵያ ወርሃዊ ሒሳብ' : 'Ethiopian Monthly Finance'}
                          </h4>
                          <p className="text-xs sm:text-sm text-slate-500 font-medium">
                            {am
                              ? `ዛሬ ${formatEthiopianDate(new Date())} ነው። ${currentMonthInfo.nameAm} በ${formatGregorianShort(currentMonthInfo.end)} ይበቃል።`
                              : `Today is ${formatEthiopianDate(new Date())}. ${currentMonthInfo.name} ends on ${formatGregorianShort(currentMonthInfo.end)} (${daysLeftInMonth} day${daysLeftInMonth === 1 ? '' : 's'} left).`}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => openManualIncomeEditor(currentMonthKey)}
                          className="btn btn-sm min-h-11 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                          {am ? 'ገቢ ጨምር / አስተካክል' : 'Add / Edit Income'}
                        </button>
                        <span className="rounded-full bg-indigo-100 text-indigo-700 px-3 py-1 text-[11px] font-black uppercase">
                          {am ? `ወር ${currentEthMonth} ከ13` : `Month ${currentEthMonth} of 13`}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
                      <div className="card p-4">
                        <span className="text-[11px] font-black uppercase text-slate-400 block">{am ? 'የዚህ ወር ገቢ' : 'Income This Month'}</span>
                        <span className="text-lg sm:text-xl font-black text-emerald-700">{usdLabel(currentMonthIncome)}</span>
                        <span className="mt-1 block text-[11px] font-semibold text-slate-500">
                          {am
                            ? `የተረጋገጡ ስክሪንሾት ${usdLabel(currentMonthProofIncome)} + በእጅ ${usdLabel(currentMonthManualIncome)}`
                            : `Verified ${usdLabel(currentMonthProofIncome)} + manual ${usdLabel(currentMonthManualIncome)}`}
                        </span>
                      </div>
                      <div className="card p-4">
                        <span className="text-[11px] font-black uppercase text-slate-400 block">{am ? 'የዚህ ወር ወጪ' : 'Expenses This Month'}</span>
                        <span className="text-lg sm:text-xl font-black text-rose-600">{usdLabel(currentMonthExpenses)}</span>
                        <span className="mt-1 block text-[11px] font-semibold text-slate-500">{am ? 'የተመዘገቡ ወጪዎች' : 'All recorded expenses'}</span>
                      </div>
                      <div className="card p-4">
                        <span className="text-[11px] font-black uppercase text-slate-400 block">{am ? 'የዚህ ወር ቀሪ' : 'Balance This Month'}</span>
                        <span className={`text-lg sm:text-xl font-black ${currentMonthBalance < 0 ? 'text-rose-600' : 'text-slate-900'}`}>{usdLabel(currentMonthBalance)}</span>
                        <span className="mt-1 block text-[11px] font-semibold text-slate-500">{am ? 'ገቢ − ወጪ' : 'Income minus expenses'}</span>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm text-left">
                      <div>
                        <p className="text-[11px] font-black uppercase text-slate-400">{am ? `${currentEthYear} ዓ.ም ጠቅላላ ገቢ` : `${currentEthYear} EC Income So Far`}</p>
                        <p className="font-black text-slate-900">{usdLabel(currentYearTotals.income)}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-black uppercase text-slate-400">{am ? `${currentEthYear} ዓ.ም ጠቅላላ ወጪ` : `${currentEthYear} EC Expenses So Far`}</p>
                        <p className="font-black text-slate-900">{usdLabel(currentYearTotals.expense)}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-black uppercase text-slate-400">{am ? `${currentEthYear} ዓ.ም ቀሪ` : `${currentEthYear} EC Balance So Far`}</p>
                        <p className={`font-black ${currentYearTotals.balance < 0 ? 'text-rose-600' : 'text-slate-900'}`}>{usdLabel(currentYearTotals.balance)}</p>
                      </div>
                    </div>

                    <p className="text-xs font-semibold text-slate-500 leading-relaxed">
                      {am
                        ? 'ገቢ የሚቆጠረው ከተረጋገጡ የባንክ ስክሪንሾት ብቻ ነው። ወጪዎች የተመዘገቡት በሙሉ ናቸው። ወራት በኢትዮጵያ ዘመን አቆጣጠር ናቸው፤ ዓመቱ በመስከረም ይጀምራል።'
                        : 'Income combines verified bank screenshots and manual income entries. Expenses count every recorded expense. Months follow the Ethiopian calendar, which starts in Meskerem (September). When a month ends, its totals stay in the yearly total.'}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                          <TrendingUp className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <div>
                          <h4 className="text-sm sm:text-base font-black text-slate-900">
                            {am ? 'የዓመት ወርሃዊ ጠቅላላዎች' : 'Monthly totals by Ethiopian year'}
                          </h4>
                          <p className="text-xs font-semibold text-slate-500">
                            {am ? `${financeYear} ዓ.ም — መስከረም እስከ ጳጉሜ` : `${financeYear} EC — Meskerem to Pagume`}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setFinanceYear((y) => y - 1)}
                          className="btn btn-sm btn-secondary rounded-xl min-h-11"
                        >
                          ← {am ? 'ቀድሞ' : 'Previous'}
                        </button>
                        <select
                          aria-label="Ethiopian year"
                          value={financeYear}
                          onChange={(e) => setFinanceYear(Number(e.target.value))}
                          className="input input-sm min-h-11 w-auto"
                        >
                          {financeYears.map((year) => (
                            <option key={year} value={year}>{year} EC</option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => setFinanceYear((y) => y + 1)}
                          className="btn btn-sm btn-secondary rounded-xl min-h-11"
                        >
                          {am ? 'ቀጣይ' : 'Next'} →
                        </button>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[860px] text-sm text-left">
                        <thead>
                          <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-400">
                            <th className="py-2.5 px-3 font-black">{am ? 'ወር' : 'Month'}</th>
                            <th className="py-2.5 px-3 font-black">{am ? 'የግሪጎሪያን ቀናት' : 'Gregorian dates'}</th>
                            <th className="py-2.5 px-3 font-black text-right">{am ? 'ገቢ' : 'Income'}</th>
                            <th className="py-2.5 px-3 font-black text-right">{am ? 'ወጪ' : 'Expenses'}</th>
                            <th className="py-2.5 px-3 font-black text-right">{am ? 'ቀሪ' : 'Balance'}</th>
                            <th className="py-2.5 px-3 font-black">Manual income</th>
                            <th className="py-2.5 px-3 font-black">{am ? 'ሁኔታ' : 'Status'}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {financeMonthRows.map((row) => (
                            <tr key={row.key} className={row.status === 'current' ? 'bg-indigo-50/60' : ''}>
                              <td className="py-3 px-3">
                                <p className="font-bold text-slate-900">{am ? row.monthNameAm : row.monthName}</p>
                                <p className="text-[11px] font-semibold text-slate-400">
                                  {am ? `${row.month}ኛ ወር` : `Month ${row.month}`}
                                </p>
                              </td>
                              <td className="py-3 px-3 text-xs font-semibold text-slate-500 whitespace-nowrap">
                                {formatGregorianShort(row.start)} – {formatGregorianShort(row.end)}, {row.end.year}
                              </td>
                              <td className="py-3 px-3 text-right font-bold text-emerald-700 tabular-nums whitespace-nowrap">{usdLabel(row.income)}</td>
                              <td className="py-3 px-3 text-right font-bold text-rose-600 tabular-nums whitespace-nowrap">{usdLabel(row.expense)}</td>
                              <td className={`py-3 px-3 text-right font-black tabular-nums whitespace-nowrap ${row.balance < 0 ? 'text-rose-600' : 'text-slate-900'}`}>{usdLabel(row.balance)}</td>
                              <td className="py-3 px-3">
                                <button
                                  type="button"
                                  onClick={() => openManualIncomeEditor(row.key)}
                                  className="btn btn-xs min-h-11 bg-emerald-50 hover:bg-emerald-100 text-emerald-700"
                                >
                                  <Edit2 className="w-3.5 h-3.5" aria-hidden="true" /> Edit
                                </button>
                                <p className="mt-1 text-[11px] font-semibold text-slate-500 whitespace-nowrap">
                                  {row.manualCount > 0 ? `${usdLabel(row.manualIncome)} · ${row.manualCount} ${row.manualCount === 1 ? 'entry' : 'entries'}` : 'No manual entries'}
                                </p>
                              </td>
                              <td className="py-3 px-3">
                                <span className={`badge !px-2 !py-0.5 text-[10px] font-black uppercase whitespace-nowrap ${
                                  row.status === 'current'
                                    ? 'bg-indigo-100 text-indigo-700'
                                    : row.status === 'closed'
                                    ? 'bg-slate-100 text-slate-600'
                                    : 'bg-slate-50 text-slate-400'
                                }`}>
                                  {row.status === 'current'
                                    ? (am ? 'አሁን' : 'Current')
                                    : row.status === 'closed'
                                    ? (am ? 'ተዘግቷል' : 'Closed')
                                    : (am ? 'መጪ' : 'Upcoming')}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr className="border-t-2 border-slate-300 bg-slate-50 font-black">
                            <td colSpan={2} className="py-3 px-3 text-slate-900">
                              {am ? `${financeYear} ዓ.ም የዓመት ጠቅላላ` : `${financeYear} EC Year Total`}
                            </td>
                            <td className="py-3 px-3 text-right text-emerald-700 tabular-nums whitespace-nowrap">{usdLabel(financeYearTotals.income)}</td>
                            <td className="py-3 px-3 text-right text-rose-600 tabular-nums whitespace-nowrap">{usdLabel(financeYearTotals.expense)}</td>
                            <td className={`py-3 px-3 text-right tabular-nums whitespace-nowrap ${financeYearTotals.balance < 0 ? 'text-rose-600' : 'text-slate-900'}`}>{usdLabel(financeYearTotals.balance)}</td>
                            <td className="py-3 px-3 text-right text-xs font-bold text-slate-600 tabular-nums whitespace-nowrap">
                              {usdLabel(financeMonthRows.reduce((sum, row) => sum + row.manualIncome, 0))}
                            </td>
                            <td className="py-3 px-3 text-[11px] font-bold text-slate-500">
                              {financeYear < currentEthYear
                                ? (am ? 'የተዘጋ ዓመት' : 'Closed year')
                                : financeYear === currentEthYear
                                ? (am ? 'እስካሁን' : 'Year to date')
                                : (am ? 'መጪ ዓመት' : 'Upcoming year')}
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>

                    <p className="text-xs font-semibold text-slate-500">
                      {am
                        ? `የተዘጉ ወራት ጠቅላላ: ገቢ ${usdLabel(closedFinanceIncome)} • ወጪ ${usdLabel(closedFinanceExpense)} • ቀሪ ${usdLabel(closedFinanceIncome - closedFinanceExpense)}`
                        : `Closed months so far: Income ${usdLabel(closedFinanceIncome)} • Expenses ${usdLabel(closedFinanceExpense)} • Balance ${usdLabel(closedFinanceIncome - closedFinanceExpense)}`}
                    </p>
                  </div>

                  {editingFinanceMonthKey && manualIncomeMonthInfo && (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 sm:p-5 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h4 className="text-sm sm:text-base font-black text-slate-900">
                            Manual income — {manualIncomeMonthInfo.name} {manualIncomeMonthParts?.[0]} EC
                          </h4>
                          <p className="text-xs font-semibold text-slate-600 mt-0.5">
                            Add, edit or delete manual income entries for this Ethiopian month. Verified screenshots are still counted automatically.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingFinanceMonthKey(null);
                            resetManualIncomeForm();
                          }}
                          className="btn btn-sm btn-secondary rounded-xl min-h-11"
                        >
                          <X className="w-4 h-4" aria-hidden="true" /> Close
                        </button>
                      </div>

                      <form onSubmit={handleManualIncomeSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                        <div className="sm:col-span-4">
                          <label htmlFor="manual-income-title" className="label">Income source / title</label>
                          <input
                            id="manual-income-title"
                            type="text"
                            value={manualIncomeTitle}
                            onChange={(e) => setManualIncomeTitle(e.target.value)}
                            placeholder="e.g. Monthly offering, special gift"
                            className="input"
                            required
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label htmlFor="manual-income-amount" className="label">Amount (USD)</label>
                          <input
                            id="manual-income-amount"
                            type="number"
                            min="0"
                            step="0.01"
                            value={manualIncomeAmount}
                            onChange={(e) => setManualIncomeAmount(e.target.value)}
                            placeholder="0.00"
                            className="input"
                            required
                          />
                        </div>
                        <div className="sm:col-span-4">
                          <label htmlFor="manual-income-note" className="label">Note (optional)</label>
                          <input
                            id="manual-income-note"
                            type="text"
                            value={manualIncomeNote}
                            onChange={(e) => setManualIncomeNote(e.target.value)}
                            placeholder="Reference or description"
                            className="input"
                          />
                        </div>
                        <div className="sm:col-span-2 flex flex-wrap sm:flex-col gap-2">
                          <button type="submit" className="btn btn-sm btn-primary min-h-11 w-full">
                            <Save className="w-3.5 h-3.5" aria-hidden="true" />
                            {editingManualIncomeId ? 'Save Entry' : 'Add Income'}
                          </button>
                          {editingManualIncomeId && (
                            <button
                              type="button"
                              onClick={resetManualIncomeForm}
                              className="btn btn-sm btn-secondary min-h-11 w-full"
                            >
                              Cancel Edit
                            </button>
                          )}
                        </div>
                      </form>

                      <div className="space-y-2">
                        <p className="text-xs font-black uppercase tracking-wide text-slate-500">
                          Entries for this month ({editingMonthManualIncome.length})
                        </p>
                        {editingMonthManualIncome.length === 0 ? (
                          <p className="text-sm font-medium text-slate-500 rounded-xl border border-dashed border-emerald-200 bg-white/70 p-3 text-center">
                            No manual income entries for this month yet.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {editingMonthManualIncome.map((entry) => (
                              <div key={entry.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-emerald-100 bg-white p-3">
                                <div className="min-w-0">
                                  <p className="text-sm font-bold text-slate-900 break-words">{entry.title}</p>
                                  {entry.note && <p className="text-xs text-slate-500 break-words">{entry.note}</p>}
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <span className="text-sm font-black text-emerald-700 tabular-nums">{usdLabel(Number(entry.amount) || 0)}</span>
                                  <button
                                    type="button"
                                    onClick={() => startEditManualIncome(entry)}
                                    className="btn btn-xs min-h-10 bg-indigo-50 hover:bg-indigo-100 text-indigo-700"
                                    title="Edit manual income"
                                    aria-label={`Edit ${entry.title}`}
                                  >
                                    <Edit2 className="w-3.5 h-3.5" aria-hidden="true" /> Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteManualIncomeEntry(entry)}
                                    className="btn btn-xs min-h-10 bg-red-50 hover:bg-red-100 text-red-600"
                                    title="Delete manual income"
                                    aria-label={`Delete ${entry.title}`}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Delete
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Current month's verified income entries */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                          <TrendingUp className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <div>
                          <h4 className="text-sm font-black text-slate-900">
                            {am ? `የ${currentMonthInfo.nameAm} ገቢ መዝገቦች` : `${currentMonthInfo.name} verified income`}
                          </h4>
                          <p className="text-xs text-slate-500 font-medium">{currentMonthProofs.length} {am ? 'ስክሪንሾት' : 'screenshot(s)'}</p>
                        </div>
                      </div>
                      {currentMonthProofs.length === 0 ? (
                        <p className="text-sm text-slate-500 font-medium py-3 text-center">
                          {am ? 'በዚህ ወር የተረጋገጠ ገቢ የለም።' : 'No verified income in this month yet.'}
                        </p>
                      ) : (
                        <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                          {currentMonthProofs.map((proof) => (
                            <div key={proof.id} className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-slate-900 break-words">{proof.donorName}</p>
                                <p className="text-xs text-slate-500">{ethiopianAndGregorianDateLabel(proof.timestamp)}</p>
                              </div>
                              <span className="text-sm font-black text-emerald-700 shrink-0">{usdLabel(Number(proof.amount) || 0)}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                          <ReceiptText className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <div>
                          <h4 className="text-sm font-black text-slate-900">
                            {am ? `የ${currentMonthInfo.nameAm} ወጪዎች` : `${currentMonthInfo.name} expenses`}
                          </h4>
                          <p className="text-xs text-slate-500 font-medium">{currentMonthExpenseItems.length} {am ? 'መዝገብ' : 'record(s)'}</p>
                        </div>
                      </div>
                      {currentMonthExpenseItems.length === 0 ? (
                        <p className="text-sm text-slate-500 font-medium py-3 text-center">
                          {am ? 'በዚህ ወር ወጪ አልተመዘገበም።' : 'No expenses recorded in this month yet.'}
                        </p>
                      ) : (
                        <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                          {currentMonthExpenseItems.map((expense) => (
                            <div key={expense.id} className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-slate-900 break-words">{expense.title}</p>
                                <p className="text-xs text-slate-500">{expense.category} • {ethiopianAndGregorianDateLabel(expense.timestamp)}</p>
                              </div>
                              <span className="text-sm font-black text-rose-600 shrink-0">{usdLabel(Number(expense.amount) || 0)}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: OUR MEMORIES PAGE MANAGEMENT */}
              {!isStaff && activeTab === 'children' && (
                <div className="space-y-6">
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-base font-black text-slate-900">
                        {am ? 'የእኛ ትዝታዎች ማስተዳደሪያ' : 'Our Memories Gallery'}
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-500 mt-1">
                        {am
                          ? 'ብዙ ፎቶዎችን ይምረጡ፤ ከማስቀመጥዎ በፊት ቅደም ተከተላቸውን ይቀይሩ። የመጀመሪያው ፎቶ ዋና ፎቶ ይሆናል። የመነሻ ገጹ ሰሌዳ በየወሩ በራስ-ሰር እስከ 10 ፎቶዎችን ከዚህ ይመርጣል።'
                          : 'Choose several photos and change their order before saving. The first photo is the cover. The home billboard automatically picks up to 10 photos from here and changes them every Ethiopian month.'}
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                      <div className="relative w-full sm:max-w-sm">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" aria-hidden="true" />
                        <input
                          type="text"
                          value={childMemorySearch}
                          onChange={(e) => setChildMemorySearch(e.target.value)}
                          placeholder={am ? 'ትዝታዎችን ይፈልጉ...' : 'Search memories...'}
                          className="input pl-9"
                        />
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:ml-auto w-full sm:w-auto">
                        <button
                          type="button"
                          onClick={saveChildMemoryOrder}
                          disabled={!childMemoryOrderDirty || savingMemoryOrder}
                          className="btn btn-secondary w-full sm:w-auto disabled:opacity-50"
                          title={am ? 'የትዝታ ካርዶችን ቅደም ተከተል ያስቀምጡ' : 'Save the new memory card order to the database'}
                        >
                          <Save className="w-4 h-4" aria-hidden="true" />
                          {savingMemoryOrder
                            ? (am ? 'በማስቀመጥ ላይ...' : 'Saving...')
                            : (am ? 'ቅደም ተከተል አስቀምጥ' : 'Save Order')}
                        </button>
                        <button
                          onClick={() => {
                            setIsAddingChildMemory(!isAddingChildMemory);
                            resetChildMemoryForm();
                          }}
                          className="btn btn-pink w-full sm:w-auto"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                          {isAddingChildMemory
                            ? (am ? 'ቅጹን ሰርዝ' : 'Cancel Form')
                            : (am ? 'አዲስ ትዝታ ጨምር' : 'Add Memory')}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Add / Edit Memory Form */}
                  {isAddingChildMemory && (
                    <form id="child-memory-form" onSubmit={handleAddChildMemorySubmit} className="bg-pink-50/70 p-5 rounded-3xl border border-pink-200 space-y-4 text-sm font-medium shadow-sm scroll-mt-4">
                      <div className="flex items-center justify-between border-b border-pink-200 pb-3 gap-2">
                        <h4 className="text-sm font-black text-pink-900 flex items-center gap-2">
                          <Camera className="w-4 h-4 text-pink-600" aria-hidden="true" />
                          {editingChildMemoryId
                            ? (am ? 'የትዝታ ፖስቱን ያስተካክሉ' : 'Edit Memory Post')
                            : (am ? 'አዲስ የትዝታ ፖስት ያስቀምጡ' : 'Add a New Memory Post')}
                        </h4>
                        <button
                          type="button"
                          onClick={() => { setIsAddingChildMemory(false); resetChildMemoryForm(); }}
                          className="btn btn-sm min-h-11 btn-secondary text-pink-700 border-pink-200"
                        >
                          <X className="w-4 h-4" aria-hidden="true" /> {am ? 'ዝጋ' : 'Close'}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="child-mem-title" className="label">{am ? 'የፎቶ ርዕስ' : 'Photo Title'}</label>
                          <input
                            id="child-mem-title"
                            type="text" required
                            value={newChildMemTitle}
                            onChange={(e) => setNewChildMemTitle(e.target.value)}
                            placeholder={am ? 'ለምሳሌ፡ የእሁድ የመዝሙር ጊዜ' : 'e.g. Sunday Choir Time'}
                            className="input"
                          />
                          {newChildMemImages.length > 1 && (
                            <p className="text-[11px] text-pink-700 font-medium mt-1">
                              {am
                                ? 'ሁሉም ፎቶዎች በአንድ ትዝታ ሆነው ይቀመጣሉ። የመጀመሪያው ፎቶ ሽፋን ነው፤ ጎብኚዎች በስላይድ ማየት ይችላሉ።'
                                : 'All photos stay together in one memory post. The first photo is the cover, and visitors can swipe or slide through the photos.'}
                            </p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="child-mem-event" className="label">{am ? 'ክስተት / ምድብ (Filter)' : 'Event / Filter'}</label>
                          <input
                            id="child-mem-event"
                            type="text"
                            list="child-mem-events"
                            value={newChildMemEvent}
                            onChange={(e) => setNewChildMemEvent(e.target.value)}
                            placeholder={am ? 'ለምሳሌ፡ የእሁድ አምልኮ' : 'e.g. Sunday Worship'}
                            className="input font-semibold"
                          />
                          <datalist id="child-mem-events">
                            {childMemoryEvents.map((ev) => (
                              <option key={ev} value={ev} />
                            ))}
                          </datalist>
                          <p className="text-[11px] text-slate-400 font-medium mt-1">
                            {am ? 'አዲስ ስም በመጻፍ አዲስ የማጣሪያ ምድብ ይፍጠሩ።' : 'Type a new name to create a new filter.'}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="child-mem-date" className="label">{am ? 'ቀን / ጊዜ' : 'Date / Period'}</label>
                          <input
                            id="child-mem-date"
                            type="text"
                            value={newChildMemDate}
                            onChange={(e) => setNewChildMemDate(e.target.value)}
                            placeholder={am ? 'ለምሳሌ፡ ጥር 2026' : 'e.g. January 2026'}
                            className="input"
                          />
                        </div>

                        <div>
                          <label htmlFor="child-mem-desc" className="label">{am ? 'መግለጫ' : 'Description'}</label>
                          <input
                            id="child-mem-desc"
                            type="text"
                            value={newChildMemDesc}
                            onChange={(e) => setNewChildMemDesc(e.target.value)}
                            placeholder={am ? 'ስለ ፎቶው አጭር መግለጫ' : 'Short description of the photo'}
                            className="input"
                          />
                        </div>
                      </div>

                      <div className="rounded-2xl border border-pink-200 bg-white p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="label flex items-center gap-1.5 !mb-0">
                            <Camera className="w-3.5 h-3.5 text-pink-600" aria-hidden="true" />
                            {editingChildMemoryId
                              ? (am ? 'የትዝታ ፎቶዎች (ተጨማሪ ይጨምሩ ወይም ይቀይሩ)' : 'Memory Photos (add more or replace)')
                              : (am ? 'የትዝታ ፎቶዎች (ብዙ መምረጥ ይችላሉ)' : 'Memory Photos (choose one or many)')}
                          </span>
                          {newChildMemImages.length > 0 && (
                            <span className="text-[11px] font-bold text-pink-700 bg-pink-50 border border-pink-200 rounded-full px-2.5 py-1">
                              {newChildMemImages.length} {am ? 'ፎቶ' : newChildMemImages.length === 1 ? 'photo' : 'photos'}
                            </span>
                          )}
                        </div>

                        {newChildMemImages.length > 0 && (
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {newChildMemImages.map((item, index) => (
                              <div
                                key={item.id}
                                draggable
                                onDragStart={(e) => {
                                  setDraggingChildMemoryDraftId(item.id);
                                  e.dataTransfer.effectAllowed = 'move';
                                  e.dataTransfer.setData('text/plain', item.id);
                                }}
                                onDragOver={(e) => {
                                  e.preventDefault();
                                  e.dataTransfer.dropEffect = 'move';
                                }}
                                onDrop={(e) => {
                                  e.preventDefault();
                                  const sourceId = e.dataTransfer.getData('text/plain') || draggingChildMemoryDraftId || '';
                                  reorderChildMemoryDraft(sourceId, item.id);
                                  setDraggingChildMemoryDraftId(null);
                                }}
                                onDragEnd={() => setDraggingChildMemoryDraftId(null)}
                                className={`relative rounded-xl overflow-hidden border border-pink-200 bg-slate-100 cursor-grab active:cursor-grabbing transition-opacity ${draggingChildMemoryDraftId === item.id ? 'opacity-50' : ''}`}
                              >
                                <AdaptiveImageFrame
                                  src={item.image}
                                  alt={`${am ? 'የትዝታ ፎቶ' : 'Memory photo'} ${index + 1}`}
                                  meta={item.meta}
                                  maxHeight="18rem"
                                  frameClassName="bg-slate-50"
                                  className="pointer-events-none select-none"
                                  sizes="(min-width: 640px) 25vw, 50vw"
                                  draggable={false}
                                >
                                  <button
                                    type="button"
                                    onClick={() => removeChildMemoryDraftImage(item.id)}
                                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-slate-900/80 hover:bg-red-600 text-white flex items-center justify-center shadow-md transition-colors"
                                    aria-label={am ? `ፎቶ ${index + 1} አስወግድ` : `Remove photo ${index + 1}`}
                                    title={am ? 'አስወግድ' : 'Remove photo'}
                                  >
                                    <X className="w-4 h-4" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openMemCropForPhoto(item.image, item.id)}
                                    className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-white/95 hover:bg-pink-50 text-pink-700 px-2.5 py-1.5 text-[11px] font-bold shadow-md"
                                  >
                                    <CropIcon className="w-3.5 h-3.5" aria-hidden="true" /> {am ? 'አስተካክል' : 'Adjust'}
                                  </button>
                                  {index === 0 && newChildMemVideo && (
                                    <span className="absolute top-2 left-2 rounded-full bg-pink-600 text-white text-[10px] font-bold px-2 py-1 shadow-md">
                                      {am ? 'የቪዲዮ ፖስተር' : 'Video poster'}
                                    </span>
                                  )}
                                </AdaptiveImageFrame>
                                <div className="flex items-center justify-between gap-1 border-t border-pink-200 bg-white px-1.5 py-1">
                                  <button
                                    type="button"
                                    onClick={() => moveChildMemoryDraft(item.id, -1)}
                                    disabled={index === 0}
                                    title="Move photo earlier"
                                    aria-label={`Move photo ${index + 1} earlier`}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-pink-700 hover:bg-pink-100 disabled:cursor-not-allowed disabled:opacity-30"
                                  >
                                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                                  </button>
                                  <span className="inline-flex items-center gap-0.5 text-[10px] font-black uppercase tracking-wide text-pink-700">
                                    <GripVertical className="w-3 h-3" aria-hidden="true" />
                                    {index === 0 ? 'Cover' : `#${index + 1}`}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => moveChildMemoryDraft(item.id, 1)}
                                    disabled={index === newChildMemImages.length - 1}
                                    title="Move photo later"
                                    aria-label={`Move photo ${index + 1} later`}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-pink-700 hover:bg-pink-100 disabled:cursor-not-allowed disabled:opacity-30"
                                  >
                                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {newChildMemImages.length > 1 && (
                          <p className="text-[11px] text-slate-500 font-medium">
                            Drag photos or use the arrow buttons to reorder them. The first photo is the cover. This order is saved when you press Save.
                          </p>
                        )}

                        <div className="flex flex-wrap items-center gap-2">
                          <label className={`btn btn-pink cursor-pointer !mb-0 ${childMemImageUploading ? 'opacity-60 pointer-events-none' : ''}`}>
                            <Camera className="w-4 h-4" aria-hidden="true" />
                            {childMemImageUploading
                              ? (am ? 'ፎቶዎችን በማንበብ ላይ...' : 'Reading photos...')
                              : newChildMemImages.length > 0
                                ? (am ? 'ተጨማሪ ፎቶዎችን ምረጥ' : 'Add More Photos')
                                : (am ? 'ፎቶዎችን ምረጥ' : 'Choose Photos')}
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              className="hidden"
                              onChange={handleChildMemoryPhotoUpload}
                              disabled={childMemImageUploading}
                            />
                          </label>
                          {newChildMemImages.length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                closeMemCrop();
                                setNewChildMemImages([]);
                              }}
                              className="btn btn-xs min-h-11 bg-slate-100 hover:bg-slate-200 text-slate-600"
                            >
                              {am ? 'ሁሉንም አጽዳ' : 'Clear All'}
                            </button>
                          )}
                        </div>

                        <p className="text-[11px] text-slate-500 font-medium">
                          {editingChildMemoryId
                            ? (am
                              ? 'ተጨማሪ ፎቶዎችን መምረጥ፣ ማስወገድ ወይም ቅደም ተከተላቸውን መቀየር ይችላሉ። ሁሉም ፎቶዎች በዚህ አንድ ትዝታ ውስጥ ይቀመጣሉ። «አስተካክል» በመጫን ቅርጹን ያስተካክሉ።'
                              : 'You can add, remove, or reorder photos while editing. All photos stay together in this one memory post. Press “Adjust” to choose the shape and crop any photo.')
                            : (am
                              ? 'ብዙ ፎቶዎችን በአንድ ጊዜ ይምረጡ። ሁሉም በአንድ ትዝታ ውስጥ ይቀመጣሉ፤ ጎብኚዎች በስላይድ ያያሉ። «አስተካክል» በመጫን ቅርጹን ይምረጡ እና ፎቶውን ያስተካክሩ።'
                              : 'Select several photos at once. They are saved together in one memory post, and visitors can slide or swipe through them. Tap “Adjust” to choose the shape and crop any photo.')}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-pink-200 bg-white p-4 space-y-2">
                        <span className="label flex items-center gap-1.5">
                          <Video className="w-3.5 h-3.5 text-pink-600" aria-hidden="true" /> {am ? 'ቪዲዮ (አማራጭ)' : 'Video (Optional Upload)'}
                        </span>
                        <div className="flex flex-wrap items-center gap-3">
                          <div className="max-w-32 max-h-40 rounded-lg overflow-hidden border border-pink-200 bg-slate-50 flex items-center justify-center shrink-0">
                            {newChildMemVideo ? (
                              <video
                                src={newChildMemVideo}
                                poster={newChildMemImages[0]?.image || undefined}
                                muted
                                playsInline
                                preload="metadata"
                                className="block max-h-40 max-w-full h-auto w-auto object-contain"
                              />
                            ) : (
                              <div className="w-20 aspect-[9/16] flex items-center justify-center">
                                <Video className="w-6 h-6 text-slate-400" aria-hidden="true" />
                              </div>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="btn btn-pink cursor-pointer !mb-0">
                              <Video className="w-4 h-4" aria-hidden="true" />
                              {newChildMemVideo ? (am ? 'ሌላ ቪዲዮ ምረጥ' : 'Replace Video') : (am ? 'ቪዲዮ ምረጥ' : 'Choose Video')}
                              <input type="file" accept="video/*" className="hidden" onChange={handleChildMemoryVideoUpload} />
                            </label>
                            {newChildMemVideo && (
                              <button
                                type="button"
                                onClick={() => setNewChildMemVideo('')}
                                className="btn btn-xs min-h-11 bg-slate-200 hover:bg-slate-300 text-slate-700"
                              >
                                {am ? 'አስወግድ' : 'Remove'}
                              </button>
                            )}
                            {videoUploadPercent !== null && (
                              <span className="text-xs font-bold text-pink-600 tabular-nums">
                                {am ? 'ቪዲዮ በመጫን ላይ' : 'Uploading video'}… {videoUploadPercent}%
                              </span>
                            )}
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-500 font-medium">
                          {am
                            ? 'እስከ 50 ሜባ የሆነ ቪዲዮ (MP4/WebM)። ቪዲዮው የራሱን ቅርጽ ይጠብቃል። ከብዙ ፎቶዎች ጋር ከተመረጠ ቪዲዮው ከመጀመሪያው ፎቶ ጋር ይቀመጣል። ፎቶ ካልመረጡ የፖስተር ፍሬም በራስ-ሰር ይፈጠራል።'
                            : 'MP4/WebM video up to 50 MB. The video keeps its natural shape. With multiple photos, the video is saved with the first photo; with no photo, a poster frame is generated automatically.'}
                        </p>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:justify-end gap-2">
                        <button type="submit" className="btn btn-pink w-full sm:w-auto">
                          <Save className="w-4 h-4" aria-hidden="true" />
                          {editingChildMemoryId
                            ? (am ? 'ለውጦቹን አስቀምጥ' : 'Save Changes')
                            : (am ? 'ትዝታውን አስቀምጥ' : 'Save Memory')}
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Memory photo adjustment (aspect ratio preview matching the main page) */}
                  {memCropSrc && (
                    <div className="fixed inset-0 z-[70] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
                      <div className="bg-white rounded-3xl w-full max-w-md p-4 sm:p-5 space-y-4 shadow-2xl max-h-[92dvh] overflow-y-auto">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-black text-slate-900">
                              {am ? 'ፎቶውን ያስተካክሉ' : 'Adjust Photo'}
                            </p>
                            <p className="text-xs text-slate-500 font-medium">
                              {am
                                ? 'ይጎትቱ እና ያስፋፉ። የፈለጉትን ቅርጽ ይምረጡ — ፎቶው በትዝታ ገጹ ላይ በዚህ ቅርጽ ይታያል።'
                                : 'Drag to move and zoom. Choose the shape you want — the photo keeps this shape on the Memories page.'}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={closeMemCrop}
                            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 shrink-0"
                            aria-label={am ? 'ዝጋ' : 'Cancel'}
                          >
                            <X className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>

                        <div>
                          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                            {am ? 'የፎቶ ቅርጽ' : 'Aspect Ratio'}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {MEMORY_CROP_RATIOS.map((option) => (
                              <button
                                key={option.key}
                                type="button"
                                onClick={() => selectMemCropRatio(option.key)}
                                aria-pressed={memCropRatioKey === option.key}
                                className={`min-h-9 rounded-full px-3 text-xs font-bold border transition-colors ${
                                  memCropRatioKey === option.key
                                    ? 'bg-pink-600 text-white border-pink-600'
                                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-pink-50 hover:border-pink-200'
                                }`}
                              >
                                {am ? option.labelAm : option.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex justify-center">
                          <div
                            className="relative overflow-hidden rounded-2xl bg-slate-900 touch-none cursor-move select-none"
                            style={{ width: memCropView.w, height: memCropView.h }}
                            onPointerDown={startMemCropDrag}
                            onPointerMove={moveMemCropDrag}
                            onPointerUp={endMemCropDrag}
                            onPointerCancel={endMemCropDrag}
                          >
                            <img
                              src={memCropSrc}
                              alt=""
                              draggable={false}
                              className="absolute max-w-none select-none pointer-events-none"
                              style={getMemCropStyle()}
                            />
                            <div className="absolute inset-0 ring-1 ring-inset ring-white/20 rounded-2xl pointer-events-none" aria-hidden="true" />
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                            {am ? 'ማሳደግ' : 'Zoom'}
                          </span>
                          <input
                            type="range"
                            min="1"
                            max="3"
                            step="0.01"
                            value={memCropZoom}
                            onChange={(e) => setMemCropZoom(parseFloat(e.target.value))}
                            className="flex-1 accent-pink-600"
                            aria-label={am ? 'ማሳደግ' : 'Zoom'}
                          />
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2 sm:justify-end">
                          <button
                            type="button"
                            onClick={closeMemCrop}
                            className="btn bg-slate-100 hover:bg-slate-200 text-slate-700 w-full sm:w-auto"
                          >
                            {am ? 'ሰርዝ' : 'Cancel'}
                          </button>
                          <button type="button" onClick={applyMemCrop} className="btn btn-pink w-full sm:w-auto">
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> {am ? 'ተግብር' : 'Apply & Use Photo'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Child Memory Grid — admin can drag cards to reorder */}
                  <p className="text-[11px] sm:text-xs text-slate-500 font-medium">
                    {am
                      ? 'ካርዶችን ይጎትቱ (ወይም ቀስቶቹን ይጠቀሙ) ቅደም ተከተላቸውን ለመቀየር። «ቅደም ተከተል አስቀምጥ» ይጫኑ — በ«የእኛ ትዝታዎች» ገጽ ላይ በዚሁ ቅደም ተከተል ይታያሉ። የተሰከሙ ትዝታዎች ሁልጊዜ ከፊት ይቆያሉ።'
                      : 'Drag cards (or use the arrows) to change their order. Press “Save Order” — the Our Memories page will show this order. Pinned memories always stay at the front.'}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {filteredChildMemories.map((m) => (
                      <div
                        key={m.id}
                        draggable
                        onDragStart={(e) => {
                          setDraggingChildMemoryCardId(m.id);
                          e.dataTransfer.effectAllowed = 'move';
                          e.dataTransfer.setData('text/plain', m.id);
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = 'move';
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          const sourceId = e.dataTransfer.getData('text/plain') || draggingChildMemoryCardId || '';
                          reorderChildMemoryCard(sourceId, m.id);
                          setDraggingChildMemoryCardId(null);
                        }}
                        onDragEnd={() => setDraggingChildMemoryCardId(null)}
                        className={`card overflow-hidden flex flex-col justify-between transition-all ${
                          draggingChildMemoryCardId === m.id ? 'opacity-40 scale-[0.98]' : ''
                        } ${draggingChildMemoryCardId && draggingChildMemoryCardId !== m.id ? 'ring-1 ring-pink-200' : ''}`}
                      >
                        <div className="flex items-center gap-1 border-b border-slate-100 bg-slate-50 px-2 py-1.5 select-none cursor-grab active:cursor-grabbing">
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                            <GripVertical className="w-3 h-3" aria-hidden="true" />
                            {am ? 'ይጎትቱ' : 'Drag to reorder'}
                          </span>
                          <span className="ml-auto inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveChildMemoryCard(m.id, -1)}
                              disabled={orderedChildMemories[0]?.id === m.id}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed"
                              aria-label={am ? 'ቀድሞ አድርግ' : 'Move earlier'}
                              title={am ? 'ቀድሞ አድርግ' : 'Move earlier'}
                            >
                              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveChildMemoryCard(m.id, 1)}
                              disabled={orderedChildMemories[orderedChildMemories.length - 1]?.id === m.id}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed"
                              aria-label={am ? 'ወደኋላ አድርግ' : 'Move later'}
                              title={am ? 'ወደኋላ አድርግ' : 'Move later'}
                            >
                              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </span>
                        </div>
                        <div className="relative bg-slate-50">
                          {m.video ? (
                            <>
                              <div className="flex justify-center">
                                <video
                                  src={m.video}
                                  poster={m.image}
                                  controls
                                  muted
                                  playsInline
                                  preload="metadata"
                                  className="block max-h-80 h-auto w-auto max-w-full object-contain"
                                />
                              </div>
                              <span className="absolute top-2 left-2 badge-pink !px-2 !py-0.5 text-[11px] shadow-md flex items-center gap-1">
                                <Video className="w-3 h-3" aria-hidden="true" />
                                {m.event}
                              </span>
                            </>
                          ) : (
                            <AdaptiveImageFrame
                              src={m.image}
                              alt={m.title}
                              meta={m.imageMeta?.[0]}
                              maxHeight="20rem"
                              frameClassName="bg-slate-50"
                              sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
                            >
                              <span className="absolute top-2 left-2 badge-pink !px-2 !py-0.5 text-[11px] shadow-md flex items-center gap-1">
                                {m.event}
                              </span>
                              {getChildrenMemoryImages(m).length > 1 && (
                                <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-slate-950/80 text-white text-[11px] font-bold px-2.5 py-1 shadow-md">
                                  <ImageIcon className="w-3 h-3" aria-hidden="true" />
                                  {getChildrenMemoryImages(m).length}
                                </span>
                              )}
                            </AdaptiveImageFrame>
                          )}
                        </div>
                        <div className="p-3 space-y-1 text-left">
                          <h5 className="font-bold text-sm text-slate-900 pt-1">{m.title}</h5>
                          <p className="text-[12px] text-slate-500 line-clamp-2">{m.description}</p>
                          <p className="text-[11px] text-slate-400">{m.date}</p>
                        </div>
                        <div className="p-3 pt-0 flex flex-wrap justify-between items-center gap-2 border-t border-slate-100">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                toggleChildrenMemoryPin(m.id);
                                setMemoryOrderDraft(null);
                              }}
                              className={`btn btn-xs min-h-11 ${m.pinned ? 'text-amber-600 bg-amber-50 hover:bg-amber-100' : 'text-slate-500 bg-slate-50 hover:bg-slate-100'}`}
                            >
                              <Pin className="w-3.5 h-3.5" aria-hidden="true" />
                              {m.pinned ? (am ? 'ተሰክቷል' : 'Pinned') : (am ? 'ሰካ' : 'Pin')}
                            </button>
                            <button
                              onClick={() => startEditChildMemory(m)}
                              className="btn btn-xs min-h-11 text-indigo-600 bg-indigo-50 hover:bg-indigo-100"
                            >
                              <Edit2 className="w-3.5 h-3.5" aria-hidden="true" /> {am ? 'አስተካክል' : 'Edit'}
                            </button>
                          </div>
                          <button
                            onClick={() => {
                              if (confirm(am ? 'ይህን የትዝታ ፎቶ ያጥፉ?' : 'Delete this memory photo?')) {
                                removeChildrenMemory(m.id);
                                setMemoryOrderDraft(null);
                              }
                            }}
                            className="btn btn-xs min-h-11 text-red-600 bg-red-50 hover:bg-red-100"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> {am ? 'አጥፋ' : 'Delete'}
                          </button>
                        </div>
                      </div>
                    ))}

                    {filteredChildMemories.length === 0 && (
                      <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
                        <Camera className="w-9 h-9 text-slate-300 mx-auto" aria-hidden="true" />
                        <p className="text-sm font-semibold text-slate-500 mt-3">
                          {am ? 'እስካሁን የትዝታ ፎቶ የለም።' : 'No memory photos yet.'}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                          {am ? 'ከላይ «አዲስ ትዝታ ጨምር» ይጫኑ።' : 'Click “Add Memory” above to add the first one.'}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Manage Filter Events */}
                  <div className="card p-5 space-y-3 text-left">
                    <div>
                      <h5 className="text-sm font-black text-slate-900 flex items-center gap-2">
                        <Edit2 className="w-4 h-4 text-pink-600" aria-hidden="true" />
                        {am ? 'የማጣሪያ ክስተቶችን አስተዳድር' : 'Manage Filter Events'}
                      </h5>
                      <p className="text-xs text-slate-500">
                        {am ? 'የእያንዳንዱን የማጣሪያ ስም ቀይረው ሁሉንም ተዛማጅ ፎቶዎች በአንድ ጊዜ ያስተካክሉ።' : 'Rename any filter to update every matching memory at once.'}
                      </p>
                    </div>
                    {childMemoryEvents.length === 0 ? (
                      <p className="text-xs text-slate-400">{am ? 'እስካሁን ክስተት የለም።' : 'No events yet.'}</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {childMemoryEvents.map((ev) => (
                          <form
                            key={ev}
                            onSubmit={(e) => {
                              e.preventDefault();
                              const data = new FormData(e.currentTarget);
                              handleRenameEvent(ev, String(data.get('event') || ''));
                            }}
                            className="flex items-center gap-2"
                          >
                            <input
                              name="event"
                              defaultValue={ev}
                              className="input flex-1"
                              aria-label={am ? 'የማጣሪያ ስም' : 'Filter name'}
                            />
                            <button type="submit" className="btn btn-sm min-h-11 btn-secondary">
                              <Save className="w-4 h-4" aria-hidden="true" /> {am ? 'አስቀምጥ' : 'Rename'}
                            </button>
                          </form>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: 3 CORE CAUSES & VISION MANAGEMENT */}
              {/* TAB 4: MEMORY GALLERY MANAGEMENT */}
              {!isStaff && activeTab === 'memories' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                      <h4 className="text-base font-black text-slate-900">Memory &amp; Photo Gallery Control</h4>
                      <p className="text-sm text-slate-500">Archive photos and video clips documenting class learning, worship &amp; holy events, and summer camp memories.</p>
                      <p className="text-xs text-slate-500 leading-relaxed mt-1">
                        The home-page billboard automatically selects up to 10 photos from the Memory Hub each month. Video memories are excluded, and the selection refreshes automatically when a new month begins.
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
                            <div className="w-24 h-16 rounded-lg overflow-hidden border border-indigo-200 bg-slate-50 flex items-center justify-center shrink-0">
                              {newPhotoImage ? (
                                <AdaptiveImageFrame
                                  src={newPhotoImage}
                                  alt="Memory preview"
                                  meta={newPhotoImageMeta}
                                  maxHeight="4rem"
                                  frameClassName="bg-slate-50"
                                  sizes="96px"
                                />
                              ) : (
                                <ImageIcon className="w-6 h-6 text-slate-300" aria-hidden="true" />
                              )}
                            </div>
                            <label className="btn btn-indigo cursor-pointer !mb-0">
                              {newPhotoImage ? 'Choose Different Photo' : 'Choose Photo'}
                              <input type="file" accept="image/*" className="hidden" onChange={handleMemoryPhotoUpload} />
                            </label>
                            {newPhotoImage && (
                              <button type="button" onClick={() => { setNewPhotoImage(''); setNewPhotoImageMeta(undefined); }} className="btn btn-xs min-h-11 bg-slate-200 hover:bg-slate-300 text-slate-700">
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
                              <video src={newPhotoVideo} poster={newPhotoImage || undefined} controls muted playsInline preload="metadata" className="w-24 h-16 rounded-lg bg-slate-50 border border-indigo-200 object-contain shrink-0" />
                            ) : (
                              <div className="w-24 h-16 rounded-lg border border-indigo-200 bg-slate-50 flex items-center justify-center shrink-0">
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
                            {videoUploadPercent !== null && (
                              <span className="text-xs font-bold text-indigo-600 tabular-nums">
                                Uploading video… {videoUploadPercent}%
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 font-medium">MP4/WebM clips up to 50 MB. A poster frame is generated if no photo is chosen. Videos load only when someone presses play, so the page stays fast.</p>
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
                          <div className="flex justify-center bg-slate-50">
                            <video
                              src={p.video}
                              poster={p.image}
                              controls
                              muted
                              playsInline
                              preload="metadata"
                              className="block h-auto max-h-72 w-auto max-w-full object-contain"
                            />
                          </div>
                        ) : (
                          <AdaptiveImageFrame
                            src={p.image}
                            alt={p.title}
                            meta={p.imageMeta?.[0]}
                            maxHeight="18rem"
                            frameClassName="bg-slate-50"
                            sizes="(min-width: 640px) 30vw, 100vw"
                          />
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

                  {/* Current Ethiopian month income snapshot */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
                    <div className="card p-4">
                      <span className="text-[11px] font-black uppercase text-slate-400 block">{am ? `${currentMonthInfo.nameAm} ገቢ` : `${currentMonthInfo.name} Income`}</span>
                      <span className="text-lg font-black text-emerald-700">{usdLabel(currentMonthIncome)}</span>
                      <span className="mt-1 block text-[11px] font-semibold text-slate-500">{currentMonthProofs.length} {am ? 'ስክሪንሾት' : 'screenshot(s)'} + {am ? 'በእጅ' : 'manual'}</span>
                    </div>
                    <div className="card p-4">
                      <span className="text-[11px] font-black uppercase text-slate-400 block">{am ? 'የዚህ ወር ወጪ' : 'Expenses This Month'}</span>
                      <span className="text-lg font-black text-rose-600">{usdLabel(currentMonthExpenses)}</span>
                      <span className="mt-1 block text-[11px] font-semibold text-slate-500">{am ? 'ቀሪ' : 'Balance'} {usdLabel(currentMonthBalance)}</span>
                    </div>
                    <div className="card p-4">
                      <span className="text-[11px] font-black uppercase text-slate-400 block">{am ? 'ጠቅላላ የተረጋገጠ ገቢ' : 'All-Time Approved Income'}</span>
                      <span className="text-lg font-black text-slate-900">{usdLabel(approvedProofTotal)}</span>
                      <span className="mt-1 block text-[11px] font-semibold text-slate-500">{am ? 'ከሁሉም ወራት' : 'Across all months'}</span>
                    </div>
                  </div>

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
              {!isStaff && activeTab === 'expenses' && (
                <div className="space-y-6">

                  {/* Expense summary: current Ethiopian month + all-time */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-left">
                    <div className="card p-4">
                      <span className="text-[11px] font-black uppercase text-slate-400 block">{am ? `${currentMonthInfo.nameAm} ገቢ` : `${currentMonthInfo.name} Income`}</span>
                      <span className="text-lg sm:text-xl font-black text-emerald-700">{usdLabel(currentMonthIncome)}</span>
                      <span className="mt-1 block text-[11px] font-semibold text-slate-500">{am ? 'የተረጋገጡ ስክሪንሾት + በእጅ' : 'Verified screenshots + manual income'}</span>
                    </div>
                    <div className="card p-4">
                      <span className="text-[11px] font-black uppercase text-slate-400 block">{am ? `${currentMonthInfo.nameAm} ወጪ` : `${currentMonthInfo.name} Expenses`}</span>
                      <span className="text-lg sm:text-xl font-black text-rose-600">-{usdLabel(currentMonthExpenses)}</span>
                      <span className="mt-1 block text-[11px] font-semibold text-slate-500">{am ? 'ቀሪ' : 'Balance'} {usdLabel(currentMonthBalance)}</span>
                    </div>
                    <div className="card p-4">
                      <span className="text-[11px] font-black uppercase text-slate-400 block">{am ? 'የቀረው ጠቅላላ' : 'Remaining Total Raised'}</span>
                      <span className="text-lg sm:text-xl font-black text-slate-900">{usdLabel(totalRaised)}</span>
                      <span className="mt-1 block text-[11px] font-semibold text-slate-500">{am ? 'ሁሉም ጊዜ' : 'All-time balance'}</span>
                    </div>
                    <div className="card p-4">
                      <span className="text-[11px] font-black uppercase text-slate-400 block">{am ? 'ጠቅላላ ወጪ' : 'All-Time Expenses'}</span>
                      <span className="text-lg sm:text-xl font-black text-rose-600">-{usdLabel(totalExpenses)}</span>
                      <span className="mt-1 block text-[11px] font-semibold text-slate-500">{expenses.length} {am ? 'መዝገቦች' : 'record(s)'}</span>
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
                          {am
                            ? `እያንዳንዱ ወጪ ወዲያውኑ ከጠቅላላው ይቀናሻል፤ በ${currentMonthInfo.nameAm} ወር ሒሳብ ውስጥም ይገባል።`
                            : `Each expense is subtracted from Total Raised immediately and counts in ${currentMonthInfo.name} (month ${currentEthMonth}) totals.`}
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
                              <p className="text-xs text-slate-500">{exp.category} • {ethiopianAndGregorianDateLabel(exp.timestamp)}</p>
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

              {/* TAB: MESSAGES — Gmail-style inbox, sent mail with attachments, and member signup/login activity */}
              {!isStaff && activeTab === 'inbox' && (
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                        <Mail className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h4 className="text-base font-black text-slate-900">{am ? 'መልእክቶች' : 'Messages'}</h4>
                        <p className="text-xs text-slate-500 font-medium">
                          {am
                            ? 'የገቡ የContact Us መልእክቶች፣ የተላኩ ኢሜይሎችን ከአባሪ ጋር፣ እና የአባላት መግቢያ/ምዝገባ ዝርዝር።'
                            : 'Inbox messages from Contact Us, sent emails with attachments, and member signup/login activity.'}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => openCompose()}
                        className="btn btn-sm btn-primary rounded-xl min-h-11"
                      >
                        <Mail className="w-4 h-4" aria-hidden="true" /> {am ? 'አዲስ መልእክት' : 'Compose'}
                      </button>
                      {onRefreshAdminData && (
                        <button
                          type="button"
                          onClick={refreshInbox}
                          disabled={inboxRefreshing}
                          className="btn btn-sm btn-secondary rounded-xl min-h-11"
                        >
                          <RefreshCw className={`w-4 h-4 ${inboxRefreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
                          {am ? 'አድስ' : 'Refresh'}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setInboxSection('inbox')}
                      className={`btn btn-sm min-h-11 rounded-xl ${inboxSection === 'inbox' ? 'btn-primary' : 'btn-secondary'}`}
                    >
                      <Inbox className="w-4 h-4" aria-hidden="true" /> {am ? 'የገቡ' : 'Inbox'} ({contactMessages.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setInboxSection('sent')}
                      className={`btn btn-sm min-h-11 rounded-xl ${inboxSection === 'sent' ? 'btn-primary' : 'btn-secondary'}`}
                    >
                      <Send className="w-4 h-4" aria-hidden="true" /> {am ? 'የተላኩ' : 'Sent'} ({sentMessages.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setInboxSection('activity')}
                      className={`btn btn-sm min-h-11 rounded-xl ${inboxSection === 'activity' ? 'btn-primary' : 'btn-secondary'}`}
                    >
                      <Bell className="w-4 h-4" aria-hidden="true" /> {am ? 'የአባላት እንቅስቃሴ' : 'Member Logins'} ({memberActivity.length})
                    </button>
                  </div>

                  {inboxSection === 'inbox' && (
                    <div className="space-y-4">
                      {contactMessages.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
                          <Mail className="w-9 h-9 text-slate-300 mx-auto" aria-hidden="true" />
                          <p className="text-sm font-semibold text-slate-500 mt-3">{am ? 'ገና የContact Us መልእክት የለም።' : 'No Contact Us messages yet.'}</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {contactMessages.map((msg) => {
                            const replied = msg.status === 'replied';
                            const canReply = !!msg.email && msg.email.trim() !== '';
                            return (
                              <div key={msg.id} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                  <div className="min-w-0 space-y-1">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <span className="font-black text-slate-900 text-sm">{msg.name}</span>
                                      <span className={`badge !px-2 !py-0.5 text-[10px] font-black uppercase ${replied ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>
                                        {replied ? (am ? 'ተመልሷል' : 'Replied') : (am ? 'አዲስ' : 'New')}
                                      </span>
                                      {msg.email_sent ? (
                                        <span className="text-[10px] font-bold text-emerald-600">{am ? 'ኢሜይል ተልኳል' : 'Email sent'}</span>
                                      ) : null}
                                    </div>
                                    <p className="text-xs text-slate-500 font-medium break-all">
                                      {canReply ? (
                                        <a href={`mailto:${msg.email}`} className="text-indigo-600 hover:underline">{msg.email}</a>
                                      ) : (
                                        <span>{am ? 'ኢሜይል አልተሰጠም' : 'No email provided'}</span>
                                      )}
                                      {msg.phone ? <> · {msg.phone}</> : null}
                                      <> · {inboxDateLabel(msg.created_at)}</>
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0">
                                    <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                                      <Clock className="w-3 h-3" aria-hidden="true" /> #{msg.id}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => { void handleDeleteAdminMessageClick('inbox', msg.id); }}
                                      disabled={deletingMessageKey !== null}
                                      className="w-9 h-9 rounded-full bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                                      aria-label={am ? 'መልእክቱን ሰርዝ' : 'Delete message'}
                                      title={am ? 'ሰርዝ' : 'Delete message'}
                                    >
                                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                                    </button>
                                  </div>
                                </div>

                                <div className="rounded-xl bg-slate-50 border border-slate-100 px-3 py-2">
                                  <p className="text-[11px] font-black uppercase tracking-wider text-slate-400">{am ? 'ርዕስ' : 'Subject'}</p>
                                  <p className="text-sm font-bold text-slate-900 break-words">{msg.subject}</p>
                                </div>

                                <p className="text-sm text-slate-700 font-normal whitespace-pre-line break-words">{msg.message}</p>

                                {canReply && (
                                  <div className="space-y-2">
                                    <button
                                      type="button"
                                      onClick={() => openCompose(msg)}
                                      className="btn btn-sm btn-secondary rounded-xl min-h-11"
                                    >
                                      <Reply className="w-4 h-4" aria-hidden="true" /> {am ? 'መልስ ስጥ' : 'Reply'}
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {inboxSection === 'sent' && (
                    <div className="space-y-3">
                      {sentMessages.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
                          <Send className="w-9 h-9 text-slate-300 mx-auto" aria-hidden="true" />
                          <p className="text-sm font-semibold text-slate-500 mt-3">{am ? 'ገና የተላከ መልእክት የለም።' : 'No sent messages yet.'}</p>
                        </div>
                      ) : (
                        sentMessages.map((msg) => (
                          <div key={msg.id} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="min-w-0 space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="badge !px-2 !py-0.5 text-[10px] font-black uppercase bg-emerald-100 text-emerald-700">
                                    {am ? 'ተልኳል' : 'Sent'}
                                  </span>
                                  <span className="text-xs text-slate-500 font-medium break-all">
                                    {am ? 'ወደ' : 'To'}: <a href={`mailto:${msg.recipient}`} className="text-indigo-600 hover:underline font-bold">{msg.recipient}</a>
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-400 font-medium">
                                  {msg.sent_by ? `${am ? 'ከ' : 'From'}: ${msg.sent_by} · ` : ''}{inboxDateLabel(msg.created_at)}
                                </p>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                                  <Clock className="w-3 h-3" aria-hidden="true" /> #{msg.id}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => { void handleDeleteAdminMessageClick('sent', msg.id); }}
                                  disabled={deletingMessageKey !== null}
                                  className="w-9 h-9 rounded-full bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                                  aria-label={am ? 'የተላከውን መልእክት ሰርዝ' : 'Delete sent message'}
                                  title={am ? 'ሰርዝ' : 'Delete message'}
                                >
                                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                                </button>
                              </div>
                            </div>

                            <div className="rounded-xl bg-slate-50 border border-slate-100 px-3 py-2">
                              <p className="text-[11px] font-black uppercase tracking-wider text-slate-400">{am ? 'ርዕስ' : 'Subject'}</p>
                              <p className="text-sm font-bold text-slate-900 break-words">{msg.subject}</p>
                            </div>

                            <p className="text-sm text-slate-700 font-normal whitespace-pre-line break-words">{msg.message}</p>

                            {msg.attachment_name && (
                              <div className="inline-flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 max-w-full">
                                <Paperclip className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                <span className="truncate">{msg.attachment_name}</span>
                                {!!msg.attachment_size && <span className="text-indigo-500 shrink-0">({attachmentSizeLabel(Number(msg.attachment_size))})</span>}
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {inboxSection === 'activity' && (
                    <div className="space-y-3">
                      {memberActivity.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
                          <Bell className="w-9 h-9 text-slate-300 mx-auto" aria-hidden="true" />
                          <p className="text-sm font-semibold text-slate-500 mt-3">{am ? 'ገና የአባላት እንቅስቃሴ የለም።' : 'No member signups or logins yet.'}</p>
                        </div>
                      ) : (
                        memberActivity.map((item) => (
                          <div key={item.id} className="rounded-2xl border border-slate-200 bg-white p-4 flex items-start gap-3">
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.event_type === 'signup' ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-indigo-700'}`}>
                              {item.event_type === 'signup' ? <Users className="w-4 h-4" aria-hidden="true" /> : <KeyRound className="w-4 h-4" aria-hidden="true" />}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-black text-slate-900 text-sm">{item.name || item.email || 'Member'}</span>
                                <span className={`badge !px-2 !py-0.5 text-[10px] font-black uppercase ${item.event_type === 'signup' ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-indigo-700'}`}>
                                  {item.event_type === 'signup' ? (am ? 'ተመዝግቧል' : 'Signed up') : (am ? 'ገብቷል' : 'Logged in')}
                                </span>
                              </div>
                              <p className="text-xs text-slate-500 font-medium break-all mt-0.5">
                                {item.email ? <a href={`mailto:${item.email}`} className="text-indigo-600 hover:underline">{item.email}</a> : null}
                                <> · {inboxDateLabel(item.created_at)}</>
                              </p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 8: SETTINGS — counters, bank channels & church contact information */}
              {!isStaff && activeTab === 'settings' && (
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
                        <p className="font-black text-slate-900 text-base break-all">admin@mmwnextgen.com</p>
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
                  <AdaptiveImageFrame
                    src={detailViewer.screenshot}
                    alt={detailViewer.title}
                    maxHeight="55vh"
                    frameClassName="rounded-2xl bg-white border border-slate-200"
                    sizes="(min-width: 768px) 42rem, 100vw"
                  />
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

        {/* Gmail-style compose / reply window */}
        {composeOpen && (
          <div
            className="absolute inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-2 sm:p-6"
            onClick={closeCompose}
          >
            <form
              onSubmit={(e) => { e.preventDefault(); void sendComposedMessage(); }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] border border-slate-200"
              role="dialog"
              aria-modal="true"
              aria-label={composeReplyId ? (am ? 'መልስ ስጥ' : 'Reply') : (am ? 'አዲስ መልእክት' : 'New Message')}
            >
              <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 bg-slate-900 text-white shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <h3 className="text-sm font-black truncate">
                    {composeReplyId ? (am ? 'መልስ ስጥ' : 'Reply') : (am ? 'አዲስ መልእክት' : 'New Message')}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={closeCompose}
                  disabled={composeSending}
                  className="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors disabled:opacity-40"
                  aria-label={am ? 'ዝጋ' : 'Close compose'}
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto min-h-0">
                <div className="flex items-center gap-2 px-4 sm:px-5 py-2.5 border-b border-slate-200">
                  <label htmlFor="compose-to" className="text-xs font-bold text-slate-400 w-12 shrink-0">{am ? 'ወደ' : 'To'}</label>
                  <input
                    id="compose-to"
                    type="email"
                    required
                    value={composeTo}
                    onChange={(e) => setComposeTo(e.target.value)}
                    placeholder="name@example.com"
                    className="flex-1 min-w-0 bg-transparent text-sm font-medium text-slate-900 outline-none placeholder:text-slate-400 min-h-10"
                    autoComplete="email"
                  />
                </div>

                <div className="flex items-center gap-2 px-4 sm:px-5 py-2.5 border-b border-slate-200">
                  <label htmlFor="compose-subject" className="text-xs font-bold text-slate-400 w-12 shrink-0">{am ? 'ርዕስ' : 'Subject'}</label>
                  <input
                    id="compose-subject"
                    type="text"
                    maxLength={180}
                    value={composeSubject}
                    onChange={(e) => setComposeSubject(e.target.value)}
                    placeholder={am ? 'ርዕስ (አማራጭ)' : 'Subject (optional)'}
                    className="flex-1 min-w-0 bg-transparent text-sm font-medium text-slate-900 outline-none placeholder:text-slate-400 min-h-10"
                  />
                </div>

                <div className="px-4 sm:px-5 py-3">
                  <label htmlFor="compose-body" className="sr-only">{am ? 'ጽሑፍ' : 'Message'}</label>
                  <textarea
                    id="compose-body"
                    required
                    rows={9}
                    maxLength={5000}
                    value={composeBody}
                    onChange={(e) => setComposeBody(e.target.value)}
                    placeholder={am ? 'መልእክትዎን እዚህ ይጻፉ...' : 'Write your message...'}
                    className="w-full bg-transparent text-sm text-slate-800 outline-none resize-y min-h-[180px] placeholder:text-slate-400 leading-relaxed"
                  />
                </div>

                {composeAttachment && (
                  <div className="mx-4 sm:mx-5 mb-3 flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 px-3 py-2">
                    <Paperclip className="w-4 h-4 text-indigo-600 shrink-0" aria-hidden="true" />
                    <span className="text-xs font-bold text-indigo-800 truncate flex-1">{composeAttachment.name}</span>
                    <span className="text-[11px] font-semibold text-indigo-500 shrink-0">{attachmentSizeLabel(composeAttachment.size)}</span>
                    <button
                      type="button"
                      onClick={() => setComposeAttachment(null)}
                      className="w-8 h-8 rounded-lg hover:bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0"
                      aria-label={am ? 'አባሪውን አስወግድ' : 'Remove attachment'}
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                )}

                {composeError && (
                  <div role="alert" className="mx-4 sm:mx-5 mb-3 rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-bold text-red-700">
                    {composeError}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3 border-t border-slate-200 bg-slate-50 shrink-0">
                <div className="flex items-center gap-1.5">
                  <label
                    htmlFor="compose-attachment"
                    className={`inline-flex items-center justify-center gap-1.5 min-h-11 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 text-xs font-bold cursor-pointer transition-colors ${composeSending ? 'opacity-50 pointer-events-none' : ''}`}
                    title={am ? 'አባሪ አያዝ' : 'Attach file (max 4 MB)'}
                  >
                    <Paperclip className="w-4 h-4" aria-hidden="true" />
                    <span className="hidden sm:inline">{am ? 'አባሪ' : 'Attach'}</span>
                    <input
                      id="compose-attachment"
                      type="file"
                      accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip"
                      className="hidden"
                      onChange={handleComposeAttachment}
                      disabled={composeSending}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={closeCompose}
                    disabled={composeSending}
                    className="w-11 h-11 rounded-xl hover:bg-slate-200 text-slate-500 hover:text-slate-700 flex items-center justify-center transition-colors disabled:opacity-40"
                    aria-label={am ? 'ሰርዝ' : 'Discard'}
                    title={am ? 'ሰርዝ' : 'Discard'}
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={composeSending}
                  className="btn btn-sm btn-primary rounded-xl min-h-11 px-5 disabled:opacity-60"
                >
                  <Send className={`w-4 h-4 ${composeSending ? 'animate-pulse' : ''}`} aria-hidden="true" />
                  {composeSending ? (am ? 'በመላክ ላይ...' : 'Sending...') : (am ? 'ላክ' : 'Send')}
                </button>
              </div>
            </form>
          </div>
        )}

      </motion.div>
    </div>
  );
}
