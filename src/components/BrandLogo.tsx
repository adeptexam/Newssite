import { useBrand } from "@/hooks/useBrand";
import { useResolvedAppearance } from "@/hooks/useAppearance";

const BrandLogo = ({ compact = false, footer = false }: { compact?: boolean | undefined; footer?: boolean | undefined }) => {
  const brand = useBrand();
  const appearance = useResolvedAppearance(footer ? "footer" : "header");
  const source = appearance?.logo || (footer ? brand.footerLogo : brand.logo);
  const mobileSource = appearance?.mobileLogo || source;
  const image = <><source media="(max-width: 767px)" srcSet={mobileSource}/><img src={appearance?.transparent && appearance.alternateLogo ? appearance.alternateLogo : source} alt={brand.name} className="appearance-logo h-12 w-auto max-w-[min(72vw,320px)] object-contain"/></>;
  if (appearance) return <picture>{image}</picture>;

  if (compact) {
    // Tight spots (menu drawer, login, newsroom, footer): logo only, modest size.
    return (
      <img
        src={footer ? brand.footerLogo : brand.logo}
        alt={brand.name}
        className="h-9 w-auto max-w-[160px] object-contain"
      />
    );
  }

  // Masthead: logo only, no name text. Width stays flexible so a wider logo file just works.
  return (
    <img
      src={footer ? brand.footerLogo : brand.logo}
      alt={brand.name}
      className="h-12 w-auto max-w-[min(72vw,320px)] object-contain min-[380px]:h-14 sm:h-24 sm:max-w-[min(60vw,480px)] lg:h-28 lg:max-w-[560px]"
    />
  );
};

export default BrandLogo;
