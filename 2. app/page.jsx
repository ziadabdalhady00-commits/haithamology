'use client';
import { useState, useEffect } from 'react';

// ============ حط روابطك هنا ============
const TEACHER_IMG = '';     // صورة المستر: '/haitham.jpg' (من فولدر public) أو رابط مباشر للصورة
const DEMO_VIDEO_URL = '';  // رابط يوتيوب لحصة الشهر الأول: 'https://youtu.be/XXXXXXXXXXX'
// ========================================

// بيستخرج كود الفيديو من أي شكل لرابط يوتيوب
const YOUTUBE_ID = DEMO_VIDEO_URL.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([\w-]{11})/)?.[1];

// ===== إعدادات أخرى =====
const WALLET = '010XXXXXXXX';
const PRICE = 180;
// ملف كل محاضرة يتحط في خانة pdf تحت، مثال: '/unit1.pdf'

const MONTHS = [
  { id: 1, name: 'الشهر الأول', units: 'Unit 1 & 2', desc: 'Grammar & Vocab', free: true, pdf: '' },
  { id: 2, name: 'الشهر الثاني', units: 'Unit 3 & 4', desc: 'مع مهارات الترجمة', pdf: '' },
  { id: 3, name: 'الشهر الثالث', units: 'Unit 5 & 6', desc: 'حل امتحانات شاملة', pdf: '' },
];

const btn = 'rounded-xl px-5 py-3 font-bold transition focus:outline-none focus:ring-4 focus:ring-amber-300';

function Logo() {
  return (
    <div className="flex items-center gap-2">
      <span dir="ltr" className="flex h-11 w-11 items-center justify-center rounded-xl rounded-bl-none bg-blue-600 text-lg font-black text-white">En</span>
      <div className="leading-tight">
        <div className="text-lg font-black">هيثمولوجي</div>
        <div dir="ltr" className="text-right text-xs font-semibold text-amber-500">Haithamology</div>
      </div>
    </div>
  );
}

function Modal({ onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900 bg-opacity-70 sm:items-center sm:p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" className="max-h-full w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 text-slate-900 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="float-left h-9 w-9 rounded-full bg-slate-100 font-bold" aria-label="إغلاق">✕</button>
        {children}
      </div>
    </div>
  );
}

function PayModal({ month, onClose, onSubmit }) {
  const [phone, setPhone] = useState('');
  const [shot, setShot] = useState('');
  const [copied, setCopied] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const ussd = `*9*7*${WALLET}*${PRICE}#`;

  const copy = async () => {
    try { await navigator.clipboard.writeText(WALLET); setCopied('تم النسخ'); }
    catch { setCopied('انسخ الرقم يدويًا'); }
  };
  const send = () => {
    if (!/^01[0125]\d{8}$/.test(phone)) return setError('اكتب رقم موبايل صحيح من 11 رقم يبدأ بـ 01');
    if (!shot) return setError('ارفع صورة التحويل أولًا');
    onSubmit({ phone, shot, month: month.id });
    setSent(true);
  };

  if (sent) return (
    <Modal onClose={onClose}>
      <div className="clear-both py-8 text-center">
        <div className="text-5xl">✅</div>
        <h3 className="mt-3 text-xl font-black">طلبك وصل للأسستنت</h3>
        <p className="mt-2 text-slate-600">جارٍ التفعيل، وسيفتح {month.name} بعد مراجعة التحويل.</p>
        <button onClick={onClose} className={`${btn} mt-5 w-full bg-blue-600 text-white`}>تمام</button>
      </div>
    </Modal>
  );

  return (
    <Modal onClose={onClose}>
      <h3 className="text-xl font-black">اشتراك {month.name}</h3>
      <p className="text-slate-500">حوّل {PRICE} ج.م على محفظة فودافون كاش</p>
      <div className="my-4 rounded-2xl border-2 border-dashed border-red-500 p-4 text-center">
        <div dir="ltr" className="text-2xl font-black tracking-widest">{WALLET}</div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button onClick={copy} className={`${btn} bg-slate-100`}>{copied || 'نسخ الرقم'}</button>
          <a href={`tel:${ussd.replace(/#/g, '%23')}`} className={`${btn} bg-red-600 text-white`}>تحويل سريع</a>
        </div>
        <div dir="ltr" className="mt-2 text-sm text-slate-500">{ussd}</div>
      </div>
      <label className="block font-bold">رقم موبايل الطالب
        <input dir="ltr" inputMode="numeric" maxLength={11} value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} placeholder="01012345678" className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-right" />
      </label>
      <label className="mt-3 block font-bold">سكرين شوت التحويل
        <input type="file" accept="image/*" onChange={(e) => e.target.files[0] && setShot(URL.createObjectURL(e.target.files[0]))} className="mt-1 w-full rounded-xl border border-slate-300 p-2 text-sm" />
      </label>
      {shot && <img src={shot} alt="معاينة التحويل" className="mx-auto mt-2 h-28 rounded-lg object-contain" />}
      {error && <p role="alert" className="mt-2 font-bold text-red-600">{error}</p>}
      <button onClick={send} className={`${btn} mt-4 w-full bg-blue-600 text-white`}>إرسال الطلب</button>
    </Modal>
  );
}

function Player({ month, phone, onClose }) {
  const [pos, setPos] = useState({ top: 20, left: 20 });
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setPos({ top: 5 + Math.random() * 75, left: 3 + Math.random() * 52 }), 4000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setProgress((p) => (p >= 100 ? 0 : p + 1)), 500);
    return () => clearInterval(t);
  }, [playing]);

  return (
    <Modal onClose={onClose}>
      <h3 className="mb-3 text-lg font-black">{month.name}: {month.units}</h3>
      <div className="relative clear-both aspect-video select-none overflow-hidden rounded-2xl bg-slate-900" onContextMenu={(e) => e.preventDefault()}>
        {month.free && YOUTUBE_ID ? (
          <>
            <iframe src={`https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}?rel=0&fs=0&playsinline=1`} title="محاضرة" allow="autoplay; encrypted-media" referrerPolicy="strict-origin-when-cross-origin" className="h-full w-full" />
            <div className="absolute inset-x-0 top-0 h-14" />
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center text-white">
            <p dir="ltr" className="mb-3 text-lg font-bold">{playing ? 'Present Perfect vs. Past Simple' : 'Demo lesson'}</p>
            <button onClick={() => setPlaying(!playing)} className="h-14 w-14 rounded-full bg-blue-600 text-xl" aria-label={playing ? 'إيقاف' : 'تشغيل'}>{playing ? '❚❚' : '▶'}</button>
            <div dir="ltr" className="absolute inset-x-4 bottom-3 h-1.5 rounded bg-slate-700"><div className="h-full rounded bg-amber-500" style={{ width: `${progress}%` }} /></div>
          </div>
        )}
        <span dir="ltr" className="pointer-events-none absolute rounded bg-black bg-opacity-30 px-2 py-1 text-sm font-bold text-white opacity-70 transition-all duration-700" style={{ top: `${pos.top}%`, left: `${pos.left}%` }}>{phone}</span>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border-2 border-slate-200 p-3">
        <div>
          <div className="font-black">📄 مذكرة المحاضرة (PDF)</div>
          <div className="text-sm text-slate-500">{month.units}</div>
        </div>
        {month.pdf
          ? <a href={month.pdf} target="_blank" rel="noreferrer" className={`${btn} bg-blue-600 text-white`}>فتح الملف</a>
          : <span className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-bold text-slate-500">لسه ما اترفعتش</span>}
      </div>
      <p className="mt-3 text-sm text-slate-500">الفيديو مسجّل برقمك. مشاركته تعرّض اشتراكك للإيقاف.</p>
    </Modal>
  );
}

function Assistant({ requests, activate }) {
  const pending = requests.filter((r) => r.status === 'pending').length;
  return (
    <main className="mx-auto max-w-3xl p-4 pb-28">
      <h1 className="text-2xl font-black">لوحة تحكم الأسستنت</h1>
      <p className="text-slate-500">طلبات في انتظار المراجعة: {pending}</p>
      {!requests.length && <p className="mt-6 rounded-2xl bg-slate-100 p-6 text-center">لا توجد طلبات. أرسل طلبًا من واجهة الطالب ليظهر هنا.</p>}
      {requests.map((r) => (
        <div key={r.id} className="mt-4 flex gap-4 rounded-2xl border border-slate-200 p-4">
          <a href={r.shot || undefined} target="_blank" rel="noreferrer" className="flex h-32 w-24 flex-none items-center justify-center overflow-hidden rounded-xl bg-red-50 text-center text-xs text-red-700">
            {r.shot ? <img src={r.shot} alt="سكرين شوت التحويل" className="h-full w-full object-cover" /> : 'صورة تجريبية'}
          </a>
          <div className="flex-1">
            <div dir="ltr" className="text-right text-lg font-black">{r.phone}</div>
            <div className="text-sm text-slate-500">{MONTHS[r.month - 1].name}، {PRICE} ج.م</div>
            {r.status === 'pending'
              ? <button onClick={() => activate(r.id)} className={`${btn} mt-3 bg-green-600 text-white`}>تفعيل الاشتراك</button>
              : <p className="mt-3 font-bold text-green-700">تم التفعيل ✓</p>}
          </div>
        </div>
      ))}
    </main>
  );
}

export default function Page() {
  const [admin, setAdmin] = useState(false);
  const [modal, setModal] = useState(null);
  const [phone, setPhone] = useState('01012345678');
  const [requests, setRequests] = useState([{ id: 1, phone: '01123456789', month: 3, shot: '', status: 'pending' }]);

  const statusOf = (m) => m.free ? 'active' : requests.find((r) => r.month === m.id && r.phone === phone)?.status || 'locked';
  const open = (m) => {
    const s = statusOf(m);
    if (s !== 'pending') setModal({ type: s === 'active' ? 'play' : 'pay', month: m });
  };
  const submit = (data) => {
    setPhone(data.phone);
    setRequests((list) => [{ ...data, id: Date.now(), status: 'pending' }, ...list]);
  };
  const activate = (id) => setRequests((list) => list.map((r) => (r.id === id ? { ...r, status: 'active' } : r)));

  return (
    <div dir="rtl" lang="ar" className="min-h-screen bg-white text-slate-900" style={{ fontFamily: 'Cairo, Tahoma, sans-serif' }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap');`}</style>
      <header className="border-b border-slate-100 p-4"><div className="mx-auto max-w-5xl"><Logo /></div></header>

      {admin ? <Assistant requests={requests} activate={activate} /> : (
        <main className="pb-24">
          <section className="bg-slate-900 px-4 py-10 text-white">
            <div className="mx-auto flex max-w-5xl flex-col items-center gap-8 md:flex-row">
              <div className="flex-1 text-center md:text-right">
                <h1 className="text-3xl font-black leading-snug md:text-5xl">منصة هيثمولوجي<span dir="ltr" className="block text-2xl text-amber-500 md:text-3xl">Mr. Haitham Kamal</span></h1>
                <p className="mt-4 text-lg leading-loose text-slate-300">طريقك للدرجة النهائية في اللغة الإنجليزية — جرامر، كلمات، ومهارات ترجمة ومقال بأبسط أسلوب</p>
                <button onClick={() => open(MONTHS[1])} className={`${btn} mt-6 w-full bg-amber-500 text-lg text-slate-900 sm:w-auto`}>
                  {statusOf(MONTHS[1]) === 'active' ? 'ادخل على حصص الشهر' : statusOf(MONTHS[1]) === 'pending' ? 'طلبك قيد المراجعة' : `اشترك الآن في الشهر الجديد (${PRICE} ج.م)`}
                </button>
              </div>
              <div className="flex h-72 w-72 flex-none items-center justify-center rounded-3xl bg-blue-600">
                <div className="h-60 w-60 rounded-full bg-amber-500 p-1.5 shadow-2xl">
                  <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-4 border-white bg-blue-700">
                    {TEACHER_IMG ? <img src={TEACHER_IMG} alt="مستر هيثم كمال" className="h-full w-full object-cover object-top" /> : <span className="font-bold">صورة مستر هيثم</span>}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="mx-auto max-w-5xl px-4 py-10">
            <h2 className="text-2xl font-black">شهور الدراسة</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {MONTHS.map((m) => {
                const s = statusOf(m);
                return (
                  <button key={m.id} onClick={() => open(m)} className="flex flex-col rounded-2xl border-2 border-slate-200 p-5 text-right hover:border-blue-600 focus:outline-none focus:ring-4 focus:ring-amber-300">
                    <span className="text-slate-500">{m.name} {s === 'active' ? '🔓' : '🔒'}</span>
                    <span dir="ltr" className="mt-2 text-right text-3xl font-black text-blue-600">{m.units}</span>
                    <span className="font-bold">{m.desc}</span>
                    <span className={`mt-5 rounded-xl py-2 text-center font-bold ${s === 'active' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-amber-500'}`}>
                      {m.free ? 'شاهد الحصة مجانًا' : s === 'active' ? 'ادخل على الحصص' : s === 'pending' ? 'قيد المراجعة' : `اشترك بـ ${PRICE} جنيه`}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </main>
      )}

      <button onClick={() => { setAdmin(!admin); setModal(null); }} className={`${btn} fixed bottom-4 left-4 z-40 border-2 border-amber-500 bg-slate-900 text-sm text-white shadow-lg`}>
        {admin ? 'واجهة الطالب' : 'لوحة تحكم الأسستنت'}
      </button>

      {modal?.type === 'pay' && <PayModal month={modal.month} onClose={() => setModal(null)} onSubmit={submit} />}
      {modal?.type === 'play' && <Player month={modal.month} phone={phone} onClose={() => setModal(null)} />}
    </div>
  );
}
