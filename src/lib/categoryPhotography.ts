import kathmandu from "@/assets/category-kathmandu.jpg.asset.json";
import cricket from "@/assets/category-cricket.jpg.asset.json";
import mountains from "@/assets/category-mountains.jpg.asset.json";
// Asset files are served same-origin on both the server-rendered page and in the browser.
const assetUrl = (url: string) => url;

export type PhotoSubject = {
  image_url?: string | null | undefined;
  title: string;
  categories?: { slug?: string | null | undefined; name_np?: string | null | undefined } | null | undefined;
};

const filePhotos = {
  kathmandu: { url: kathmandu.url, alt: "काठमाडौं दरबार क्षेत्र — फाइल तस्बिर", credit: "Immanuelle · CC BY 4.0", source: "https://commons.wikimedia.org/wiki/File:Durbar_Square,_Kathmandu-72.jpg" },
  cricket: { url: cricket.url, alt: "त्रिभुवन विश्वविद्यालय अन्तर्राष्ट्रिय क्रिकेट मैदान — फाइल तस्बिर", credit: "Janak Bhatta · CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Tribhuvan_University_International_Cricket_Stadium.jpg" },
  mountains: { url: mountains.url, alt: "अन्नपूर्ण हिमशृंखला — फाइल तस्बिर", credit: "Bijay Chaurasia · CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Annapurna_Massif-IMG_5221-Pano.jpg" },
};

/** Preserve original editorial images; only replace random demo photos with credited Nepal file photos. */
export function categoryPhotography(post: PhotoSubject) {
  const sampleImage = /picsum\.photos|placehold\.(co|it)|placeholder\.svg/.test(post.image_url ?? "");
  if (!sampleImage) return null;
  const topic = `${post.categories?.slug ?? ""} ${post.categories?.name_np ?? ""} ${post.title}`;
  const photo = /cricket|क्रिकेट|sports|खेल/i.test(topic) ? filePhotos.cricket
    : /tourism|पर्यटन|हिमाल|अन्नपूर्ण|world|विश्व|जलवायु/i.test(topic) ? filePhotos.mountains
    : filePhotos.kathmandu;
  return { ...photo, url: assetUrl(photo.url) };
}