"use client";

import type { ReactNode, SVGProps } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check, ChevronDown, ChevronRight, Copy, Heart, HeartFilled, Menu, Moon,
  Mute, Notification, Pause, Play, Plus, Sun, X,
} from "@/components/icons";
import { motionTokens } from "../lib/motion-tokens";
import styles from "./icon-morph.module.css";

export type IconMorphName = "menu" | "play" | "plus" | "copy" | "theme" | "chevron" | "bell" | "heart";

export interface IconMorphIconProps extends Omit<SVGProps<SVGSVGElement>, "ref" | "children"> {
  state?: boolean;
  size?: number;
}

export interface IconMorphProps extends IconMorphIconProps {
  name: IconMorphName;
}

function AnimatedGlyph({
  offGlyph: OffGlyph, onGlyph: OnGlyph, state = false, size = 24, ...props
}: IconMorphIconProps & { offGlyph: typeof Menu; onGlyph: typeof Menu }) {
  const reduced = useReducedMotion();
  const Glyph = state ? OnGlyph : OffGlyph;
  const transition = reduced ? { duration: 0 } : motionTokens.spring.morph;

  return <span className={styles.swap}>
    <AnimatePresence initial={false}>
      <motion.span key={String(state)} className={styles.layer}
        initial={{ opacity: 0, scale: reduced ? 1 : .85 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: reduced ? 1 : .85 }}
        transition={transition}>
        <Glyph size={size} aria-hidden="true" focusable="false" {...props} />
      </motion.span>
    </AnimatePresence>
  </span>;
}

export function MenuIcon(props: IconMorphIconProps) {
  return <AnimatedGlyph offGlyph={Menu} onGlyph={X} {...props} />;
}

export function PlayPauseIcon(props: IconMorphIconProps) {
  return <AnimatedGlyph offGlyph={Play} onGlyph={Pause} {...props} />;
}

export function PlusCheckIcon(props: IconMorphIconProps) {
  return <AnimatedGlyph offGlyph={Plus} onGlyph={Check} {...props} />;
}

export function CopyCheckIcon(props: IconMorphIconProps) {
  return <AnimatedGlyph offGlyph={Copy} onGlyph={Check} {...props} />;
}

export function SunMoonIcon(props: IconMorphIconProps) {
  return <AnimatedGlyph offGlyph={Sun} onGlyph={Moon} {...props} />;
}

export interface ChevronIconProps extends IconMorphIconProps {
  turn?: number;
  pointing?: "down" | "right";
}

export function ChevronIcon({
  state = false, turn = 180, pointing = "down", size = 24, ...props
}: ChevronIconProps) {
  const reduced = useReducedMotion();
  const Glyph = pointing === "down" ? ChevronDown : ChevronRight;

  return <motion.span className={styles.swap} initial={false} animate={{ rotate: state ? turn : 0 }}
    transition={reduced ? { duration: 0 } : motionTokens.spring.morph}>
    <Glyph size={size} aria-hidden="true" focusable="false" {...props} />
  </motion.span>;
}

export function BellIcon(props: IconMorphIconProps) {
  return <AnimatedGlyph offGlyph={Mute} onGlyph={Notification} {...props} />;
}

export function HeartIcon({ state = false, className, ...props }: IconMorphIconProps) {
  return <AnimatedGlyph offGlyph={Heart} onGlyph={HeartFilled} state={state}
    className={[styles.heart, className].filter(Boolean).join(" ")} data-on={state ? "" : undefined} {...props} />;
}

const icons = {
  menu: MenuIcon,
  play: PlayPauseIcon,
  plus: PlusCheckIcon,
  copy: CopyCheckIcon,
  theme: SunMoonIcon,
  chevron: ChevronIcon,
  bell: BellIcon,
  heart: HeartIcon,
} satisfies Record<IconMorphName, (props: IconMorphIconProps) => ReactNode>;

export function IconMorph({ name, ...props }: IconMorphProps) {
  const Icon = icons[name];
  return <Icon {...props} />;
}

export default IconMorph;
