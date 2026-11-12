import logo from '@/assets/kn-metal-wordmark.webp';
import { cn } from '@/lib/utils';
import './brand.css';

/** Cropped transparent original artwork, never recolored or distorted. */
export default function BrandMark({ className = '', compact = false }: { className?: string; compact?: boolean }) {
  return <span className={cn('kn-brand-stage', compact && 'kn-brand-compact', className)}><img src={logo} alt="KN TRADERS" width={900} height={650} decoding="async" /></span>;
}
