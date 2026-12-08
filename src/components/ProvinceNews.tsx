import { useMemo, useState } from "react";
import { Link } from "@/lib/router-compat";
import { MapPin, ArrowRight } from "lucide-react";
import NewsCard from "./NewsCard";
import { usePublishedPosts } from "@/hooks/useNews";
import type { Post } from "@/lib/news";

/** The seven provinces with the place names commonly used in Nepali news copy. */
export const PROVINCES: { id: string; name: string; keywords: string[] }[] = [
  {
    id: "koshi",
    name: "कोशी",
    keywords: ["कोशी", "विराटनगर", "झापा", "मोरङ", "सुनसरी", "इलाम", "धरान", "इटहरी", "धनकुटा", "ताप्लेजुङ", "भोजपुर", "ओखलढुंगा", "उदयपुर", "खोटाङ", "सोलुखुम्बु", "संखुवासभा", "तेह्रथुम", "पाँचथर"],
  },
  {
    id: "madhesh",
    name: "मधेश",
    keywords: ["मधेश", "जनकपुर", "धनुषा", "महोत्तरी", "सर्लाही", "सिरहा", "सप्तरी", "बारा", "पर्सा", "रौतहट", "वीरगञ्ज", "बिरगंज", "कलैया", "मलंगवा", "गौर", "राजविराज"],
  },
  {
    id: "bagmati",
    name: "बागमती",
    keywords: ["बागमती", "काठमाडौं", "काठमाण्डौ", "ललितपुर", "भक्तपुर", "चितवन", "भरतपुर", "हेटौंडा", "मकवानपुर", "धादिङ", "नुवाकोट", "काभ्रे", "सिन्धुली", "रामेछाप", "दोलखा", "रसुवा", "सिन्धुपाल्चोक"],
  },
  {
    id: "gandaki",
    name: "गण्डकी",
    keywords: ["गण्डकी", "पोखरा", "कास्की", "लमजुङ", "गोरखा", "तनहुँ", "स्याङ्जा", "पर्वत", "बागलुङ", "म्याग्दी", "मुस्ताङ", "मनाङ", "नवलपुर"],
  },
  {
    id: "lumbini",
    name: "लुम्बिनी",
    keywords: ["लुम्बिनी", "बुटवल", "भैरहवा", "रुपन्देही", "कपिलवस्तु", "दाङ", "घोराही", "नेपालगन्ज", "बाँके", "बर्दिया", "प्युठान", "रोल्पा", "अर्घाखाँची", "गुल्मी", "पाल्पा", "रुकुम"],
  },
  {
    id: "karnali",
    name: "कर्णाली",
    keywords: ["कर्णाली", "सुर्खेत", "वीरेन्द्रनगर", "जुम्ला", "हुम्ला", "मुगु", "डोल्पा", "कालिकोट", "जाजरकोट", "दैलेख", "सल्यान"],
  },
  {
    id: "sudurpashchim",
    name: "सुदूरपश्चिम",
    keywords: ["सुदूरपश्चिम", "धनगढी", "कैलाली", "कञ्चनपुर", "महेन्द्रनगर", "डोटी", "डडेल्धुरा", "बैतडी", "दार्चुला", "अछाम", "बझाङ", "बाजुरा"],
  },
];

const matches = (post: Post, keywords: string[]) => {
  const haystack = `${post.title} ${post.excerpt ?? ""} ${post.content ?? ""}`;
  return keywords.some((k) => haystack.includes(k));
};

const ProvinceNews = () => {
  const { data: posts = [] } = usePublishedPosts();
  const [active, setActive] = useState(PROVINCES[0]?.id ?? "");

  const buckets = useMemo(() => {
    const map = new Map<string, Post[]>();
    PROVINCES.forEach((p) => map.set(p.id, posts.filter((post) => matches(post, p.keywords)).slice(0, 8)));
    return map;
  }, [posts]);

  const available = PROVINCES.filter((p) => (buckets.get(p.id) ?? []).length > 0);
  if (available.length === 0) return null;

  const current = available.some((p) => p.id === active) ? active : available[0]!.id;
  const items = buckets.get(current) ?? [];

  return (
    <section className="bg-secondary/50 border-y border-border py-10">
      <div className="container mx-auto px-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="ok-section-title text-foreground inline-flex items-center gap-2">
            <MapPin className="w-5 h-5 text-accent" /> ७ प्रदेश
          </h2>
          <Link
            to="/latest"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:gap-2.5 transition-all"
          >
            सबै हेर्नुहोस् <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="mt-4 -mx-4 px-4 overflow-x-auto">
          <div className="flex items-center gap-2 min-w-max pb-1">
            {available.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActive(p.id)}
                className={`px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
                  p.id === current
                    ? "bg-accent text-accent-foreground border-accent"
                    : "bg-card border-border text-muted-foreground hover:text-accent hover:border-accent"
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-7">
          {items.map((post) => (
            <NewsCard key={post.id} post={post} variant="vertical" />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProvinceNews;
