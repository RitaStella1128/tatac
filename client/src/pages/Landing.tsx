import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";

// UX_RATIONALE:
// - show_with_real_screens: 速さの証明は、実際のアプリを撮った画面（client/public/images/lp/）で行う。
//   作り物のデモや数字の欄は置かない。
// - app_palette_only: 色はアプリの CSS と同じ4色（地 #f8f8f8／文字 #060606／面 #e8e8e8／線 #d7d7d7）。
//   実画面がライトテーマなので、アプリのテーマ設定にかかわらずLPはライトで固定する。
// - one_cta: 主ボタンは「TATACを開く」（アプリ本体 / へ）1種類だけ。
// - minimal_motion: 動くのは最初の画面の実画面の切り替え（入力→保存、1回だけ）と、ボタンを押したときの沈みの2か所。

const CTA_HREF = "/";
const SAVE_SWAP_DELAY_MS = 1600;

function CtaButton({ label }: { label: string }) {
  return (
    <Link
      href={CTA_HREF}
      className="inline-flex h-14 items-center bg-[#060606] px-7 text-[17px] font-bold tracking-[0.04em] text-[#f8f8f8] transition-transform duration-75 hover:bg-[#1f1f1f] active:translate-y-px active:bg-[#1f1f1f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#060606]"
    >
      {label}
    </Link>
  );
}

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function HeroScreen() {
  const { t, language } = useLanguage();
  const ref = useRef<HTMLDivElement>(null);
  const [saved, setSaved] = useState(prefersReducedMotion);

  useEffect(() => {
    if (saved || !ref.current) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          timer = setTimeout(() => setSaved(true), SAVE_SWAP_DELAY_MS);
          observer.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, [saved]);

  // 切り替えはアプリと同じく瞬時（フェードなし）。
  // スマホ幅ではPCの画面だと文字が読めないので、スマホで撮った画面に差し替える。
  const frames = [
    { state: "typed", alt: t("lpHeroAltTyped"), visible: !saved },
    { state: "saved", alt: t("lpHeroAltSaved"), visible: saved },
  ];
  return (
    <figure>
      <div
        ref={ref}
        className="relative aspect-[390/844] w-full max-w-[260px] border border-[#d7d7d7] bg-[#f8f8f8] md:aspect-video md:max-w-none"
      >
        {frames.map((frame) => (
          <picture key={frame.state}>
            <source media="(min-width: 768px)" srcSet={`/images/lp/pc-${frame.state}-${language}.webp`} />
            <img
              src={`/images/lp/sp-${frame.state}-${language}.webp`}
              alt={frame.alt}
              aria-hidden={!frame.visible}
              className={`absolute inset-0 h-full w-full ${frame.visible ? "" : "invisible"}`}
            />
          </picture>
        ))}
      </div>
      <figcaption className="mt-4 max-w-[34em] text-base leading-[1.7]">{t("lpHeroCaption")}</figcaption>
    </figure>
  );
}

function PhoneScreen({ src, alt }: { src: string; alt: string }) {
  return (
    <img
      src={src}
      alt={alt}
      width={780}
      height={1688}
      loading="lazy"
      className="block aspect-[390/844] w-full max-w-[260px] border border-[#d7d7d7] bg-[#f8f8f8]"
    />
  );
}

const steps = [
  { title: "lpStep1Title", body: "lpStep1Body", alt: "lpStep1Alt", shot: "sp-empty" },
  { title: "lpStep2Title", body: "lpStep2Body", alt: "lpStep2Alt", shot: "sp-typed" },
  { title: "lpStep3Title", body: "lpStep3Body", alt: "lpStep3Alt", shot: "sp-saved" },
];

const historyItems = ["lpHistoryItem1", "lpHistoryItem2", "lpHistoryItem3", "lpHistoryItem4"];

const faqs = [
  { q: "lpFaq1Q", a: "lpFaq1A" },
  { q: "lpFaq2Q", a: "lpFaq2A" },
  { q: "lpFaq3Q", a: "lpFaq3A" },
  { q: "lpFaq4Q", a: "lpFaq4A" },
];

const container = "mx-auto w-full max-w-[1040px] px-6 md:px-10";
const sectionGap = "mt-20 md:mt-32";
const h2Class = "text-[26px] font-bold leading-[1.35] tracking-normal md:text-[36px]";

export default function Landing() {
  const { t, toggleLanguage, language } = useLanguage();

  useEffect(() => {
    const previousTitle = document.title;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const previousDescription = meta?.content;
    const previousLang = document.documentElement.lang;
    document.title = t("lpTitle");
    if (meta) meta.content = t("lpMetaDescription");
    document.documentElement.lang = language;
    return () => {
      document.title = previousTitle;
      if (meta && previousDescription !== undefined) meta.content = previousDescription;
      document.documentElement.lang = previousLang;
    };
    // t は描画のたびに作り直されるので、言語が変わったときだけ書き換える。
  }, [language]);

  return (
    <div
      className="min-h-[100dvh] bg-[#f8f8f8] text-[17px] leading-[1.75] tracking-[0.02em] text-[#060606]"
      style={{ fontFamily: 'Inter, "Noto Sans JP", sans-serif' }}
    >
      <header className="border-b border-[#d7d7d7]">
        <div className={`${container} flex h-16 items-center justify-between`}>
          <span className="flex items-center gap-2 text-[17px] font-bold tracking-normal">
            <img src="/images/icon-tatac-generated.png" alt="" width={32} height={32} className="h-8 w-8" />
            TATAC
          </span>
          <nav className="flex items-center gap-6 text-base">
            <button
              type="button"
              onClick={toggleLanguage}
              lang={language === "ja" ? "en" : "ja"}
              className="min-h-11 underline underline-offset-4 hover:no-underline"
            >
              {t("lpLanguageSwitch")}
            </button>
            <Link href={CTA_HREF} className="hidden min-h-11 items-center font-bold underline underline-offset-4 hover:no-underline sm:inline-flex">
              {t("lpOpenApp")}
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className={`${container} pt-16 md:pt-24`}>
          <h1 className="max-w-[16em] text-[34px] font-bold leading-[1.25] tracking-normal md:text-[52px]">
            {t("lpHeroTitle")}
          </h1>
          <p className="mt-6 max-w-[34em]">{t("lpHeroBody")}</p>
          <div className="mt-10">
            <CtaButton label={t("lpCta")} />
            <p className="mt-4">{t("lpCtaNote")}</p>
          </div>
        </section>

        <div className="mt-14 bg-[#e8e8e8] py-10 md:mt-20 md:py-16">
          <div className={container}>
            <HeroScreen />
          </div>
        </div>

        <section className={`${sectionGap} ${container}`} aria-labelledby="lp-how">
          <h2 id="lp-how" className={h2Class}>
            {t("lpHowTitle")}
          </h2>
        </section>
        <div className="mt-10 bg-[#e8e8e8] py-10 md:py-14">
          <ol className={`${container} grid gap-12 md:grid-cols-3 md:gap-10`}>
            {steps.map((step, i) => (
              <li key={step.title}>
                <PhoneScreen src={`/images/lp/${step.shot}-${language}.webp`} alt={t(step.alt)} />
                <h3 className="mt-6 text-[22px] font-bold leading-[1.4] tracking-[0.01em]">
                  <span className="mr-3">{i + 1}</span>
                  {t(step.title)}
                </h3>
                <p className="mt-2 max-w-[22em]">{t(step.body)}</p>
              </li>
            ))}
          </ol>
        </div>

        <section className={`${sectionGap} ${container} grid items-start gap-10 md:grid-cols-[1fr_auto] md:gap-16`}>
          <div>
            <h2 className={h2Class}>{t("lpHistoryTitle")}</h2>
            <p className="mt-6 max-w-[34em]">{t("lpHistoryBody")}</p>
            <ul className="mt-6 max-w-[34em] list-disc space-y-2 pl-6">
              {historyItems.map((item) => (
                <li key={item}>{t(item)}</li>
              ))}
            </ul>
          </div>
          <div className="bg-[#e8e8e8] p-6 md:p-8">
            <PhoneScreen src={`/images/lp/sp-history-${language}.webp`} alt={t("lpHistoryAlt")} />
          </div>
        </section>

        <section className={`${sectionGap} ${container}`}>
          <h2 className={`${h2Class} max-w-[20em]`}>{t("lpStorageTitle")}</h2>
          <p className="mt-6 max-w-[34em]">{t("lpStorageBody1")}</p>
          <p className="mt-6 max-w-[34em]">{t("lpStorageBody2")}</p>
        </section>

        <section className={`${sectionGap} ${container}`} aria-labelledby="lp-faq">
          <h2 id="lp-faq" className={h2Class}>
            {t("lpFaqTitle")}
          </h2>
          <dl className="mt-8 max-w-[40em] border-b border-[#d7d7d7]">
            {faqs.map((faq) => (
              <div key={faq.q} className="border-t border-[#d7d7d7] py-6">
                <dt className="font-bold">{t(faq.q)}</dt>
                <dd className="mt-2">{t(faq.a)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={`${sectionGap} ${container} pb-20 md:pb-32`}>
          <h2 className={`${h2Class} max-w-[18em]`}>{t("lpFinalTitle")}</h2>
          <div className="mt-8">
            <CtaButton label={t("lpCta")} />
            <p className="mt-4">{t("lpCtaNote")}</p>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#d7d7d7]">
        <div className={`${container} flex flex-wrap items-center justify-between gap-4 py-6 text-base`}>
          <span>{t("lpFooterLicense")}</span>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={toggleLanguage}
              lang={language === "ja" ? "en" : "ja"}
              className="min-h-11 underline underline-offset-4 hover:no-underline"
            >
              {t("lpLanguageSwitch")}
            </button>
            <Link href={CTA_HREF} className="inline-flex min-h-11 items-center underline underline-offset-4 hover:no-underline">
              {t("lpOpenApp")}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
