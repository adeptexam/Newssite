import type { FeelingKey } from "@/hooks/useReactions";

/**
 * Flat Facebook-style reaction faces, drawn as inline SVG so they render
 * identically on every device (no system emoji fonts involved).
 */

const FACE = "#FBD35B";
const FACE_DARK = "#F4B740";
const INK = "#5B4B22";
const RED = "#F4505F";
const RED_DARK = "#D93B4C";
const WHITE = "#FFFFFF";
const TONGUE = "#E0574B";
const HAND = "#F9CE6F";

type Props = { className?: string | undefined };

const Wrap = ({ children, className }: { children: React.ReactNode; className?: string | undefined }) => (
  <svg viewBox="0 0 64 64" className={className} role="presentation" focusable="false">
    {children}
  </svg>
);

const Happy = ({ className }: Props) => (
  <Wrap className={className}>
    <circle cx="32" cy="32" r="30" fill={FACE} />
    <circle cx="22" cy="25" r="3.6" fill={INK} />
    <circle cx="42" cy="25" r="3.6" fill={INK} />
    <path d="M17 36c0 8.5 6.8 14 15 14s15-5.5 15-14z" fill={INK} />
    <path d="M22.5 46.5c2.7-1.9 6-2.9 9.5-2.9s6.8 1 9.5 2.9A14.7 14.7 0 0 1 32 50c-3.7 0-7-1.3-9.5-3.5z" fill={WHITE} />
  </Wrap>
);

const Sad = ({ className }: Props) => (
  <Wrap className={className}>
    <circle cx="32" cy="32" r="30" fill={FACE} />
    <circle cx="22" cy="26" r="3.6" fill={INK} />
    <circle cx="42" cy="26" r="3.6" fill={INK} />
    <path d="M22 45c2.8-3.6 6.2-5.4 10-5.4s7.2 1.8 10 5.4" fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
  </Wrap>
);

const Surprised = ({ className }: Props) => (
  <Wrap className={className}>
    <circle cx="32" cy="32" r="30" fill={FACE} />
    <path d="M14 20c3.4-2.6 7.6-3 11.4-1.4" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    <path d="M38.5 17.5c3.8-1.4 8-0.8 11.3 1.9" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    <circle cx="22" cy="28" r="3.4" fill={INK} />
    <circle cx="43" cy="28" r="3.4" fill={INK} />
    <path d="M24 42c4.5-1.6 9.5-1.6 14 0" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
    <path d="M31 47c-3.5 0-6 2-6 5.5 0 4 3 7 7.5 7 4 0 6.5-2.2 6.5-5 0-2.6-2-4-4.5-4.6-2-.5-3.5-1.2-3.5-2.9z" fill={HAND} stroke={FACE_DARK} strokeWidth="1.4" />
  </Wrap>
);

const Excited = ({ className }: Props) => (
  <Wrap className={className}>
    <circle cx="32" cy="32" r="30" fill={FACE} />
    <path d="M15 21l9 5-9 5" fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M49 21l-9 5 9 5" fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M18 38h28c0 8-6.3 13-14 13s-14-5-14-13z" fill={INK} />
    <path d="M30 51.5c-2.5 0-4.5 2-4.5 4.5h9c0-2.5-2-4.5-4.5-4.5z" fill={TONGUE} />
    <path d="M25 47c2 3 5 5 8.5 5 2.4 0 4.7-.9 6.5-2.4A16 16 0 0 1 32 51c-2.5 0-4.9-.6-7-1.6z" fill={WHITE} opacity="0.001" />
  </Wrap>
);

const Angry = ({ className }: Props) => (
  <Wrap className={className}>
    <circle cx="32" cy="32" r="30" fill={RED} />
    <path d="M44 8l3.2 3.2M50.4 8l-3.2 3.2" stroke={WHITE} strokeWidth="2.6" strokeLinecap="round" />
    <path d="M13 24l12 5" fill="none" stroke={RED_DARK} strokeWidth="3.6" strokeLinecap="round" />
    <path d="M51 24l-12 5" fill="none" stroke={RED_DARK} strokeWidth="3.6" strokeLinecap="round" />
    <circle cx="22" cy="33" r="3.4" fill={RED_DARK} />
    <circle cx="42" cy="33" r="3.4" fill={RED_DARK} />
    <rect x="20" y="42" width="24" height="7" rx="3.5" fill={WHITE} />
    <path d="M28 42v7M36 42v7" stroke={RED_DARK} strokeWidth="1.6" />
  </Wrap>
);

export const REACTION_FACES: Record<FeelingKey, (p: Props) => React.JSX.Element> = {
  happy: Happy,
  sad: Sad,
  surprised: Surprised,
  excited: Excited,
  angry: Angry,
};

export default REACTION_FACES;
