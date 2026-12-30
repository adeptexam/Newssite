import { useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import SiteLayout from "@/components/SiteLayout";
import { Link } from "@/lib/router-compat";
import { BRAND } from "@/lib/brand";

const SITE = "https://newsify-your-spot.lovable.app";
const ATTRIBUTION = `स्रोत: <a href="${SITE}/">${BRAND.name}</a>`;
const BADGE = `<a href="${SITE}/" rel="noopener">${BRAND.name} — नेपालका ताजा समाचार</a>`;

const CopyBox = ({ label, value }: { label: string; value: string }) => {
  const [done, setDone] = useState(false);
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <p className="text-sm font-bold text-foreground">{label}</p>
      <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <code className="block min-w-0 truncate rounded-md bg-secondary px-3 py-2 text-xs text-foreground">{value}</code>
        <button type="button" aria-label={`${label} कपी गर्नुहोस्`} onClick={() => { void navigator.clipboard?.writeText(value); setDone(true); window.setTimeout(() => setDone(false), 1800); }}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-border text-foreground hover:text-accent">
          {done ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
};

/** Press & media page: brand facts, downloadable press kit and ready-to-paste citation links for journalists and partners. */
const PressPage = () => (
  <SiteLayout>
    <main className="container mx-auto max-w-4xl px-4 py-8 sm:py-12">
      <p className="text-sm font-semibold text-accent">प्रेस तथा मिडिया</p>
      <h1 className="mt-2 font-noto text-3xl font-bold text-nav-ink sm:text-4xl">{BRAND.name} प्रेस किट</h1>
      <p className="mt-4 text-base leading-relaxed text-muted-foreground">
        पत्रकार, अनुसन्धानकर्ता, ब्लगर र साझेदार संस्थाका लागि {BRAND.name} ({BRAND.fullName}) सम्बन्धी आधिकारिक जानकारी, लोगो र उद्धरण निर्देशन।
        हाम्रो समाचार उद्धृत गर्दा मूल लेखको लिङ्क दिनुहोस्।
      </p>

      <section className="mt-8 grid gap-4 sm:grid-cols-3" aria-label="मुख्य तथ्य">
        {[["के हो", "नेपाली भाषाको डिजिटल समाचार पोर्टल"], ["विषय", "राजनीति, अर्थतन्त्र, समाज, प्रविधि, खेलकुद, विश्व"], ["अपडेट", "दिनभरि, हरेक केही मिनेटमा"]].map(([k, v]) => (
          <div key={k} className="rounded-lg border border-border bg-card p-4">
            <p className="text-xs font-semibold text-muted-foreground">{k}</p>
            <p className="mt-1 font-semibold text-foreground">{v}</p>
          </div>
        ))}
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold text-nav-ink">लोगो र तस्बिर</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {[[BRAND.logo, "लोगो (PNG)", "ronb-update-logo.png", "object-contain p-6"], [BRAND.featuredImage, "सेयर तस्बिर (JPG)", "ronb-update-featured.jpg", "object-cover"]].map(([src, label, file, fit]) => (
            <figure key={file} className="overflow-hidden rounded-lg border border-border bg-card">
              <img src={src} alt={`${BRAND.name} ${label}`} width={640} height={336} loading="lazy" decoding="async" className={`aspect-[40/21] w-full bg-surface ${fit}`} />
              <figcaption className="flex items-center justify-between gap-2 p-3 text-sm font-semibold text-foreground">
                {label}
                <a href={src} download={file} className="inline-flex items-center gap-1 text-accent hover:underline"><Download className="h-4 w-4" /> डाउनलोड</a>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted-foreground">लोगोको रङ, आकार वा अनुपात परिवर्तन नगर्नुहोस्।</p>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold text-nav-ink">हाम्रो समाचार कसरी उद्धृत गर्ने</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">
          <li>छोटो अंश प्रयोग गर्न सकिन्छ; पूरा समाचार पुनःप्रकाशन गर्न पूर्वअनुमति लिनुहोस्।</li>
          <li>प्रत्येक उद्धरणमा मूल समाचारको सीधा लिङ्क राख्नुहोस्।</li>
          <li>तस्बिरको क्रेडिट जस्ताको तस्तै राख्नुहोस्।</li>
        </ul>
        <div className="mt-4 grid gap-3">
          <CopyBox label="उद्धरण लिङ्क (HTML)" value={ATTRIBUTION} />
          <CopyBox label="वेबसाइटमा राख्ने लिङ्क" value={BADGE} />
          <CopyBox label="RSS फिड" value={`${SITE}/rss.xml`} />
        </div>
      </section>

      <section className="mt-10 rounded-lg border border-border bg-surface p-5">
        <h2 className="text-xl font-bold text-nav-ink">मिडिया सम्पर्क</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          अन्तर्वार्ता, साझेदारी वा तथ्य पुष्टिका लागि <a href={BRAND.phoneHref} className="font-semibold text-accent hover:underline">{BRAND.phone}</a> मा फोन गर्नुहोस् वा{" "}
          <Link to="/contact" className="font-semibold text-accent hover:underline">सम्पर्क पृष्ठ</Link> बाट सन्देश पठाउनुहोस्।
        </p>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
          {BRAND.socials.map((s) => <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer me" className="text-accent hover:underline">{s.name}</a>)}
        </p>
      </section>
    </main>
  </SiteLayout>
);

export default PressPage;
