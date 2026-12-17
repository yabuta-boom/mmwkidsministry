import { Expense, PaymentProof } from './types';

/* Build a crisp, self-contained bank-transfer receipt as an SVG data URL so
   the demo payments always have a real screenshot the admin can inspect. */
function receiptDataUrl(opts: {
  amount: string;
  recipient: string;
  reference: string;
  date: string;
  status: string;
  accent: string;
}): string {
  const { amount, recipient, reference, date, status, accent } = opts;
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="640" height="440" viewBox="0 0 640 440" font-family="Arial, Helvetica, sans-serif">
  <rect width="640" height="440" fill="#e2e8f0"/>
  <rect x="40" y="24" width="560" height="392" rx="18" fill="#ffffff"/>
  <path d="M40 42a18 18 0 0 1 18-18h524a18 18 0 0 1 18 18v58H40z" fill="${accent}"/>
  <circle cx="86" cy="62" r="18" fill="#ffffff" opacity="0.92"/>
  <path d="M78 62l6 7 12-15" fill="none" stroke="${accent}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="116" y="58" fill="#ffffff" font-size="20" font-weight="700">Transfer Successful</text>
  <text x="116" y="80" fill="#ffffff" opacity="0.8" font-size="12">Mobile Banking &#8226; Payment Receipt</text>
  <text x="72" y="146" fill="#64748b" font-size="12" font-weight="700" letter-spacing="1">AMOUNT SENT</text>
  <text x="72" y="184" fill="#0f172a" font-size="34" font-weight="700">${amount}</text>
  <line x1="72" y1="208" x2="568" y2="208" stroke="#e2e8f0" stroke-width="1"/>
  <text x="72" y="240" fill="#64748b" font-size="13">Recipient</text>
  <text x="568" y="240" fill="#0f172a" font-size="13" font-weight="700" text-anchor="end">${recipient}</text>
  <text x="72" y="272" fill="#64748b" font-size="13">Reference</text>
  <text x="568" y="272" fill="#0f172a" font-size="13" font-weight="700" text-anchor="end">${reference}</text>
  <text x="72" y="304" fill="#64748b" font-size="13">Date</text>
  <text x="568" y="304" fill="#0f172a" font-size="13" font-weight="700" text-anchor="end">${date}</text>
  <text x="72" y="336" fill="#64748b" font-size="13">Status</text>
  <text x="568" y="336" fill="#059669" font-size="13" font-weight="700" text-anchor="end">${status}</text>
  <rect x="40" y="392" width="560" height="24" fill="#f8fafc"/>
  <text x="320" y="408" fill="#94a3b8" font-size="11" font-weight="700" text-anchor="middle">SAMPLE DATA &#8212; FOR ADMIN PREVIEW</text>
</svg>
`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export const INITIAL_PAYMENT_PROOFS: PaymentProof[] = [
  {
    id: 'proof-demo-1',
    donorName: 'Meron Tesfaye',
    amount: 500,
    goal: 'children',
    message: 'For school lunch and family support.',
    channel: 'Awash Bank',
    currency: 'USD',
    timestamp: '2026-12-01T09:20:00Z',
    status: 'verified',
    screenshot: receiptDataUrl({
      amount: '$500.00 USD',
      recipient: 'Ethiopia Meshualkiya Full Gospel Believer Local Church',
      reference: 'FT-2026-0041',
      date: '01 Dec 2026, 09:20 AM',
      status: 'Completed',
      accent: '#0f766e',
    }),
  },
  {
    id: 'proof-demo-2',
    donorName: 'Dawit Haile',
    amount: 1500,
    goal: 'school_build',
    message: 'Toward the new Kingdom School land.',
    channel: 'Berhan Bank',
    currency: 'ETB',
    timestamp: '2026-12-03T14:05:00Z',
    status: 'verified',
    screenshot: receiptDataUrl({
      amount: '1,500.00 ETB',
      recipient: 'Ethiopia Meshualkiya Full Gospel Believer Local Church',
      reference: 'FT-2026-0058',
      date: '03 Dec 2026, 02:05 PM',
      status: 'Completed',
      accent: '#4338ca',
    }),
  },
  {
    id: 'proof-demo-3',
    donorName: 'Sara Mekonnen',
    amount: 120,
    goal: 'classroom_renovation',
    message: 'For new Sunday school chairs.',
    channel: 'Awash Bank',
    currency: 'USD',
    timestamp: '2026-12-06T11:40:00Z',
    status: 'received',
    screenshot: receiptDataUrl({
      amount: '$120.00 USD',
      recipient: 'Ethiopia Meshualkiya Full Gospel Believer Local Church',
      reference: 'FT-2026-0072',
      date: '06 Dec 2026, 11:40 AM',
      status: 'Completed',
      accent: '#b45309',
    }),
  },
];

export const INITIAL_EXPENSES: Expense[] = [
  {
    id: 'exp-demo-1',
    title: 'School chairs (12)',
    amount: 480,
    category: 'Education',
    note: 'Replacement chairs for the Sunday school classroom.',
    timestamp: '2026-12-02T10:15:00Z',
  },
  {
    id: 'exp-demo-2',
    title: 'Children lunch program',
    amount: 320,
    category: 'Food & Meals',
    note: 'One week of meals for the kids.',
    timestamp: '2026-12-04T12:30:00Z',
  },
  {
    id: 'exp-demo-3',
    title: 'Choir transport',
    amount: 120,
    category: 'Transport',
    timestamp: '2026-12-07T08:00:00Z',
  },
];
