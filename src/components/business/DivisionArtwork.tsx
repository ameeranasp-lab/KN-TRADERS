import { useId } from 'react';
import './division-artwork.css';

export type ArtworkDivision = 'scrap' | 'logistics' | 'property';

type DivisionArtworkProps = {
  division: ArtworkDivision;
  variant?: 'hero' | 'card';
  motion?: boolean;
  className?: string;
};

/** Original decorative material and architectural studies, not inventory or route data. */
export default function DivisionArtwork({ division, variant = 'hero', motion = false, className = '' }: DivisionArtworkProps) {
  const id = useId().replace(/:/g, '');
  const metal = `${id}-metal`;
  const edge = `${id}-edge`;
  const blue = `${id}-blue`;

  return <div className={`division-artwork division-artwork--${division} division-artwork--${variant} ${className}`} data-motion={motion ? 'on' : 'off'} aria-hidden="true">
    <svg viewBox="0 0 720 560" fill="none" focusable="false" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id={metal} x1="200" y1="140" x2="550" y2="380" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--art-paper)" />
          <stop offset=".48" stopColor="var(--art-steel-light)" />
          <stop offset="1" stopColor="var(--art-steel)" />
        </linearGradient>
        <linearGradient id={edge} x1="180" y1="240" x2="530" y2="420" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--art-steel)" />
          <stop offset="1" stopColor="var(--art-ink)" />
        </linearGradient>
        <linearGradient id={blue} x1="300" y1="180" x2="560" y2="380" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--art-blue-light)" />
          <stop offset="1" stopColor="var(--art-blue)" />
        </linearGradient>
      </defs>

      {division === 'scrap' && <>
        <g className="art-construction">
          <path d="M82 370 365 533 650 369M82 330 365 493 650 329M111 392 394 229M166 424 449 261M220 455 503 292M275 487 558 324" />
          <path d="M106 146 106 321M106 146 294 38M568 121 653 170 653 307" />
          <path d="m99 153 14-8m-14 169 14-8m547-141-14-8m14 145-14-8" />
        </g>
        <g className="art-assembly art-assembly--back">
          <path d="m157 225 137-79 67 39-137 79Z" fill={`url(#${metal})`} className="art-object-edge" />
          <path d="m157 225 67 39v104l-67-39Z" fill="var(--art-steel)" className="art-object-edge" />
          <path d="m224 264 137-79v104l-137 79Z" fill={`url(#${edge})`} className="art-object-edge" />
          <path d="m170 231 54 31 124-71" className="art-highlight" />
        </g>
        <g className="art-assembly art-assembly--main">
          <path d="M243 293c0 48 59 86 132 86s132-38 132-86v44c0 48-59 86-132 86s-132-38-132-86Z" fill={`url(#${edge})`} className="art-object-edge" />
          <path d="M287 293c0 29 39 52 88 52s88-23 88-52v40c0 29-39 52-88 52s-88-23-88-52Z" fill="var(--art-ink)" className="art-object-edge" />
          <path fillRule="evenodd" clipRule="evenodd" d="M507 293c0 48-59 86-132 86s-132-38-132-86 59-86 132-86 132 38 132 86Zm-44 0c0-29-39-52-88-52s-88 23-88 52 39 52 88 52 88-23 88-52Z" fill={`url(#${metal})`} className="art-object-edge" />
          <ellipse cx="375" cy="293" rx="124" ry="80" className="art-highlight" />
          <path d="M282 354v39M318 369v40M432 369v40M468 354v39" className="art-fine-line" />
        </g>
        <g className="art-assembly art-assembly--front">
          <path d="m440 200 79-46 52 30-79 46Z" fill={`url(#${blue})`} className="art-object-edge" />
          <path d="m440 200 52 30v120l-52-30Z" fill="var(--art-blue)" className="art-object-edge" />
          <path d="m492 230 79-46v120l-79 46Z" fill="var(--art-ink)" className="art-object-edge" />
          <path d="m450 206 42 24 68-39" className="art-highlight" />
          <path d="m464 218 79-46" className="art-fine-line" />
        </g>
        <path d="m390 448 53 31 175-101M439 472l8 14m166-115 8 14" className="art-dimension" />
      </>}

      {division === 'logistics' && <>
        <g className="art-construction">
          <path d="m79 302 277-160 286 165-277 160Zm46 27 277-160m-231 187 277-160M217 382l277-160M263 409l277-160m-231 187 277-160M125 275l286 165M171 248l286 165M217 221l286 165M263 195l286 165M309 168l286 165" />
        </g>
        <g className="art-route-background">
          <path d="m126 329 138-80 93 54 139-80M171 356l93-54 93 54 185-107M217 382l93-54 139 80M217 222l93 54 93-54 139 80" />
          <path d="m126 329 138-80 93 54 139-80M217 382l93-54 139 80" className="art-route-offset" />
        </g>
        <g className="art-assembly art-assembly--back">
          <path d="m323 154 45-26 45 26-45 26Z" fill={`url(#${metal})`} className="art-object-edge" />
          <path d="m323 154 45 26v22l-45-26Z" fill="var(--art-steel)" className="art-object-edge" />
          <path d="m368 180 45-26v22l-45 26Z" fill="var(--art-ink)" className="art-object-edge" />
          <path d="M368 153v-31" className="art-route-stem" /><circle cx="368" cy="117" r="5" fill="var(--art-blue)" />
        </g>
        <path d="m171 354 139-80 58 34 139-80 47 27" className="art-route-main" />
        <path d="m171 354 139-80 58 34 139-80 47 27" className="art-route-reveal" pathLength="1" />
        <g className="art-assembly art-assembly--main">
          <path d="m126 352 45-26 45 26-45 26Z" fill={`url(#${metal})`} className="art-object-edge" />
          <path d="m126 352 45 26v22l-45-26Z" fill="var(--art-steel)" className="art-object-edge" />
          <path d="m171 378 45-26v22l-45 26Z" fill="var(--art-ink)" className="art-object-edge" />
          <path d="M171 351v-31" className="art-route-stem" /><circle cx="171" cy="315" r="5" fill="var(--art-blue)" />
          <path d="m323 309 45-26 45 26-45 26Z" fill={`url(#${blue})`} className="art-object-edge" />
          <path d="m323 309 45 26v22l-45-26Z" fill="var(--art-blue)" className="art-object-edge" />
          <path d="m368 335 45-26v22l-45 26Z" fill="var(--art-ink)" className="art-object-edge" />
          <path d="M368 307v-31" className="art-route-stem" /><circle cx="368" cy="271" r="5" fill="var(--art-blue)" />
        </g>
        <g className="art-assembly art-assembly--front">
          <path d="m510 254 45-26 45 26-45 26Z" fill={`url(#${metal})`} className="art-object-edge" />
          <path d="m510 254 45 26v22l-45-26Z" fill="var(--art-steel)" className="art-object-edge" />
          <path d="m555 280 45-26v22l-45 26Z" fill="var(--art-ink)" className="art-object-edge" />
          <path d="M555 253v-31" className="art-route-stem" /><circle cx="555" cy="217" r="5" fill="var(--art-blue)" />
        </g>
        <g className="art-dimension"><path d="M78 443h115M529 113h114M78 443v-45M643 113v45" /><circle cx="78" cy="443" r="3" /><circle cx="643" cy="113" r="3" /></g>
      </>}

      {division === 'property' && <>
        <g className="art-construction">
          <path d="m70 360 288 166 290-167-288-166ZM116 333l288 167M163 306l288 167M210 279l288 167M257 252l288 167M304 225l288 167M116 387l288-167M163 414l288-167M210 441l288-167M257 468l288-167M304 495l288-167" />
          <path d="M160 198V82M558 197V82M160 82h398M153 89l14-14m384 14 14-14" />
        </g>
        <g className="art-assembly art-assembly--back">
          <path d="m160 340 198-114 200 115-200 115Z" fill="var(--art-paper)" className="art-object-edge" />
          <path d="m160 340 198 116 200-115v13L358 469 160 354Z" fill="var(--art-steel)" className="art-object-edge" />
          <path d="m178 340 180-103 181 104-181 104Z" className="art-floor-plan" />
        </g>
        <g className="art-assembly art-assembly--main">
          <path d="m182 219 176-101 178 102-178 103Z" fill={`url(#${metal})`} className="art-object-edge" />
          <path d="m182 219 176 104v111L182 331Z" fill={`url(#${metal})`} className="art-object-edge" />
          <path d="m358 323 178-103v112L358 434Z" fill={`url(#${edge})`} className="art-object-edge" />
          <path d="m284 219 74-43 76 44-76 44Z" fill="var(--art-ink)" className="art-object-edge" />
          <path d="m284 219 74 44v48l-74-44Z" fill="var(--art-steel)" className="art-object-edge" />
          <path d="m358 263 76-43v48l-76 43Z" fill="var(--art-blue)" className="art-object-edge" />
          <path d="m284 267 74-43 76 44-76 43Z" fill="var(--art-blue-light)" className="art-object-edge" />
          <path d="m202 220 156-90 158 91M192 228l166 98 168-97" className="art-highlight" />
          <path d="m244 255 1 112m62-76v112M421 287v112M481 252v112" className="art-fine-line" />
          <path d="m194 291 150 87m28 0 150-87" className="art-fine-line" />
        </g>
        <g className="art-assembly art-assembly--front">
          <path d="m425 386 58-33 37 21-58 34Z" fill={`url(#${blue})`} className="art-object-edge" />
          <path d="m425 386 37 22v36l-37-21Z" fill="var(--art-blue)" className="art-object-edge" />
          <path d="m462 408 58-34v36l-58 34Z" fill="var(--art-ink)" className="art-object-edge" />
        </g>
        <path d="m122 378 236 136 239-138M119 369l7 17m228 119 8 17m231-154 8 17" className="art-dimension" />
      </>}
    </svg>
  </div>;
}
