import { useBrand } from "@/hooks/useBrand";

const BrandLogo = ({ compact = false, footer = false }: { compact?: boolean | undefined; footer?: boolean | undefined }) => {
  const brand = useBrand();
  const source = footer ? brand.footerLogo : brand.logo;

  // Tight spots (menu drawer, login, newsroom, footer): logo only, modest size.
  if (compact) return <img src={source} alt={brand.name} className="h-9 w-auto max-w-[160px] object-contain" />;

  // Masthead: logo only, no name text. Width stays flexible so a wider logo file just works.
  return (
    <img
      src={source}
      alt={brand.name}
      className="h-12 w-auto max-w-[min(72vw,320px)] object-contain min-[380px]:h-14 sm:h-24 sm:max-w-[min(60vw,480px)] lg:h-28 lg:max-w-[560px]"
    />
  );
};

export default BrandLogo;
