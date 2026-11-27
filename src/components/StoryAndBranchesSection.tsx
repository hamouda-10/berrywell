import React from 'react';
import { MapPin, Clock, Phone } from 'lucide-react';
import { BRANCHES } from '../data/storeData';

export const StoryAndBranchesSection: React.FC = () => {
  return (
    <>
      {/* Editorial Brand Story Section */}
      <section id="story" className="py-20 md:py-28 px-5 sm:px-8 lg:px-12 bg-[#FAF8F6]">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-bold tracking-wide text-[#9A3E5D] mb-2">
              من مزارع مصر إلى طبقك في دقائق
            </p>
            <h2 className="font-ruqaa text-4xl sm:text-5xl font-bold text-[#1F171A] leading-tight">
              قصة بيري ويل
            </h2>
            <p className="mt-5 text-base text-[#4A3E42] leading-relaxed">
              بدأت فكرة بيري ويل في قلب الزمالك بسؤال بسيط: لماذا يكون الأكل الصحي مملاً؟ قررنا الجمع بين أجود الفواكه المصرية الموسمية — من مانجو الإسماعيلية والفراولة البلدي والتين البرشومي — مع الآساي العضوي والمكسرات المحمصة لنقدم وجبة متكاملة بطعم لا يُنسى.
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6 pt-7 border-t border-[#1F171A]/10">
              <div>
                <p className="text-2xl font-extrabold text-[#1F171A] tabular-nums">١٠٠٪</p>
                <p className="mt-1 text-sm font-bold text-[#1F171A]">فاكهة طبيعية</p>
                <p className="mt-1 text-xs text-[#6A5A60] leading-relaxed">
                  بدون نكهات صناعية أو مركزات سكرية.
                </p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-[#1F171A] tabular-nums">٠ جم</p>
                <p className="mt-1 text-sm font-bold text-[#1F171A]">سكر أبيض مضاف</p>
                <p className="mt-1 text-xs text-[#6A5A60] leading-relaxed">
                  التحلية من الفاكهة وعسل النحل الجبلي فقط.
                </p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-[#1F171A] tabular-nums">٣٥ دقيقة</p>
                <p className="mt-1 text-sm font-bold text-[#1F171A]">توصيل مبرد</p>
                <p className="mt-1 text-xs text-[#6A5A60] leading-relaxed">
                  يصلك الطبق بنفس القوام الكريمي البارد.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[320px] rounded-2xl overflow-hidden border border-[#1F171A]/10 bg-[#ECE5DF]">
              <img
                src="/src/assets/images/berrywell_cairo_bar_1795811374668.jpg"
                alt="فرع بيري ويل في الزمالك القاهرة مع فواكه طازجة وأطباق سموذي"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Egyptian Branches Section */}
      <section id="visit" className="py-20 md:py-24 px-5 sm:px-8 lg:px-12 bg-white border-t border-[#1F171A]/8">
        <div className="max-w-[1200px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold tracking-wide text-[#9A3E5D] mb-2">
                القاهرة · الجيزة · الإسكندرية
              </p>
              <h2 className="font-ruqaa text-4xl sm:text-5xl font-bold text-[#1F171A]">
                زورونا في فروعنا
              </h2>
            </div>
            <p className="text-sm text-[#5C4E53] max-w-md">
              استمتع بتجربة بيري ويل داخل فروعنا أو اطلب أونلاين واستلم طلبك ساخناً بالطاقة وبارداً بالقوام حتى باب بيتك.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {BRANCHES.map((branch) => (
              <div
                key={branch.name}
                className="p-6 rounded-2xl bg-[#FAF8F6] border border-[#1F171A]/8 flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs font-bold text-[#9A3E5D]">{branch.city}</p>
                  <h3 className="mt-1 font-ruqaa text-2xl font-bold text-[#1F171A]">
                    {branch.name}
                  </h3>

                  <div className="mt-4 space-y-2.5 text-xs text-[#5C4E53] leading-relaxed">
                    <p className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-[#9A3E5D] shrink-0 mt-0.5" />
                      <span>{branch.address}</span>
                    </p>
                    <p className="flex items-start gap-2">
                      <Clock className="w-4 h-4 text-[#9A3E5D] shrink-0 mt-0.5" />
                      <span>{branch.hours}</span>
                    </p>
                    <p className="flex items-center gap-2 tabular-nums" dir="ltr">
                      <Phone className="w-4 h-4 text-[#9A3E5D] shrink-0" />
                      <span className="font-semibold text-[#1F171A]">{branch.phone}</span>
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
