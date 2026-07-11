import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, Languages } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useIsMobile } from "@/hooks/useMobile";

// UX_RATIONALE:
// - conversion_first: LPの役割はアプリ本体（/）への遷移。全セクションのCTAが同じ導線を指す。
// - show_dont_tell: 「速さ」は主張ではなくデモで見せる。ヒーロー直下に実際の入力体験を再現した
//   タイピングアニメーションを置き、Ctrl+Enter→SAVEDの流れを体感させる。
// - zen_monolith: アプリ本体とデザイン言語を完全共有（白黒・radius 0・border-2・font-black uppercase）。
//   LPだけ装飾的にならないよう、階層はタイポグラフィと罫線のみで作る。

const CTA_HREF = "/";

function CtaButton({ label }: { label: string }) {
  return (
    <Button
      asChild
      className="rounded-none h-auto bg-foreground text-background hover:bg-foreground/90 border-2 border-foreground px-8 py-4 text-base font-black uppercase tracking-widest"
    >
      <Link href={CTA_HREF}>
        {label}
        <ArrowRight className="size-5" />
      </Link>
    </Button>
  );
}

const TYPE_INTERVAL_MS = 70;
const SAVED_VISIBLE_MS = 1100;
const PAUSE_AFTER_TYPING_MS = 600;

function DemoFrame() {
  const { t } = useLanguage();
  const isMobile = useIsMobile();
  const [display, setDisplay] = useState("");
  const [saved, setSaved] = useState(false);
  const samples = [t("lpDemoSample1"), t("lpDemoSample2"), t("lpDemoSample3")];
  const samplesKey = samples.join("|");
  const samplesRef = useRef(samples);
  samplesRef.current = samples;

  useEffect(() => {
    let sampleIndex = 0;
    let charIndex = 0;
    let timer: ReturnType<typeof setTimeout>;

    const typeNext = () => {
      const sample = samplesRef.current[sampleIndex];
      if (charIndex < sample.length) {
        charIndex += 1;
        setDisplay(sample.slice(0, charIndex));
        timer = setTimeout(typeNext, TYPE_INTERVAL_MS);
      } else {
        timer = setTimeout(() => {
          setSaved(true);
          timer = setTimeout(() => {
            setSaved(false);
            setDisplay("");
            sampleIndex = (sampleIndex + 1) % samplesRef.current.length;
            charIndex = 0;
            timer = setTimeout(typeNext, 500);
          }, SAVED_VISIBLE_MS);
        }, PAUSE_AFTER_TYPING_MS);
      }
    };

    setDisplay("");
    setSaved(false);
    timer = setTimeout(typeNext, 800);
    return () => clearTimeout(timer);
  }, [samplesKey]);

  return (
    <div aria-hidden="true" className="border-2 border-foreground bg-background select-none">
      <div className="flex items-center justify-between px-4 py-2 border-b-2 border-foreground">
        <span className="font-black text-sm tracking-tight uppercase">TATAC</span>
        <span className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
          {isMobile ? t("lpHowStep3Mobile") : "Ctrl+Enter"}
        </span>
      </div>
      <div className="relative h-40 md:h-48 p-5 text-lg md:text-xl leading-relaxed">
        {display.length === 0 && !saved && (
          <span className="text-muted-foreground/30">{t("newMemoPlaceholder")}</span>
        )}
        <span>{display}</span>
        <span className="inline-block w-[2px] h-[1.2em] align-text-bottom bg-foreground animate-pulse" />
        {saved && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 border-2 border-foreground bg-background px-4 py-1.5 font-bold uppercase tracking-widest text-sm"
          >
            {t("saved")}
          </motion.div>
        )}
      </div>
    </div>
  );
}

const getStats = (isMobile: boolean) => [
  { value: "lpStatSignupValue", label: "lpStatSignupLabel" },
  {
    value: "lpStatSaveValue",
    label: isMobile ? "lpStatSaveLabelMobile" : "lpStatSaveLabel",
  },
  { value: "lpStatLocalValue", label: "lpStatLocalLabel" },
];

const features = [
  { title: "lpFeatureReflexTitle", body: "lpFeatureReflexBody" },
  { title: "lpFeatureLocalTitle", body: "lpFeatureLocalBody" },
  { title: "lpFeatureAutosaveTitle", body: "lpFeatureAutosaveBody" },
  { title: "lpFeatureHistoryTitle", body: "lpFeatureHistoryBody" },
  { title: "lpFeatureExportTitle", body: "lpFeatureExportBody" },
  { title: "lpFeaturePwaTitle", body: "lpFeaturePwaBody" },
];

const getSteps = (isMobile: boolean) => [
  { title: "lpHowStep1", body: "lpHowStep1Body" },
  { title: "lpHowStep2", body: "lpHowStep2Body" },
  { title: isMobile ? "lpHowStep3Mobile" : "lpHowStep3", body: "lpHowStep3Body" },
];

export default function Landing() {
  const { t, toggleLanguage, language } = useLanguage();
  const isMobile = useIsMobile();
  const stats = getStats(isMobile);
  const steps = getSteps(isMobile);

  return (
    <div className="min-h-[100dvh] bg-background text-foreground">
      <header className="sticky top-0 z-20 flex items-center justify-between px-4 py-3 border-b-2 border-foreground bg-background">
        <div className="flex items-center gap-2 font-black text-lg tracking-tight uppercase select-none">
          <img
            src="/images/icon-tatac-generated.png"
            alt="TATAC app icon"
            className="w-8 h-8 rounded-none"
          />
          <span>TATAC</span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            onClick={toggleLanguage}
            className="rounded-none font-bold uppercase tracking-widest text-xs hover:bg-muted"
          >
            <Languages className="size-4" />
            {language === "ja" ? "EN" : "JA"}
          </Button>
          <Button
            asChild
            className="rounded-none bg-foreground text-background hover:bg-foreground/90 font-black uppercase tracking-widest text-xs"
          >
            <Link href={CTA_HREF}>{t("lpOpenApp")}</Link>
          </Button>
        </div>
      </header>

      <main className="container">
        <section className="py-16 md:py-24">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.12 } } }}
          >
            <motion.h1
              variants={{
                hidden: { opacity: 0, y: 16 },
                visible: { opacity: 1, y: 0 },
              }}
              className="font-black uppercase tracking-tighter leading-[0.95] text-5xl md:text-8xl"
            >
              {t("lpHeroTitle1")}
              <br />
              {t("lpHeroTitle2")}
            </motion.h1>
            <motion.p
              variants={{
                hidden: { opacity: 0, y: 16 },
                visible: { opacity: 1, y: 0 },
              }}
              className="mt-8 max-w-xl text-base md:text-lg font-medium leading-relaxed text-muted-foreground"
            >
              {t("lpHeroSub")}
            </motion.p>
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 16 },
                visible: { opacity: 1, y: 0 },
              }}
              className="mt-10 flex flex-col items-start gap-3"
            >
              <CtaButton label={t("lpCta")} />
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                {t("lpCtaNote")}
              </p>
            </motion.div>
          </motion.div>

          <div className="mt-16 max-w-2xl">
            <DemoFrame />
          </div>
        </section>

        <section className="border-t-2 border-foreground grid grid-cols-1 md:grid-cols-3">
          {stats.map((stat, i) => (
            <div
              key={stat.label}
              className={`py-10 md:px-8 ${i > 0 ? "border-t md:border-t-0 md:border-l border-border" : ""} ${i === 0 ? "md:pl-0" : ""}`}
            >
              <p className="font-black text-6xl md:text-7xl tracking-tighter">{t(stat.value)}</p>
              <p className="mt-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                {t(stat.label)}
              </p>
            </div>
          ))}
        </section>

        <section className="border-t-2 border-foreground py-16 md:py-24 grid grid-cols-1 md:grid-cols-12 gap-8">
          <h2 className="md:col-span-4 font-black text-2xl uppercase tracking-tighter">
            <span className="border-b-2 border-foreground pb-1">{t("lpPhilosophyTitle")}</span>
          </h2>
          <div className="md:col-span-8 space-y-4 max-w-2xl">
            <p className="text-xl md:text-2xl font-bold leading-snug">{t("aboutDesc")}</p>
            <p className="text-base font-medium leading-relaxed text-muted-foreground">
              {t("aboutDescDetail")}
            </p>
          </div>
        </section>

        <section className="border-t-2 border-foreground py-16 md:py-24">
          <h2 className="font-black text-3xl md:text-5xl uppercase tracking-tighter">
            {t("lpFeaturesTitle")}
          </h2>
          <div className="mt-12">
            {features.map((feature, i) => (
              <div
                key={feature.title}
                className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-8 py-6 border-t border-border first:border-t-2 first:border-foreground"
              >
                <span className="md:col-span-1 font-black text-sm text-muted-foreground pt-1">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="md:col-span-4 font-black text-xl uppercase tracking-tight">
                  {t(feature.title)}
                </h3>
                <p className="md:col-span-7 font-medium leading-relaxed text-muted-foreground max-w-xl">
                  {t(feature.body)}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t-2 border-foreground py-16 md:py-24">
          <h2 className="font-black text-2xl uppercase tracking-tighter">
            <span className="border-b-2 border-foreground pb-1">{t("lpHowTitle")}</span>
          </h2>
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
            {steps.map((step, i) => (
              <div key={step.title}>
                <p className="font-black text-7xl md:text-8xl tracking-tighter text-muted-foreground/20">
                  {i + 1}
                </p>
                <h3 className="mt-2 font-black text-2xl uppercase tracking-tight">
                  {t(step.title)}
                </h3>
                <p className="mt-2 font-medium leading-relaxed text-muted-foreground">
                  {t(step.body)}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <section className="bg-foreground text-background">
        <div className="container py-20 md:py-28 flex flex-col items-start gap-8">
          <h2 className="font-black uppercase tracking-tighter leading-[0.95] text-4xl md:text-7xl">
            <span className="inline-block">{t("lpFinalTitle1")}</span>
            {language === "en" && " "}
            <span className="inline-block">{t("lpFinalTitle2")}</span>
          </h2>
          <Button
            asChild
            className="rounded-none h-auto bg-background text-foreground hover:bg-background/90 border-2 border-background px-8 py-4 text-base font-black uppercase tracking-widest"
          >
            <Link href={CTA_HREF}>
              {t("lpCta")}
              <ArrowRight className="size-5" />
            </Link>
          </Button>
        </div>
      </section>

      <footer className="border-t-2 border-foreground">
        <div className="container py-6 flex items-center justify-between text-xs font-bold uppercase tracking-widest text-muted-foreground">
          <span>TATAC — MIT License</span>
          <Link href={CTA_HREF} className="hover:text-foreground transition-colors">
            {t("lpOpenApp")}
          </Link>
        </div>
      </footer>
    </div>
  );
}
