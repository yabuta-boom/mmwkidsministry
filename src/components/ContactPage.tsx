import React, { useState } from 'react';
import { motion } from 'motion/react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2, Navigation, Copy, Check, Loader2, AlertCircle } from 'lucide-react';
import { useLanguage } from '../LanguageContext';
import { CHURCH_PLUS_CODE, CHURCH_MAPS_URL } from '../data';
import { sendContactMessage } from '../api';

const CONTACT_EMAIL = 'admin@mmwnextgen.com';

export default function ContactPage() {
  const { t, language } = useLanguage();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = CONTACT_EMAIL;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {
        // Clipboard unavailable; the email is still visible and selectable.
      }
      document.body.removeChild(textarea);
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !message.trim()) {
      setSubmitError(
        language === 'am'
          ? 'እባክዎ ስምዎንና መልእክትዎን ይሙሉ።'
          : 'Please fill in your name and message.'
      );
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    const result = await sendContactMessage({
      name: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      subject,
      message: message.trim(),
    });
    setSubmitting(false);

    if (!result.ok) {
      setSubmitError(
        language === 'am'
          ? 'መልእክቱን መላክ አልተቻለም። እባክዎ እንደገና ይሞክሩ ወይም በቀጥታ ወደ admin@mmwnextgen.com ይጻፉ።'
          : (result.error || 'We could not send your message right now. Please try again.')
      );
      return;
    }

    setSubmitted(true);
    setFullName('');
    setEmail('');
    setPhone('');
    setMessage('');
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pt-4 pb-10 sm:pt-10 sm:pb-14 px-4 sm:px-6 lg:px-8 text-left">
      <div className="max-w-7xl mx-auto space-y-10">

        {/* Page Header */}
        <div className="text-center max-w-3xl mx-auto space-y-5">
          <h1 className="text-2xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            {language === 'am' ? (
              <>ከመጋቢዎችና ከሰንበት ትምህርት ቤት <span className="text-indigo-600">አገልግሎት ቡድናችን</span> ጋር ይገናኙ</>
            ) : (
              <>Get in Touch with Our <span className="text-indigo-600">Sunday School Team</span></>
            )}
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

          {/* Left Column: Direct Contact Info Cards */}
          <div className="order-2 md:order-1 space-y-6">

            <div
              className="card p-6 flex items-start gap-4 hover:border-indigo-300 hover:shadow-card-hover transition-all group"
            >
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <MapPin className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-1.5 flex-1">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">{t('contact.location_title')}</span>
                <h3 className="text-base font-black text-slate-900">{t('nav.church_name')}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{t('contact.location_val')}</p>
                <a
                  href={CHURCH_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 px-3.5 py-2 text-sm font-bold hover:bg-indigo-100 transition-colors min-h-11"
                >
                  <Navigation className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {language === 'am' ? `አቅጣጫ ይቅዱ • ${CHURCH_PLUS_CODE}` : `Get Directions • ${CHURCH_PLUS_CODE}`}
                </a>
              </div>
            </div>

<div className="card p-6 flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Phone className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">{t('contact.phone_title')}</span>
                  <a
                    href="tel:+251907082821"
                    className="text-base font-black text-slate-900 hover:text-emerald-700 min-h-[44px] inline-flex items-center transition-colors"
                  >
                    0907082821
                  </a>
                </div>
              </div>

<div className="card p-6 flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Mail className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="space-y-2 flex-1 min-w-0">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-600">{t('contact.email_title')}</span>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href="mailto:admin@mmwnextgen.com"
                      className="text-base font-black text-slate-900 hover:text-amber-700 break-all transition-colors"
                    >
                      admin@mmwnextgen.com
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100 transition-colors cursor-pointer min-h-9"
                      aria-label={language === 'am' ? 'የኢሜይል አድራሻ ቅዳ' : 'Copy email address'}
                    >
                      {copiedEmail ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                      {copiedEmail ? (language === 'am' ? 'ተቀድቷል' : 'Copied') : (language === 'am' ? 'ቅዳ' : 'Copy')}
                    </button>
                  </div>
                  <p className="text-sm text-slate-600 font-medium leading-relaxed">
                    {language === 'am'
                      ? 'የአስተዳዳሪ ኢሜይል — ከዚህ ገጽ የሚላኩ መልእክቶች ይህንን አድራሻ ይደርሳሉ።'
                      : 'Admin inbox — messages sent from this page are delivered here.'}
                  </p>
                </div>
              </div>

            <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-card space-y-4">
              <div className="flex items-center gap-2.5">
                <Clock className="w-5 h-5 text-amber-400" aria-hidden="true" />
                <h3 className="text-base font-black text-white">
                  {language === 'am' ? 'የሰንበት ትምህርት ቤት የአገልግሎት ሰዓታት' : 'Sunday School & Gathering Hours'}
                </h3>
              </div>
              <div className="space-y-3 text-sm text-slate-300 font-medium border-t border-slate-800 pt-4">
                <p className="flex flex-col gap-1 sm:flex-row sm:justify-between">
                  <span>{language === 'am' ? 'የእሁድ ጠዋት ክፍለ ጊዜ:' : 'Sundays Morning Session:'}</span>
                  <strong className="text-amber-300">8:00 AM - 12:30 PM</strong>
                </p>
              </div>
            </div>

          </div>

          {/* Right Column: Interactive Contact Form */}
          <div className="order-1 md:order-2 md:col-span-2 card p-5 sm:p-8 space-y-6">

            <div>
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">{t('contact.form.title')}</h3>
              <p className="text-sm text-slate-500 font-medium mt-1">
                {language === 'am' ? 'የሰንበት ትምህርት ቤት አስተዳደራችንና አገልጋዮች መልእክትዎን በፍጥነት ይመለከታሉ።' : 'Our Sunday school administration and Yeabsira Mekbib review all messages promptly.'}
              </p>
            </div>

            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-emerald-50 border border-emerald-200 rounded-2xl p-10 text-center space-y-4"
              >
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
                </div>
                <h3 className="text-2xl font-black text-emerald-950">
                  {language === 'am' ? 'ስለተገናኙን እናመሰግናለን!' : 'Thank You for Reaching Out!'}
                </h3>
                <p className="text-sm text-emerald-800 font-medium max-w-md mx-auto leading-relaxed">
                  {language === 'am'
                    ? 'መልእክትዎ ወደ admin@mmwnextgen.com ተልኳል፤ እግዚአብሔር አብዝቶ ይባርክዎት!'
                    : 'Your message has been sent to admin@mmwnextgen.com. Our church office will review it and reply soon. May God richly bless you!'}
                </p>
                <button onClick={() => setSubmitted(false)} className="btn btn-success">
                  {language === 'am' ? 'ሌላ መልእክት ላክ' : 'Send Another Message'}
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5 text-sm font-medium">

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="label">{t('contact.form.name')} *</label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={language === 'am' ? 'ምሳሌ፡ ዮሐንስ መኮንን' : 'e.g. Yohannes Mekonnen'}
                      className="input"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="label">{t('contact.form.email')}</label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your.email@example.com"
                      className="input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-phone" className="label">{t('contact.form.phone')}</label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+251 91 ..."
                      className="input"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-subject" className="label">{t('contact.form.subject')}</label>
                    <select
                      id="contact-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="input"
                    >
                      <option value="General Inquiry">{language === 'am' ? 'ጠቅላላ ጥያቄ' : 'General Sunday School Inquiry'}</option>
                      <option value="Monthly Covenant Partnership">{language === 'am' ? 'የወርሃዊ ኪዳን አጋርነት' : 'Monthly Covenant Partnership'}</option>
                      <option value="School Building Campaign">{language === 'am' ? 'የህንፃ ግንባታ ፕሮጀክት' : 'Category 2: School Building Campaign'}</option>
                      <option value="Prayer Request">{language === 'am' ? 'የጸሎት ርዕስ' : 'Prayer Request for Leadership Team'}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="label">{t('contact.form.message')} *</label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={language === 'am' ? 'መልእክትዎን፣ የጸሎት ርዕስዎን ወይም ጥያቄዎን እዚህ ይፃፉ...' : 'Write your message, prayer request, or question here...'}
                    className="textarea"
                  />
                </div>

                {submitError && (
                  <div role="alert" className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm font-semibold text-red-700 flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn-lg btn-primary w-full sm:w-auto disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Send className="w-4 h-4" aria-hidden="true" />
                    )}
                    {submitting
                      ? (language === 'am' ? 'በመላክ ላይ...' : 'Sending...')
                      : t('contact.form.btn')}
                  </button>
                </div>

              </form>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}
