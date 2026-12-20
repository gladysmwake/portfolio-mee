import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Send,
  Calendar,
  Copy,
  Check,
  Download,
  ExternalLink,
  Mail,
  Clock,
  MapPin,
  AlertCircle,
} from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { useExperienceStore } from '../store/useExperienceStore';
import { soundEngine } from '../audio/soundEngine';

const MEETUP_TYPES = [
  { id: 'intro', label: '15-min Intro Chat', mins: 15, desc: 'Quick hello & mutual fit' },
  { id: 'role', label: '30-min Role / Project Call', mins: 30, desc: 'Backend, UI/UX or MindBloom deep-dive' },
  { id: 'coffee', label: 'Coffee in Mombasa', mins: 45, desc: 'In-person chat near town/Nyali' },
] as const;

const TIME_SLOTS = [
  { label: '10:00 AM', hour: 10, minute: 0 },
  { label: '11:30 AM', hour: 11, minute: 30 },
  { label: '2:00 PM', hour: 14, minute: 0 },
  { label: '4:00 PM', hour: 16, minute: 0 },
  { label: '5:30 PM', hour: 17, minute: 30 },
];

function getNextWeekdays(count = 8): { iso: string; day: string; dateLabel: string }[] {
  const days: { iso: string; day: string; dateLabel: string }[] = [];
  const cursor = new Date();
  cursor.setDate(cursor.getDate() + 1);
  while (days.length < count) {
    const dow = cursor.getDay();
    if (dow !== 0 && dow !== 6) {
      const y = cursor.getFullYear();
      const m = String(cursor.getMonth() + 1).padStart(2, '0');
      const d = String(cursor.getDate()).padStart(2, '0');
      days.push({
        iso: `${y}-${m}-${d}`,
        day: cursor.toLocaleDateString('en-US', { weekday: 'short' }),
        dateLabel: cursor.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

/** Formats EAT (UTC+3) local date + time into UTC YYYYMMDDTHHMMSSZ for .ics and Google Calendar. */
function toUtcStamp(dateIso: string, hour: number, minute: number, addMinutes = 0): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  // Africa/Nairobi (Mombasa) is always UTC+3 with no DST.
  const utcMs = Date.UTC(y, m - 1, d, hour - 3, minute + addMinutes, 0);
  const dt = new Date(utcMs);
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    dt.getUTCFullYear().toString() +
    pad(dt.getUTCMonth() + 1) +
    pad(dt.getUTCDate()) +
    'T' +
    pad(dt.getUTCHours()) +
    pad(dt.getUTCMinutes()) +
    '00Z'
  );
}

function downloadIcsFile(
  title: string,
  description: string,
  location: string,
  startUtc: string,
  endUtc: string
) {
  const escape = (s: string) =>
    s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Gladys Mwake//Portfolio//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@gladysmwake.portfolio`,
    `DTSTAMP:${toUtcStamp(new Date().toISOString().slice(0, 10), 12, 0)}`,
    `DTSTART:${startUtc}`,
    `DTEND:${endUtc}`,
    `SUMMARY:${escape(title)}`,
    `DESCRIPTION:${escape(description)}`,
    `LOCATION:${escape(location)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'gladys-mwake-meetup.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

async function sendToInbox(payload: Record<string, string>): Promise<{ ok: boolean; error?: string }> {
  const web3Key = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_WEB3FORMS_KEY;

  try {
    if (web3Key) {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: web3Key, ...payload }),
      });
      const json = await res.json();
      return json.success ? { ok: true } : { ok: false, error: json.message || 'Could not send message.' };
    }

    // Zero-config FormSubmit AJAX endpoint delivering directly to gladysk2004@gmail.com
    const res = await fetch(`https://formsubmit.co/ajax/${PROFILE.email}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        _template: 'table',
        _captcha: 'false',
        ...payload,
      }),
    });
    const json = await res.json();
    if (res.ok && (json.success === 'true' || json.success === true)) {
      return { ok: true };
    }
    return {
      ok: false,
      error: json.message || 'Email relay needs one-time activation or is unreachable right now.',
    };
  } catch {
    return {
      ok: false,
      error: 'Network request could not reach the email relay — you can send directly via your email app below.',
    };
  }
}

export function ContactModal() {
  const contactOpen = useExperienceStore((s) => s.contactOpen);
  const contactTab = useExperienceStore((s) => s.contactTab);
  const closeContact = useExperienceStore((s) => s.closeContact);
  const setContactTab = useExperienceStore((s) => s.setContactTab);
  const soundEnabled = useExperienceStore((s) => s.soundEnabled);

  const weekdays = useMemo(() => getNextWeekdays(8), []);

  // Message form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Junior Backend / Software Engineering Role');
  const [message, setMessage] = useState('');
  const [msgStatus, setMsgStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [msgError, setMsgError] = useState('');
  const [copied, setCopied] = useState(false);

  // Meetup form state
  const [meetTypeId, setMeetTypeId] = useState<'intro' | 'role' | 'coffee'>('intro');
  const [dateIso, setDateIso] = useState(weekdays[0].iso);
  const [slotLabel, setSlotLabel] = useState(TIME_SLOTS[1].label);
  const [meetName, setMeetName] = useState('');
  const [meetEmail, setMeetEmail] = useState('');
  const [meetNote, setMeetNote] = useState('');
  const [meetStatus, setMeetStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [meetError, setMeetError] = useState('');

  const meetType = MEETUP_TYPES.find((m) => m.id === meetTypeId)!;
  const chosenDay = weekdays.find((d) => d.iso === dateIso) || weekdays[0];
  const chosenSlot = TIME_SLOTS.find((s) => s.label === slotLabel) || TIME_SLOTS[0];

  const startUtc = toUtcStamp(dateIso, chosenSlot.hour, chosenSlot.minute, 0);
  const endUtc = toUtcStamp(dateIso, chosenSlot.hour, chosenSlot.minute, meetType.mins);
  const eventTitle = `${meetType.label} — Gladys Mwake & ${meetName || 'Guest'}`;
  const eventLocation = meetTypeId === 'coffee' ? 'Mombasa, Kenya (Nyali / Town)' : 'Google Meet / Video Call';
  const eventDesc = `Scheduled via Gladys Mwake's portfolio.\nGuest: ${meetName || 'Guest'} (${meetEmail || 'no email provided'})\nTime: ${chosenDay.day}, ${chosenDay.dateLabel} at ${slotLabel} EAT (UTC+3)\nNotes: ${meetNote || 'None'}`;

  const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    eventTitle
  )}&dates=${startUtc}/${endUtc}&details=${encodeURIComponent(eventDesc)}&location=${encodeURIComponent(
    eventLocation
  )}&add=${encodeURIComponent(PROFILE.email)}`;

  const msgMailto = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
    `[Portfolio] ${topic} — ${name || 'Visitor'}`
  )}&body=${encodeURIComponent(`${message}\n\nFrom: ${name} (${email})`)}`;

  const meetMailto = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
    `[Meetup Request] ${meetType.label} on ${chosenDay.day} ${chosenDay.dateLabel} at ${slotLabel} EAT`
  )}&body=${encodeURIComponent(eventDesc)}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      if (soundEnabled) soundEngine.playPop(580);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setMsgStatus('sending');
    setMsgError('');
    const result = await sendToInbox({
      _subject: `[Portfolio] ${topic} from ${name}`,
      Name: name,
      Email: email,
      Topic: topic,
      Message: message,
    });
    if (result.ok) {
      setMsgStatus('sent');
      if (soundEnabled) soundEngine.playWinChime();
    } else {
      setMsgStatus('error');
      setMsgError(result.error || 'Could not reach the email relay.');
    }
  };

  const handleBookMeetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!meetName.trim() || !meetEmail.trim()) return;
    setMeetStatus('sending');
    setMeetError('');
    const result = await sendToInbox({
      _subject: `[Meetup] ${meetType.label} — ${chosenDay.day} ${chosenDay.dateLabel} at ${slotLabel} EAT`,
      Type: meetType.label,
      When: `${chosenDay.day}, ${chosenDay.dateLabel} · ${slotLabel} EAT (UTC+3)`,
      Location: eventLocation,
      Name: meetName,
      Email: meetEmail,
      Notes: meetNote || 'None',
    });
    if (result.ok) {
      setMeetStatus('sent');
      if (soundEnabled) soundEngine.playWinChime();
    } else {
      setMeetStatus('error');
      setMeetError(result.error || 'Email relay could not send automatically.');
    }
  };

  return (
    <AnimatePresence>
      {contactOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeContact}
            className="fixed inset-0 z-50 bg-[#14271F]/60 backdrop-blur-sm"
          />

          <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.97 }}
              transition={{ duration: 0.22 }}
              role="dialog"
              aria-modal="true"
              aria-label="Contact and Meetup with Gladys"
              className="pointer-events-auto flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border-2 border-[#261C17] bg-[#FAF6F0] text-[#18211C] shadow-2xl"
            >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between border-b-2 border-[#261C17] bg-[#1F3A2E] px-5 py-3 text-[#FAF6F0]">
              <div>
                <h2 className="font-display text-xl font-semibold">Let&apos;s Connect</h2>
                <p className="text-xs text-[#D7E2D9]">
                  Direct to {PROFILE.email} · {PROFILE.location} (EAT / UTC+3)
                </p>
              </div>
              <button
                onClick={closeContact}
                aria-label="Close contact dialog"
                className="rounded-full border border-[#FAF6F0]/30 p-1.5 text-[#FAF6F0] hover:bg-[#FAF6F0] hover:text-[#1F3A2E]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tabs + Copy Email */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFD7C8] bg-[#F2EBE0] px-5 py-2.5">
              <div className="flex gap-1.5">
                <button
                  onClick={() => setContactTab('message')}
                  className={`flex items-center gap-1.5 rounded-full border-2 px-4 py-1.5 text-xs font-bold transition ${
                    contactTab === 'message'
                      ? 'border-[#261C17] bg-[#1F3A2E] text-[#FAF6F0]'
                      : 'border-transparent text-[#3B4740] hover:bg-[#E5DCD0]'
                  }`}
                >
                  <Send className="h-3.5 w-3.5" />
                  Send Message
                </button>
                <button
                  onClick={() => setContactTab('meetup')}
                  className={`flex items-center gap-1.5 rounded-full border-2 px-4 py-1.5 text-xs font-bold transition ${
                    contactTab === 'meetup'
                      ? 'border-[#261C17] bg-[#F2CC8F] text-[#261C17]'
                      : 'border-transparent text-[#3B4740] hover:bg-[#E5DCD0]'
                  }`}
                >
                  <Calendar className="h-3.5 w-3.5" />
                  Book a Meetup
                </button>
              </div>

              <button
                onClick={handleCopyEmail}
                className="flex items-center gap-1.5 rounded-full border border-[#C9C0B0] bg-[#FAF6F0] px-3 py-1 text-[11px] font-semibold text-[#18211C] hover:bg-[#E5ECE6]"
              >
                {copied ? <Check className="h-3 w-3 text-[#2E6F52]" /> : <Copy className="h-3 w-3" />}
                {copied ? 'Copied!' : 'Copy email'}
              </button>
            </div>

            {/* Body */}
            <div className="overflow-y-auto p-4 sm:p-5">
              {contactTab === 'message' && (
                <form onSubmit={handleSendMessage} className="space-y-3.5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-xs font-bold text-[#1F3A2E]">Your name *</span>
                      <input
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Jane Doe"
                        className="w-full rounded-xl border-2 border-[#D2C9BA] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#1F3A2E]"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-bold text-[#1F3A2E]">Your email *</span>
                      <input
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="w-full rounded-xl border-2 border-[#D2C9BA] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#1F3A2E]"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="mb-1 block text-xs font-bold text-[#1F3A2E]">Topic</span>
                    <select
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full rounded-xl border-2 border-[#D2C9BA] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#1F3A2E]"
                    >
                      <option>Junior Backend / Software Engineering Role</option>
                      <option>UI/UX Design or Product Collaboration</option>
                      <option>MindBloom Inquiry / Feedback</option>
                      <option>Just saying hello</option>
                    </select>
                  </label>

                  <label className="block">
                    <span className="mb-1 block text-xs font-bold text-[#1F3A2E]">Message *</span>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell me what you're building or what you'd love to chat about..."
                      className="w-full rounded-xl border-2 border-[#D2C9BA] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#1F3A2E]"
                    />
                  </label>

                  {msgStatus === 'sent' && (
                    <div className="rounded-xl border border-[#2E6F52] bg-[#E5ECE6] px-4 py-3 text-xs font-semibold text-[#1F3A2E]">
                      Message sent straight to {PROFILE.email}. Thank you — Gladys will reply soon!
                    </div>
                  )}

                  {msgStatus === 'error' && (
                    <div className="flex flex-col gap-2 rounded-xl border border-[#C97A4A] bg-[#F9E7D7] px-4 py-3 text-xs text-[#6B3719]">
                      <div className="flex items-start gap-2 font-semibold">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{msgError}</span>
                      </div>
                      <a
                        href={msgMailto}
                        className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#261C17] bg-[#FAF6F0] px-3 py-1 font-bold text-[#18211C] hover:bg-[#F2CC8F]"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        Send via Email App instead
                      </a>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <a
                      href={msgMailto}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E7B6A] hover:text-[#1F3A2E] hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Prefer your own email app?
                    </a>

                    <button
                      type="submit"
                      disabled={msgStatus === 'sending'}
                      className="flex items-center gap-2 rounded-full border-2 border-[#261C17] bg-[#1F3A2E] px-6 py-2.5 text-sm font-bold text-[#FAF6F0] transition hover:bg-[#2E5443] disabled:opacity-60"
                    >
                      <Send className="h-4 w-4" />
                      {msgStatus === 'sending' ? 'Sending...' : 'Send Message'}
                    </button>
                  </div>
                </form>
              )}

              {contactTab === 'meetup' && (
                <form onSubmit={handleBookMeetup} className="space-y-3">
                  {/* Meeting Type */}
                  <div className="grid gap-2 sm:grid-cols-3">
                    {MEETUP_TYPES.map((mt) => (
                      <button
                        type="button"
                        key={mt.id}
                        onClick={() => setMeetTypeId(mt.id)}
                        className={`rounded-2xl border-2 p-2.5 text-left transition ${
                          meetTypeId === mt.id
                            ? 'border-[#261C17] bg-[#F2CC8F]'
                            : 'border-[#D8D0C2] bg-[#FAF6F0] hover:bg-[#F2EBE0]'
                        }`}
                      >
                        <p className="text-xs font-bold text-[#18211C]">{mt.label}</p>
                        <p className="mt-0.5 text-[10px] text-[#4F5953]">{mt.desc}</p>
                      </button>
                    ))}
                  </div>

                  {/* Date picker */}
                  <div>
                    <p className="mb-1.5 text-xs font-bold text-[#1F3A2E]">Pick a day</p>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {weekdays.map((d) => (
                        <button
                          type="button"
                          key={d.iso}
                          onClick={() => setDateIso(d.iso)}
                          className={`shrink-0 rounded-xl border-2 px-3 py-2 text-center transition ${
                            dateIso === d.iso
                              ? 'border-[#261C17] bg-[#1F3A2E] text-[#FAF6F0]'
                              : 'border-[#D8D0C2] bg-white text-[#18211C] hover:bg-[#F2EBE0]'
                          }`}
                        >
                          <span className="block text-[10px] uppercase opacity-80">{d.day}</span>
                          <span className="block text-xs font-bold">{d.dateLabel}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Time slots */}
                  <div>
                    <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#1F3A2E]">
                      <Clock className="h-3.5 w-3.5" />
                      Time (Mombasa / EAT, UTC+3)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {TIME_SLOTS.map((s) => (
                        <button
                          type="button"
                          key={s.label}
                          onClick={() => setSlotLabel(s.label)}
                          className={`rounded-full border-2 px-3.5 py-1 text-xs font-semibold transition ${
                            slotLabel === s.label
                              ? 'border-[#261C17] bg-[#1F3A2E] text-[#FAF6F0]'
                              : 'border-[#D8D0C2] bg-white text-[#18211C] hover:bg-[#F2EBE0]'
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Guest details */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      required
                      value={meetName}
                      onChange={(e) => setMeetName(e.target.value)}
                      placeholder="Your name *"
                      className="w-full rounded-xl border-2 border-[#D2C9BA] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#1F3A2E]"
                    />
                    <input
                      required
                      type="email"
                      value={meetEmail}
                      onChange={(e) => setMeetEmail(e.target.value)}
                      placeholder="Your email *"
                      className="w-full rounded-xl border-2 border-[#D2C9BA] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#1F3A2E]"
                    />
                  </div>
                  <input
                    value={meetNote}
                    onChange={(e) => setMeetNote(e.target.value)}
                    placeholder="Optional topic or preferred café/link"
                    className="w-full rounded-xl border-2 border-[#D2C9BA] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#1F3A2E]"
                  />

                  <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#5E7B6A]">
                    <MapPin className="h-3.5 w-3.5" />
                    {eventLocation} · {chosenDay.day}, {chosenDay.dateLabel} at {slotLabel} EAT ({meetType.mins} min)
                  </p>

                  {meetStatus === 'sent' && (
                    <div className="space-y-2 rounded-xl border border-[#2E6F52] bg-[#E5ECE6] p-3.5 text-xs font-semibold text-[#1F3A2E]">
                      <p>
                        Meetup request sent to {PROFILE.email}! Add it to your calendar right now:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <a
                          href={gcalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#261C17] bg-[#F2CC8F] px-3 py-1 text-xs font-bold text-[#261C17]"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Google Calendar
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            downloadIcsFile(eventTitle, eventDesc, eventLocation, startUtc, endUtc)
                          }
                          className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#261C17] bg-white px-3 py-1 text-xs font-bold text-[#18211C]"
                        >
                          <Download className="h-3 w-3" />
                          Download .ics invite
                        </button>
                      </div>
                    </div>
                  )}

                  {meetStatus === 'error' && (
                    <div className="flex flex-col gap-2 rounded-xl border border-[#C97A4A] bg-[#F9E7D7] p-3.5 text-xs text-[#6B3719]">
                      <span className="font-semibold">{meetError}</span>
                      <div className="flex flex-wrap gap-2">
                        <a
                          href={gcalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-[#261C17] bg-[#F2CC8F] px-3 py-1 font-bold text-[#261C17]"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Google Calendar
                        </a>
                        <a
                          href={meetMailto}
                          className="inline-flex items-center gap-1 rounded-full border border-[#261C17] bg-white px-3 py-1 font-bold text-[#18211C]"
                        >
                          <Mail className="h-3 w-3" />
                          Email request
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Always-working calendar actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E1D9CB] pt-3">
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={gcalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-[#CFC5B4] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#1F3A2E] hover:bg-[#F2EBE0]"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Google Cal
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          downloadIcsFile(eventTitle, eventDesc, eventLocation, startUtc, endUtc)
                        }
                        className="inline-flex items-center gap-1 rounded-full border border-[#CFC5B4] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#1F3A2E] hover:bg-[#F2EBE0]"
                      >
                        <Download className="h-3 w-3" />
                        .ics Invite
                      </button>
                    </div>

                    <button
                      type="submit"
                      disabled={meetStatus === 'sending'}
                      className="flex items-center gap-2 rounded-full border-2 border-[#261C17] bg-[#1F3A2E] px-5 py-2 text-xs font-bold text-[#FAF6F0] hover:bg-[#2E5443] disabled:opacity-60"
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      {meetStatus === 'sending' ? 'Requesting...' : 'Send Meetup Request'}
                    </button>
                  </div>
                </form>
              )}
            </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
