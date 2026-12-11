import React, { useState } from 'react';
import { CheckCircle2, Mail, Power } from 'lucide-react';
import type { ClubConfig } from '../types/orsc';
import { getMailtoHref } from '../utils/orscLogic';
import { BrainTreeMark } from './BrainTreeMark';

interface ContactSplitCardProps {
  config: ClubConfig;
}

/**
 * Contact / Join ORSC Split-Card + Act III Power-Off Finale:
 * - Full-bleed USTHB Faculty of Mathematics courtyard at sunset with centered CRT terminal
 * - Matte #111214 left card toggled strictly by recruitment.isOpen from /club-config.json
 * - Real form validation + official 36px ORSC.png affiliation seal + interactive Power-Off CRT mode
 */
export const ContactSplitCard: React.FC<ContactSplitCardProps> = ({ config }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [major, setMajor] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [poweredOff, setPoweredOff] = useState(false);

  const isRecruitmentOpen = config.recruitment.isOpen;
  const mailtoHref = getMailtoHref(config.club.email);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (isRecruitmentOpen) {
      if (!fullName.trim()) {
        setErrorMsg('Please enter your full name.');
        return;
      }
      if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setErrorMsg('Please enter a valid USTHB or personal email address.');
        return;
      }
      if (!major.trim()) {
        setErrorMsg('Please enter your academic year and major.');
        return;
      }
      if (!acceptedTerms) {
        setErrorMsg('Please agree to the Club Rules & Membership Terms.');
        return;
      }
      setSubmitted(true);
    } else {
      if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setErrorMsg('Please enter a valid email address to be notified.');
        return;
      }
      setSubmitted(true);
    }
  };

  return (
    <section
      aria-label="Contact and Join ORSC"
      data-testid="contact-view"
      data-recruitment-open={isRecruitmentOpen ? 'true' : 'false'}
      className="relative w-full h-full flex flex-col justify-between overflow-y-auto crt-scroll"
    >
      {/* Full-Bleed USTHB Faculty of Mathematics Sunset Courtyard Backdrop */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <img
          src="/assets/aistudio/beat0_faculty_crt_0eb5c24b.jpg"
          alt="USTHB Faculty of Mathematics courtyard at sunset with centered CRT terminal"
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover object-center transition-all duration-700 ${
            poweredOff ? 'brightness-[0.14] saturate-[0.35]' : 'brightness-[0.82]'
          }`}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(10,11,14,0.42) 0%, rgba(10,11,14,0.16) 50%, rgba(10,11,14,0.68) 100%)',
          }}
        />
      </div>

      {/* Powered-Off Night Sky Overlay (Interactive Act III Finale) */}
      {poweredOff ? (
        <div className="relative z-20 flex-1 flex flex-col items-center justify-center px-6 text-center">
          <div className="w-2.5 h-2.5 rounded-full bg-[#2DD4BF] shadow-[0_0_24px_8px_rgba(45,212,191,0.55)] mb-6" />
          <p className="font-mono-hud text-xs tracking-[0.22em] uppercase text-[#B8BCC4] mb-4">
            CRT STANDBY · USTHB NIGHT MODE
          </p>
          <button
            type="button"
            onClick={() => setPoweredOff(false)}
            className="inline-flex items-center gap-2 font-mono-hud text-xs tracking-[0.18em] uppercase px-5 py-2.5 bg-[#F5F5F4] text-[#111111] hover:bg-[#2DD4BF] transition-colors cursor-pointer"
          >
            <Power size={14} />
            <span>Power On Terminal</span>
          </button>
        </div>
      ) : (
        /* Centered Split-Card Matching beat3_join_splitcard_0f01e09f.jpg */
        <div className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-8 py-6">
          <div className="w-full max-w-[860px] grid grid-cols-1 md:grid-cols-2 rounded-xl overflow-hidden border border-white/18 shadow-[0_24px_80px_rgba(0,0,0,0.75)]">
            {/* Left Half: Matte #111214 Form / Recruitment Status Card */}
            <div className="bg-[#111214] p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-7">
                  <BrainTreeMark size={24} variant="teal" />
                  <span className="font-serif-display text-lg font-semibold tracking-wide text-[#F5F5F4]">
                    {config.club.shortName}
                  </span>
                </div>

                {submitted ? (
                  <div
                    role="status"
                    className="py-6 space-y-3 border-y border-white/10"
                  >
                    <div className="flex items-center gap-2 text-[#2DD4BF]">
                      <CheckCircle2 size={20} />
                      <span className="font-mono-hud text-xs tracking-[0.14em] uppercase">
                        {isRecruitmentOpen ? 'Application Logged' : 'Notification Saved'}
                      </span>
                    </div>
                    <h2 className="font-serif-display text-2xl text-[#F5F5F4]">
                      {isRecruitmentOpen
                        ? `Welcome, ${fullName.trim()}`
                        : 'You are on the IceBreaker alert list'}
                    </h2>
                    <p className="text-sm text-[#9CA3AF] leading-relaxed">
                      {isRecruitmentOpen
                        ? 'Your membership request has been recorded locally for this session. Follow @orsocietyclub for interview dates at the Faculty of Mathematics.'
                        : `We recorded ${email.trim()} for the next cycle (${config.recruitment.cycleLabel}).`}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setFullName('');
                        setEmail('');
                        setMajor('');
                        setAcceptedTerms(false);
                      }}
                      className="mt-2 font-mono-hud text-[11px] tracking-[0.14em] uppercase text-[#2DD4BF] hover:underline cursor-pointer"
                    >
                      Submit another entry
                    </button>
                  </div>
                ) : isRecruitmentOpen ? (
                  /* Recruitment OPEN State (driven by club-config.json) */
                  <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    <div>
                      <h1 className="font-serif-display text-3xl text-[#F5F5F4] tracking-tight">
                        Join ORSC
                      </h1>
                      <p className="mt-1 text-xs text-[#8E929B]">
                        {config.club.institution} — {config.recruitment.cycleLabel}
                      </p>
                    </div>

                    <div className="space-y-3 pt-1">
                      <div>
                        <label htmlFor="orsc-name" className="sr-only">
                          Full Name
                        </label>
                        <input
                          id="orsc-name"
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Full Name"
                          className="w-full px-3.5 py-2.5 text-sm bg-[#1A1C22] border border-white/14 rounded-md text-[#F5F5F4] placeholder-[#71757F] focus:outline-none focus:border-[#2DD4BF]"
                        />
                      </div>

                      <div>
                        <label htmlFor="orsc-email" className="sr-only">
                          USTHB Email
                        </label>
                        <input
                          id="orsc-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="USTHB Email (@usthb.dz)"
                          className="w-full px-3.5 py-2.5 text-sm bg-[#1A1C22] border border-white/14 rounded-md text-[#F5F5F4] placeholder-[#71757F] focus:outline-none focus:border-[#2DD4BF]"
                        />
                      </div>

                      <div>
                        <label htmlFor="orsc-major" className="sr-only">
                          Academic Year / Major
                        </label>
                        <input
                          id="orsc-major"
                          type="text"
                          value={major}
                          onChange={(e) => setMajor(e.target.value)}
                          placeholder="Academic Year / Major (e.g. L3 RO)"
                          className="w-full px-3.5 py-2.5 text-sm bg-[#1A1C22] border border-white/14 rounded-md text-[#F5F5F4] placeholder-[#71757F] focus:outline-none focus:border-[#2DD4BF]"
                        />
                      </div>

                      <label className="flex items-center gap-2.5 text-xs text-[#9CA3AF] cursor-pointer pt-1">
                        <input
                          type="checkbox"
                          checked={acceptedTerms}
                          onChange={(e) => setAcceptedTerms(e.target.checked)}
                          className="w-4 h-4 accent-[#2DD4BF]"
                        />
                        <span>
                          I agree to the{' '}
                          <strong className="text-[#F5F5F4]">
                            Club Rules &amp; Membership Terms
                          </strong>
                        </span>
                      </label>
                    </div>

                    {errorMsg && (
                      <p role="alert" className="text-xs text-[#E0532C]">
                        {errorMsg}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="w-full py-2.5 px-4 bg-[#F5F5F4] hover:bg-[#2DD4BF] text-[#111214] font-semibold text-sm rounded-md transition-colors cursor-pointer"
                    >
                      {config.recruitment.openCtaText}
                    </button>
                  </form>
                ) : (
                  /* Recruitment CLOSED State (default in club-config.json: recruitment.isOpen = false) */
                  <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    <div>
                      <div className="font-mono-hud text-[10px] tracking-[0.18em] uppercase text-[#E0532C] mb-1.5">
                        NEXT CYCLE · {config.recruitment.cycleLabel}
                      </div>
                      <h1 className="font-serif-display text-2xl sm:text-3xl text-[#F5F5F4] tracking-tight text-balance">
                        {config.recruitment.closedTitle}
                      </h1>
                      <p className="mt-2.5 text-xs sm:text-[13px] text-[#A1A6B0] leading-relaxed">
                        {config.recruitment.closedMessage}
                      </p>
                    </div>

                    <div className="pt-1 space-y-3">
                      <div>
                        <label
                          htmlFor="orsc-notify-email"
                          className="block font-mono-hud text-[10px] tracking-[0.14em] uppercase text-[#8E929B] mb-1.5"
                        >
                          Get Notified for Next IceBreaker
                        </label>
                        <input
                          id="orsc-notify-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="your.name@usthb.dz"
                          className="w-full px-3.5 py-2.5 text-sm bg-[#1A1C22] border border-white/14 rounded-md text-[#F5F5F4] placeholder-[#71757F] focus:outline-none focus:border-[#2DD4BF]"
                        />
                      </div>

                      {errorMsg && (
                        <p role="alert" className="text-xs text-[#E0532C]">
                          {errorMsg}
                        </p>
                      )}

                      <button
                        type="submit"
                        className="w-full py-2.5 px-4 bg-[#F5F5F4] hover:bg-[#2DD4BF] text-[#111214] font-semibold text-sm rounded-md transition-colors cursor-pointer"
                      >
                        Notify Me
                      </button>
                    </div>
                  </form>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between gap-2 text-xs text-[#8E929B]">
                <a
                  href={mailtoHref}
                  className="inline-flex items-center gap-1.5 text-[#D4D4D8] hover:text-[#2DD4BF] transition-colors"
                >
                  <Mail size={13} />
                  <span>{config.club.email}</span>
                </a>
                <span className="font-mono-hud text-[10px] uppercase">
                  Algiers, DZ
                </span>
              </div>
            </div>

            {/* Right Half: Transparent Window Frame onto USTHB Faculty of Mathematics Courtyard */}
            <div className="hidden md:flex relative min-h-[420px] bg-black/10 flex-col justify-start p-6 border-l border-white/15">
              <div className="bg-black/55 border border-white/15 px-3.5 py-2.5 self-end max-w-[240px]">
                <div className="font-mono-hud text-[10px] tracking-[0.16em] text-[#2DD4BF] uppercase">
                  FACULTY OF MATHEMATICS
                </div>
                <div className="mt-0.5 text-xs text-[#F5F5F4]/90">
                  {config.club.location}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Official Affiliation Seal & Power-Off Toggle Bar */}
      <div className="relative z-20 shrink-0 px-5 sm:px-9 pb-2 pt-2 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-t from-black/75 to-transparent">
        <div className="flex items-center gap-3">
          <img
            src="/assets/aistudio/ORSC_d2d78d2c.png"
            alt="Official Operations Research Society Club USTHB Seal"
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-full object-contain bg-transparent"
          />
          <span className="font-mono-hud text-[10px] sm:text-[11px] tracking-[0.1em] text-[#B8BCC4]">
            © {config.club.year} {config.club.name} — USTHB
          </span>
        </div>

        <button
          type="button"
          onClick={() => setPoweredOff((v) => !v)}
          aria-label={poweredOff ? 'Power on CRT display' : 'Log off and dim CRT display'}
          className="inline-flex items-center gap-2 font-mono-hud text-[10px] tracking-[0.16em] uppercase text-[#B8BCC4] hover:text-[#2DD4BF] transition-colors cursor-pointer px-2.5 py-1 border border-white/15 bg-black/50"
        >
          <Power size={12} />
          <span>{poweredOff ? 'LOG ON' : 'LOG OFF'}</span>
        </button>
      </div>
    </section>
  );
};
