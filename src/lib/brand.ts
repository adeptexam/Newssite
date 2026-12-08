import logoAsset from "@/assets/ronb-update-logo.png.asset.json";
import featuredAsset from "@/assets/ronb-update-featured.jpg.asset.json";

// Asset files are served same-origin on both the server-rendered page and in the browser.
const assetUrl = (url: string) => url;

export const BRAND = {
  name: "RONB Update",
  fullName: "Routine of Nepal Banda Update",
  website: "https://www.ronbupdate.com/",
  phone: "+977-9858091920",
  phoneHref: "tel:+9779858091920",
  description: "RONB Update मा पढ्नुहोस् नेपाल र विश्वका ताजा समाचार, राजनीति, अर्थतन्त्र, समाज, प्रविधि र खेलकुदका अपडेट।",
  logo: assetUrl(logoAsset.url),
  featuredImage: assetUrl(featuredAsset.url),
  socials: [
    { name: "Facebook", url: "https://facebook.com/ronbnepalupdate" },
    { name: "X", url: "https://twitter.com/RONBupdate" },
    { name: "YouTube", url: "https://www.youtube.com/@ronbnepalupdate" },
    { name: "Instagram", url: "https://www.instagram.com/ronbupdate/" },
  ],
} as const;