import { useEffect, useState } from 'react';
import { AltafawqMark } from './AltafawqLogo';
import {
  AtomIcon,
  BookOpenIcon,
  CalculatorIcon,
  ClipboardCheckIcon,
  FlaskIcon,
  HomeIcon,
  LeafIcon,
  MoreHorizontalIcon,
} from './Icons';
import { isSafeImageSrc } from '../lib/utils';

interface PhoneShowcaseProps {
  title?: string;
  subtitle?: string;
  screenImageUrl?: string;
  tilted?: boolean;
  compact?: boolean;
}

export function PhoneShowcase({
  title = 'التفوق العلمي',
  subtitle = 'الثانوية العامة اليمنية',
  screenImageUrl,
  tilted = false,
  compact = false,
}: PhoneShowcaseProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [screenImageUrl]);

  const showCustomScreen = Boolean(
    screenImageUrl && isSafeImageSrc(screenImageUrl) && !imgFailed
  );

  return (
    <div className="flex flex-col items-center">
      <div
        className={`relative ${
          compact ? 'w-[220px] rounded-[34px] p-[9px]' : 'w-[270px] sm:w-[292px] rounded-[42px] p-[11px]'
        } bg-gradient-to-b from-[#2A3C57] via-[#172842] to-[#0D1A2E] shadow-[0_32px_64px_-22px_rgba(21,54,107,0.48)] transition-transform duration-500 ${
          tilted ? 'lg:-rotate-[6deg] hover:rotate-0' : ''
        }`}
      >
        <div className="pointer-events-none absolute inset-x-6 top-2 h-1 rounded-full bg-white/15" />
        <div className="hidden sm:block absolute -left-[3px] top-24 w-[3px] h-10 rounded-l bg-[#2D4260]" />
        <div className="hidden sm:block absolute -left-[3px] top-36 w-[3px] h-14 rounded-l bg-[#2D4260]" />
        <div className="hidden sm:block absolute -right-[3px] top-28 w-[3px] h-16 rounded-r bg-[#2D4260]" />

        <div
          className={`relative bg-white ${
            compact ? 'rounded-[26px]' : 'rounded-[32px]'
          } overflow-hidden border border-white/10`}
        >
          {showCustomScreen ? (
            <div className="relative bg-[#F5F8FC] aspect-[9/17] w-full overflow-hidden">
              <img
                src={screenImageUrl}
                alt={title}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover object-top"
              />
              <div className="pointer-events-none absolute inset-x-0 top-2.5 flex justify-center">
                <div className="w-16 h-4 rounded-full bg-[#15253D]/85 shadow-sm" />
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between px-5 pt-3 pb-1 text-[10px] font-semibold text-[#15366B] bg-gradient-to-b from-[#E7F4FC] to-white">
                <span className="tabular-nums">9:41</span>
                <div className="w-16 h-4 rounded-full bg-[#15253D]" />
                <span className="flex items-center gap-1">
                  <span className="w-3 h-1.5 rounded-[2px] border border-[#15366B]/60 relative overflow-hidden">
                    <span className="absolute inset-0.5 bg-[#2166C1]" />
                  </span>
                </span>
              </div>

              <div className="px-4 pt-3 pb-4 text-center bg-gradient-to-b from-white via-[#F4F9FE] to-white">
                <div className="mx-auto w-14 h-12 flex items-center justify-center mb-2">
                  <AltafawqMark className="w-14 h-12" />
                </div>
                <div className="font-display text-lg font-extrabold text-[#15366B] leading-[1.46]">
                  {title}
                </div>
                <div className="text-[11px] font-medium text-[#4B607C] mt-1 leading-[1.6]">{subtitle}</div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 px-4 pb-5">
                <div className="rounded-2xl bg-[#EEF7FE] border border-[#DCEBF9] p-3.5 flex flex-col items-center justify-center gap-2">
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-[#0284C7]">
                    <AtomIcon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-[#15366B]">الفيزياء</span>
                </div>

                <div className="rounded-2xl bg-[#F4F0FD] border border-[#E6DDFB] p-3.5 flex flex-col items-center justify-center gap-2">
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-[#7C3AED]">
                    <FlaskIcon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-[#15366B]">الكيمياء</span>
                </div>

                <div className="rounded-2xl bg-[#FFF6EB] border border-[#FDE6C9] p-3.5 flex flex-col items-center justify-center gap-2">
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-[#EA580C]">
                    <CalculatorIcon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-[#15366B]">الرياضيات</span>
                </div>

                <div className="rounded-2xl bg-[#EEFAF2] border border-[#D4F0DC] p-3.5 flex flex-col items-center justify-center gap-2">
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-[#16A34A]">
                    <LeafIcon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-[#15366B]">الأحياء</span>
                </div>
              </div>

              <div className="grid grid-cols-4 border-t border-[#E6EEF7] bg-[#FAFBFD] px-2 py-2.5 text-[10px] font-medium text-[#5A6F8C]">
                <div className="flex flex-col items-center gap-1 text-[#2166C1] font-bold">
                  <HomeIcon className="w-4 h-4" />
                  <span>الرئيسية</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <BookOpenIcon className="w-4 h-4" />
                  <span>المواد</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <ClipboardCheckIcon className="w-4 h-4" />
                  <span>اختبارات</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <MoreHorizontalIcon className="w-4 h-4" />
                  <span>المزيد</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
