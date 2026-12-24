import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Volume2,
  VolumeX,
  CheckCircle,
  ChevronRight,
  MapPin,
  RotateCcw,
  Users,
  Lock,
  Phone,
  Globe,
  Trash2,
} from 'lucide-react';
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase';
import coupleImg from '../assets/couple.jpg';
import danceImg from '../assets/Dance.jpg';
import images from '../assets/images.jpg';
import gayane from '../assets/Gayane.png';

const COUPLE_PIN = '2408'; // Փոխիր քո ուզած PIN-ով կամ պահիր env-ում

const ARTWORKS = {
  dresscode:
    'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&q=80&w=1000',
};

const CALENDAR_DAYS = [
  { day: 21, key: 'mon' },
  { day: 22, key: 'tue' },
  { day: 23, key: 'wed' },
  { day: 24, key: 'thu', isWedding: true },
  { day: 25, key: 'fri' },
  { day: 26, key: 'sat' },
  { day: 27, key: 'sun' },
];

const LANGUAGES = [
  { code: 'hy', label: 'ՀԱՅ', native: 'Հայերեն' },
  { code: 'en', label: 'EN', native: 'English' },
  { code: 'ru', label: 'РУ', native: 'Русский' },
];

export default function Harsaniq() {
  const { t, i18n } = useTranslation();

  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const langMenuRef = useRef(null);

  const [audio] = useState(
    () => new Audio('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3')
  );

  const targetDate = new Date('2027-08-24T16:00:00');
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const updateTimer = () => {
      const diff = +targetDate - +new Date();
      if (diff > 0) {
        setTimeLeft({
          days: Math.floor(diff / (1000 * 60 * 60 * 24)),
          hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((diff / (1000 * 60)) % 60),
          seconds: Math.floor((diff / 1000) % 60),
        });
      }
    };
    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    return () => {
      audio.pause();
    };
  }, [audio]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target)) {
        setIsLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const [rsvp, setRsvp] = useState({
    side: 'bride',
    fullName: '',
    guestsCount: '2',
    attending: 'yes',
  });

  const [guestsList, setGuestsList] = useState([]);
  const [isLoadingGuests, setIsLoadingGuests] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedRsvp, setSubmittedRsvp] = useState(null);

  const [isCoupleUnlocked, setIsCoupleUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  useEffect(() => {
    const rsvpsRef = collection(db, 'rsvps');
    const q = query(rsvpsRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setGuestsList(list);
        setIsLoadingGuests(false);
      },
      () => {
        setIsLoadingGuests(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const activeLangCode = (i18n.language || 'hy').split('-')[0];

  const handleSelectLanguage = (code) => {
    i18n.changeLanguage(code);
    setIsLangMenuOpen(false);
  };

  const handleOpenInvitation = () => {
    setIsOpen(true);
    audio
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => {});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAudioToggle = () => {
    if (isPlaying) audio.pause();
    else audio.play().catch(() => {});
    setIsPlaying(!isPlaying);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError('');

    const payload = {
      side: rsvp.side,
      fullName: rsvp.fullName.trim(),
      guestsCount: Number(rsvp.guestsCount) || 1,
      attending: rsvp.attending,
      createdAt: serverTimestamp(),
    };

    try {
      const docRef = await addDoc(collection(db, 'rsvps'), payload);
      setSubmittedRsvp({
        id: docRef.id,
        side: payload.side,
        fullName: payload.fullName,
        guestsCount: payload.guestsCount,
        attending: payload.attending,
      });
      setRsvp({
        side: 'bride',
        fullName: '',
        guestsCount: '2',
        attending: 'yes',
      });
    } catch {
      setSubmitError('Չհաջողվեց պահպանել։ Ստուգիր ինտերնետը կամ Firestore-ը։');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteGuest = async (guestId) => {
    try {
      await deleteDoc(doc(db, 'rsvps', guestId));
    } catch {
      // անտեսում ենք սխալը
    }
  };

  const handleCoupleUnlock = (e) => {
    e.preventDefault();
    if (pinInput.trim() === COUPLE_PIN) {
      setIsCoupleUnlocked(true);
      setPinError('');
      setPinInput('');
    } else {
      setPinError(t('wrongPin'));
    }
  };

  const getSideText = (side) => (side === 'bride' ? t('sideBride') : t('sideGroom'));
  const getAttendingText = (attending) =>
    attending === 'yes' ? t('attendingYes') : t('attendingNo');
  const getShortStatusText = (attending) =>
    attending === 'yes' ? t('willCome') : t('wontCome');

  const pad = (n) => String(n).padStart(2, '0');

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-[#6F735F] font-serif overflow-x-hidden selection:bg-[#6F735F] selection:text-[#F5F2EB]">
      {/* ԳԼՈԲՈՒՍ ԼԵԶՎԻ ՓՈԽԱՐԿԻՉ */}
      <div ref={langMenuRef} className="fixed top-4 right-4 sm:top-6 sm:right-6 z-[60]">
        <button
          type="button"
          onClick={() => setIsLangMenuOpen((prev) => !prev)}
          aria-label="Language selector"
          aria-expanded={isLangMenuOpen}
          className="inline-flex items-center gap-2 rounded-full bg-[#FAF6F0]/95 backdrop-blur-md border border-[#D4CEBE] px-3.5 py-2 text-xs font-sans font-semibold tracking-[0.14em] text-[#565C47] shadow-md hover:bg-[#ECE8DE] transition-all cursor-pointer"
        >
          <Globe className="w-4 h-4 text-[#6F735F]" />
          <span>{activeLangCode.toUpperCase()}</span>
        </button>

        {isLangMenuOpen && (
          <div className="mt-2 w-40 rounded-2xl bg-[#FAF6F0] border border-[#D4CEBE] p-1.5 shadow-xl font-sans">
            {LANGUAGES.map((lang) => {
              const isSelected = activeLangCode === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleSelectLanguage(lang.code)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#6F735F] text-[#F5F2EB] font-semibold'
                      : 'text-[#565C47] hover:bg-[#ECE8DE]'
                  }`}
                >
                  <span>{lang.native}</span>
                  <span className="opacity-80">{lang.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {!isOpen ? (
        <div className="fixed inset-0 z-50 bg-[#F5F2EB] flex justify-center items-center p-0 sm:p-6 overflow-y-auto">
          <div className="relative w-full sm:max-w-[420px] h-dvh sm:h-[820px] sm:max-h-[92vh] rounded-none sm:rounded-[36px] overflow-hidden bg-[#FAF6F0] shadow-none sm:shadow-[0_28px_70px_rgba(45,35,28,0.2)] flex flex-col justify-end">
            <img
              src={coupleImg}
              alt={t('coupleName')}
              className="absolute inset-0 w-full h-full object-cover object-[68%_center]"
            />

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-[#FAF6F0]" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-[#FAF6F0] via-[#FAF6F0]/85 to-transparent" />

            <p className="absolute top-[7%] sm:top-[9%] inset-x-4 text-center z-20 text-white text-[11px] sm:text-[12px] tracking-[0.26em] uppercase font-serif drop-shadow">
              {t('theWeddingOf')}
            </p>

            <div className="relative z-20 px-5 pb-7 sm:pb-9 flex flex-col items-center text-center">
              <div className="relative flex items-center justify-center w-full min-h-[155px] sm:min-h-[170px]">
                <span
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute -top-7 text-[155px] sm:text-[175px] font-light italic text-white/30 leading-none font-serif"
                >
                  &amp;
                </span>

                <div className="relative z-10 flex flex-col items-center mt-5">
                  <h1 className="text-[26px] sm:text-[31px] font-normal text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.4)] tracking-wide leading-tight">
                    {t('coupleName')}
                  </h1>
                  <p className="mt-1.5 sm:mt-2 text-[30px] sm:text-[35px] font-light italic text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.4)] tracking-wide leading-tight">
                    {t('coupleSub')}
                  </p>
                </div>
              </div>

              <p className="mt-2 text-[12px] text-[#7A6A5E] font-sans tracking-[0.22em] font-medium">
                24 • 08 • 2027
              </p>

              <button
                type="button"
                onClick={handleOpenInvitation}
                className="mt-5 w-full max-w-[280px] py-3.5 px-6 rounded-full bg-[#B99E8B]/85 hover:bg-[#A68A76] active:scale-[0.98] backdrop-blur-md border border-white/50 text-white font-sans text-[12px] font-semibold tracking-[0.18em] shadow-[0_10px_24px_rgba(92,74,60,0.25)] transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{t('openInvitation')}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full">
          <button
            type="button"
            onClick={handleAudioToggle}
            aria-label="Audio"
            className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 bg-[#6F735F] text-[#F5F2EB] p-3.5 rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            {isPlaying ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>

          {/* SAVE THE DATE */}
          <section className="px-4 pt-12 pb-10 sm:pt-16 sm:pb-14">
            <div className="max-w-xl mx-auto rounded-3xl bg-[#FAF6F0] border border-[#E2DACB] px-6 py-9 sm:px-10 sm:py-11 text-center shadow-[0_10px_30px_rgba(92,84,68,0.06)]">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full border border-[#C6C0B0] text-[#5B604C] text-lg tracking-[0.18em] font-serif">
                ՏՄ
              </div>
              <p className="mt-4 text-3xl sm:text-4xl italic font-light text-[#8D7F70]">
                {t('saveTheDateTitle')}
              </p>
              <p className="mt-2 text-xs sm:text-sm font-sans tracking-[0.28em] text-[#6F735F]">
                24 · 08 · 2027
              </p>
              <p className="mt-4 text-xs sm:text-sm font-sans text-[#7C7E6D] leading-6">
                {t('saveTheDateDesc')}
              </p>

              <div className="mt-6 rounded-2xl overflow-hidden border border-[#E6DFD2] bg-[#F2ECE1]">
                <img
                  src={danceImg}
                  alt={t('saveTheDateTitle')}
                  className="w-full h-44 sm:h-52 object-cover object-center"
                />
              </div>
            </div>
          </section>

          {/* Հրավերի խոսք + Օրացույց */}
          <section className="px-4 pt-6 pb-16 sm:pt-10 sm:pb-24">
            <div className="max-w-xl mx-auto text-center">
              <div className="w-28 h-[1px] bg-[#C8C3B8] mx-auto mb-8" />
              <h2 className="text-3xl sm:text-4xl italic font-light text-[#6F735F]">
                {t('dearGuests')}
              </h2>
              <p className="mt-5 text-sm sm:text-base leading-7 sm:leading-8 text-[#7C7E6D] font-sans">
                {t('inviteText')}
              </p>

              <div className="mt-8 font-sans tracking-[0.22em] text-xs sm:text-sm text-[#7C7E6D]">
                <div>{t('monthYear')}</div>
              </div>
              <div className="w-[1px] h-8 bg-[#C8C3B8] mx-auto my-4" />

              <div className="grid grid-cols-7 gap-1 sm:gap-2 max-w-md mx-auto items-center font-sans">
                {CALENDAR_DAYS.map((item) => (
                  <div key={item.day} className="flex flex-col items-center gap-2">
                    <span className="text-[11px] sm:text-xs text-[#8C8B7E]">
                      {t(`days.${item.key}`)}
                    </span>
                    <div
                      className={`w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center text-sm sm:text-base ${
                        item.isWedding
                          ? 'rounded-full bg-[#DCE2D2] text-[#565C47] font-semibold ring-2 ring-[#6F735F]/30'
                          : 'text-[#8C8B7E]'
                      }`}
                    >
                      {item.day}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Օրվա ծրագիր */}
          <section className="px-4 py-12 sm:py-16">
            <div className="max-w-2xl mx-auto text-center">
              <h2 className="text-3xl sm:text-5xl italic font-light text-[#6F735F]">
                {t('programTitle')}
              </h2>

              <div className="mt-8 rounded-2xl overflow-hidden border border-[#DFD8C8] bg-[#EAE5DA]">
                <img
                  src={gayane}
                  alt={t('church.label')}
                  className="w-full h-56 sm:h-72 object-cover"
                />
              </div>

              <div className="mt-10 space-y-12">
                <div>
                  <div className="text-xs sm:text-sm tracking-[0.22em] uppercase font-sans">
                    {t('church.label')}
                  </div>
                  <div className="mt-2 text-2xl sm:text-3xl font-light font-sans">
                    {t('church.time')}
                  </div>
                  <p className="mt-1 text-xl sm:text-2xl italic">{t('church.name')}</p>
                  <p className="mt-1 text-xs sm:text-sm text-[#8C8B7E] font-sans">
                    {t('church.address')}
                  </p>
                  <a
                    href="https://maps.google.com/?q=Saint+Gayane+Church+Etchmiadzin"
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full border border-[#B8B3A6] text-xs tracking-[0.16em] uppercase font-sans hover:bg-[#6F735F] hover:text-[#F5F2EB] transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    {t('church.directions')}
                  </a>
                </div>

                <div className="rounded-2xl overflow-hidden border border-[#DFD8C8] bg-[#EAE5DA]">
                  <img
                    src={images}
                    alt={t('venue.label')}
                    className="w-full h-56 sm:h-72 object-cover"
                  />
                </div>

                <div>
                  <div className="text-xs sm:text-sm tracking-[0.22em] uppercase font-sans">
                    {t('venue.label')}
                  </div>
                  <div className="mt-2 text-2xl sm:text-3xl font-light font-sans">
                    {t('venue.time')}
                  </div>
                  <p className="mt-1 text-xl sm:text-2xl italic">{t('venue.name')}</p>
                  <p className="mt-1 text-xs sm:text-sm text-[#8C8B7E] font-sans">
                    {t('venue.address')}
                  </p>
                  <a
                    href="https://maps.google.com/?q=Florence+Restaurant+Yerevan"
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full border border-[#B8B3A6] text-xs tracking-[0.16em] uppercase font-sans hover:bg-[#6F735F] hover:text-[#F5F2EB] transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    {t('venue.directions')}
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* Հետհաշվարկ */}
          <section className="px-4 py-14 sm:py-20 text-center">
            <div className="max-w-xl mx-auto">
              <div className="text-xs sm:text-sm tracking-[0.25em] uppercase font-sans text-[#7C7E6D]">
                {t('countdownTitle')}
              </div>
              <div className="mt-6 grid grid-cols-4 gap-2 sm:gap-6 font-sans">
                {[
                  [t('units.days'), timeLeft.days],
                  [t('units.hours'), pad(timeLeft.hours)],
                  [t('units.minutes'), pad(timeLeft.minutes)],
                  [t('units.seconds'), pad(timeLeft.seconds)],
                ].map(([label, val]) => (
                  <div key={label} className="flex flex-col items-center">
                    <span className="text-3xl sm:text-5xl font-light text-[#6F735F] tabular-nums">
                      {val}
                    </span>
                    <span className="mt-2 text-xs sm:text-sm text-[#8C8B7E]">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Դրես կոդ */}
          <section className="px-4 py-12 sm:py-16 text-center">
            <div className="max-w-md mx-auto">
              <div className="w-28 h-[1px] bg-[#C8C3B8] mx-auto mb-8" />
              <div className="w-40 h-48 mx-auto rounded-2xl overflow-hidden border border-[#DFD8C8]">
                <img
                  src={ARTWORKS.dresscode}
                  alt={t('dresscodeTitle')}
                  className="w-full h-full object-cover"
                />
              </div>
              <h2 className="mt-6 text-lg sm:text-xl tracking-[0.22em] uppercase font-sans">
                {t('dresscodeTitle')}
              </h2>
              <p className="mt-3 text-xs sm:text-sm leading-6 text-[#7C7E6D] font-sans">
                {t('dresscodeText')}
              </p>
              <div className="w-28 h-[1px] bg-[#C8C3B8] mx-auto mt-8" />
            </div>
          </section>

          {/* RSVP */}
          <section className="px-4 pt-6 pb-16 sm:pb-24">
            <div className="max-w-md mx-auto text-center">
              <h2 className="text-base sm:text-lg tracking-[0.18em] uppercase font-sans leading-7">
                {t('rsvpTitle')}
              </h2>

              {submittedRsvp ? (
                <div className="mt-8 rounded-2xl bg-[#ECE8DE] border border-[#D4CEBE] p-6 text-left font-sans space-y-2.5">
                  <div className="flex items-center gap-2 text-[#545945] font-semibold">
                    <CheckCircle className="w-5 h-5" />
                    <span>{t('savedTitle')}</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-[#8C8B7E]">{t('guestLabel')} </span>
                    <strong className="text-[#4F5342]">{submittedRsvp.fullName}</strong>
                  </div>
                  <div className="text-sm">
                    <span className="text-[#8C8B7E]">{t('sideLabel')} </span>
                    <strong className="text-[#4F5342]">{getSideText(submittedRsvp.side)}</strong>
                  </div>
                  <div className="text-sm">
                    <span className="text-[#8C8B7E]">{t('countLabel')} </span>
                    <strong className="text-[#4F5342]">{submittedRsvp.guestsCount}</strong>
                  </div>
                  <div className="text-sm">
                    <span className="text-[#8C8B7E]">{t('statusLabel')} </span>
                    <strong className="text-[#4F5342]">
                      {getAttendingText(submittedRsvp.attending)}
                    </strong>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSubmittedRsvp(null)}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#6F735F] underline cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {t('sendAnother')}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-8 space-y-6 text-left font-sans">
                  <div className="space-y-3">
                    <label className="flex items-center gap-3 cursor-pointer text-sm sm:text-base">
                      <input
                        type="radio"
                        name="side"
                        checked={rsvp.side === 'bride'}
                        onChange={() => setRsvp({ ...rsvp, side: 'bride' })}
                        className="w-4 h-4 accent-[#6F735F]"
                      />
                      <span>{t('sideBride')}</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer text-sm sm:text-base">
                      <input
                        type="radio"
                        name="side"
                        checked={rsvp.side === 'groom'}
                        onChange={() => setRsvp({ ...rsvp, side: 'groom' })}
                        className="w-4 h-4 accent-[#6F735F]"
                      />
                      <span>{t('sideGroom')}</span>
                    </label>
                  </div>

                  <div>
                    <input
                      required
                      type="text"
                      value={rsvp.fullName}
                      onChange={(e) => setRsvp({ ...rsvp, fullName: e.target.value })}
                      placeholder={t('fullNamePlaceholder')}
                      className="w-full bg-transparent border-b border-[#B8B3A6] py-3 text-sm sm:text-base text-[#4F5342] placeholder:text-[#A39E92] focus:outline-none focus:border-[#6F735F]"
                    />
                  </div>

                  <div>
                    <input
                      required
                      type="number"
                      min="1"
                      max="15"
                      value={rsvp.guestsCount}
                      onChange={(e) => setRsvp({ ...rsvp, guestsCount: e.target.value })}
                      placeholder={t('guestsCountPlaceholder')}
                      className="w-full bg-transparent border-b border-[#B8B3A6] py-3 text-sm sm:text-base text-[#4F5342] placeholder:text-[#A39E92] focus:outline-none focus:border-[#6F735F]"
                    />
                  </div>

                  <div className="space-y-3 pt-1">
                    <label className="flex items-center gap-3 cursor-pointer text-sm sm:text-base">
                      <input
                        type="radio"
                        name="attending"
                        checked={rsvp.attending === 'yes'}
                        onChange={() => setRsvp({ ...rsvp, attending: 'yes' })}
                        className="w-4 h-4 accent-[#6F735F]"
                      />
                      <span>{t('attendingYes')}</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer text-sm sm:text-base">
                      <input
                        type="radio"
                        name="attending"
                        checked={rsvp.attending === 'no'}
                        onChange={() => setRsvp({ ...rsvp, attending: 'no' })}
                        className="w-4 h-4 accent-[#6F735F]"
                      />
                      <span>{t('attendingNo')}</span>
                    </label>
                  </div>

                  {submitError && (
                    <p className="text-xs text-[#A8383B]">{submitError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="mt-4 w-full max-w-[260px] mx-auto block py-3.5 px-8 rounded-full bg-[#6F735F] hover:bg-[#5B5F4D] disabled:opacity-60 text-[#F5F2EB] text-xs sm:text-sm tracking-[0.2em] uppercase shadow-md transition-all cursor-pointer"
                  >
                    {isSubmitting ? '...' : t('submit')}
                  </button>
                </form>
              )}

              {/* Փակ ցուցակ՝ միայն հարսի և փեսայի համար */}
              <div className="mt-10 rounded-2xl bg-[#ECE8DE]/80 border border-[#D4CEBE] p-5 text-left font-sans">
                {!isCoupleUnlocked ? (
                  <form onSubmit={handleCoupleUnlock} className="space-y-3">
                    <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#545945] font-semibold">
                      <Lock className="w-4 h-4" />
                      <span>{t('coupleLockTitle')}</span>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="password"
                        value={pinInput}
                        onChange={(e) => setPinInput(e.target.value)}
                        placeholder={t('pinPlaceholder')}
                        className="flex-1 bg-[#FAF6F0] border border-[#D4CEBE] rounded-lg px-3 py-2 text-sm text-[#4F5342] focus:outline-none focus:border-[#6F735F]"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-lg bg-[#6F735F] text-[#F5F2EB] text-xs uppercase tracking-wider cursor-pointer"
                      >
                        {t('unlock')}
                      </button>
                    </div>
                    {pinError && <p className="text-xs text-[#A8383B]">{pinError}</p>}
                  </form>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#545945] font-semibold">
                        <Users className="w-4 h-4" />
                        <span>
                          {t('registeredGuests')} ({guestsList.length})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsCoupleUnlocked(false)}
                        className="text-xs text-[#6F735F] underline cursor-pointer"
                      >
                        {t('close')}
                      </button>
                    </div>
                    {isLoadingGuests ? (
                      <p className="text-xs text-[#7C7E6D]">...</p>
                    ) : guestsList.length === 0 ? (
                      <p className="text-xs text-[#7C7E6D]">{t('noGuests')}</p>
                    ) : (
                      <div className="space-y-2.5">
                        {guestsList.map((guest) => (
                          <div
                            key={guest.id}
                            className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm border-b border-[#DCD6C7] pb-2 last:border-b-0 last:pb-0"
                          >
                            <div>
                              <span className="font-semibold text-[#4F5342]">{guest.fullName}</span>
                              <span className="text-[#7C7E6D]"> · {getSideText(guest.side)}</span>
                            </div>
                            <div className="flex items-center gap-2.5 text-[#6F735F]">
                              <span>
                                {guest.guestsCount} {t('guestsUnit')} ·{' '}
                                {getShortStatusText(guest.attending)}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleDeleteGuest(guest.id)}
                                aria-label="Delete guest"
                                className="text-[#8C8B7E] hover:text-[#A8383B] transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </section>

          {/* ՖՈՒԹՐ */}
          <footer className="border-t border-[#DFD8C8] bg-[#EFECE4] px-4 py-8 text-center font-sans">
            <p className="text-xs uppercase tracking-[0.22em] text-[#7C7E6D]">
              {t('footerContact')}
            </p>
            <a
              href="tel:077576700"
              className="mt-2.5 inline-flex items-center gap-2 text-base sm:text-lg font-semibold tracking-[0.14em] text-[#565C47] hover:underline"
            >
              <Phone className="w-4 h-4" />
              <span>077576700</span>
            </a>
            <p className="mt-3 text-xs text-[#8C8B7E]">{t('footerCouple')}</p>
          </footer>
        </div>
      )}
    </div>
  );
}