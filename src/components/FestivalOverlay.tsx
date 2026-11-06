import { useId } from "react";
import { getFestivalScene } from "@/data/festivalScenes";

/** The former viewport overlay is now artwork contained inside the greeting. */
const range = (count: number) => Array.from({ length: count }, (_, i) => i);
const polar = (radius: number, angle: number) => {
  const radians = angle * Math.PI / 180;
  return [Math.cos(radians) * radius, Math.sin(radians) * radius];
};

function PetalRing({ count, radius, length, colour, offset = 0 }: {
  count: number; radius: number; length: number; colour: string; offset?: number;
}) {
  return <g fill={colour}>{range(count).map(i =>
    <ellipse key={i} cx="0" cy={-radius} rx={length / 3} ry={length}
      transform={"rotate(" + (i * 360 / count + offset) + ")"} />
  )}</g>;
}

function Lamp({ x, y, size = 1, glow }: { x: number; y: number; size?: number; glow: string }) {
  return <g transform={"translate(" + x + " " + y + ") scale(" + size + ")"}>
    <ellipse cy="-20" rx="48" ry="43" fill={"url(#" + glow + ")"} />
    <path d="M-35 0Q0 45 35 0Z" fill="#b87930" stroke="#edca80" strokeWidth="1.5" />
    <ellipse rx="35" ry="8" fill="#efca7e" />
    <ellipse rx="25" ry="4" fill="#59361d" />
    <path d="M0-2Q-5-15 3-25" fill="none" stroke="#f7e6b9" strokeWidth="2" />
    <g className="festival-animated festival-flame">
      <path d="M3-62C-12-43-10-29 2-24C19-32 14-46 3-62Z" fill="#ffd984" />
      <path d="M3-47C-3-37-2-29 3-27C10-31 9-38 3-47Z" fill="#fff6d8" />
    </g>
    <path d="M-20 17Q0 30 20 17" fill="none" stroke="#f6d592" strokeWidth="1.5" />
  </g>;
}

function LightBloom({ x, y, radius, delay = 0 }: { x: number; y: number; radius: number; delay?: number }) {
  return <g transform={"translate(" + x + " " + y + ")"}>
    <g className="festival-animated festival-light-bloom" style={{ animationDelay: delay + "s" }}>
      {range(16).map(i => {
        const [x1, y1] = polar(radius * .55, i * 22.5);
        const [x2, y2] = polar(radius, i * 22.5);
        return <path key={i} d={"M" + x1 + " " + y1 + "L" + x2 + " " + y2}
          stroke="#efc97c" strokeWidth={i % 2 ? 1 : 1.8} strokeLinecap="round" />;
      })}
      <circle r={radius * .34} fill="none" stroke="#efc97c" strokeOpacity=".35" />
    </g>
  </g>;
}

function Lantern({ x, length, scale = 1 }: { x: number; length: number; scale?: number }) {
  return <g transform={"translate(" + x + " 0) scale(" + scale + ")"}>
    <g className="festival-animated festival-lantern">
      <path d={"M0 0V" + length} stroke="#cfb876" />
      <g transform={"translate(0 " + length + ")"}>
        <path d="M-8 0H8L16 14H-16ZM-16 14H16L21 59L0 74L-21 59Z"
          fill="#153f43" stroke="#e8c581" strokeWidth="1.8" />
        <path d="M-9 19H9L12 54L0 63L-12 54Z" fill="#f3d796" fillOpacity=".75" />
        <path d="M0 19V63M-21 59H21M0 74V91M-5 91H5" fill="none" stroke="#efd397" />
      </g>
    </g>
  </g>;
}

function Chakra({ radius = 72 }: { radius?: number }) {
  return <g fill="none" stroke="#193e73">
    <circle r={radius} strokeWidth="3" /><circle r={radius - 7} strokeWidth="1" /><circle r="7" fill="#193e73" />
    {range(24).map(i => {
      const [x, y] = polar(radius - 2, i * 15);
      return <path key={i} d={"M0 0L" + x + " " + y} strokeWidth="1.4" />;
    })}
  </g>;
}

function Tree({ x, y, scale = 1, colour = "#23534a" }: { x: number; y: number; scale?: number; colour?: string }) {
  return <g transform={"translate(" + x + " " + y + ") scale(" + scale + ")"}>
    <path d="M-5 0H5V60H-5Z" fill="#b48b54" />
    <path d="M0-165L-48-92H-30L-69-32H-45L-86 28H86L45-32H69L30-92H48Z"
      fill={colour} stroke="#9ab29c" strokeWidth="1" />
    <path d="M-31-86Q8-60 38-72M-47-26Q10 3 59-9M-59 19Q2 41 71 26"
      fill="none" stroke="#dfc88b" strokeWidth="2" />
  </g>;
}

function Composition({ id, prefix, year }: { id: string; prefix: string; year: number }) {
  switch (id) {
    case "diwali":
      return <>
        <path d="M132 300V160C132 12 508 12 508 160V300M153 300V163C153 38 487 38 487 163V300"
          fill="none" stroke="#b98a44" strokeOpacity=".5" />
        <LightBloom x={173} y={93} radius={39} delay={-2} />
        <LightBloom x={330} y={65} radius={51} />
        <LightBloom x={502} y={105} radius={34} delay={-4} />
        <g transform="translate(325 294)">
          <PetalRing count={24} radius={88} length={24} colour="#8e673d" />
          <PetalRing count={20} radius={58} length={20} colour="#ce9d51" offset={9} />
          <circle r="37" fill="none" stroke="#efcb81" strokeWidth="2" />
        </g>
        <path d="M81 294H566" stroke="#bc9252" strokeOpacity=".6" />
        <Lamp x={169} y={268} size={.68} glow={prefix + "-warm"} />
        <Lamp x={245} y={271} size={.82} glow={prefix + "-warm"} />
        <Lamp x={330} y={268} size={1.1} glow={prefix + "-warm"} />
        <Lamp x={420} y={271} size={.82} glow={prefix + "-warm"} />
        <Lamp x={496} y={268} size={.68} glow={prefix + "-warm"} />
      </>;
    case "onam":
      return <>
        <path d="M65 18H590M65 25H590M65 294H590M65 301H590" stroke="#ab8a45" strokeWidth="2" />
        <path d="M79 250Q30 155 73 68Q152 139 79 250M566 225Q622 125 563 53Q502 144 566 225"
          fill="#325b38" fillOpacity=".85" />
        <path d="M79 241L72 77M566 216L563 61" stroke="#f3e4b1" strokeWidth="1.5" />
        <g transform="translate(327 157)">
          <circle r="127" fill="#29573b" />
          <g className="festival-animated festival-pookalam">
            <PetalRing count={32} radius={101} length={23} colour="#e4ab39" />
            <PetalRing count={28} radius={79} length={20} colour="#f7e9b6" offset={6} />
            <PetalRing count={24} radius={59} length={18} colour="#b94b35" />
            <PetalRing count={20} radius={39} length={15} colour="#f2bb44" offset={9} />
            <PetalRing count={12} radius={20} length={11} colour="#f7edcf" />
          </g>
          <circle r="10" fill="#ad4b31" />
        </g>
        <path d="M117 262Q293 305 529 256L548 243Q499 297 179 291Q135 287 117 262Z" fill="#153c31" />
        <path d="M174 270L163 247M218 277L210 250M263 282L256 254M309 283L306 256M355 282L358 254M401 278L409 250M447 271L460 244"
          stroke="#8c6c2b" strokeWidth="2" />
      </>;
    case "holi":
      return <>
        <g className="festival-animated festival-pigment-cyan">
          <path d="M110 246C75 176 150 65 245 72C281 99 300 150 318 240C258 267 176 279 110 246Z" fill="#3aa8b2" fillOpacity=".78" />
          <path d="M132 224Q187 128 252 102M150 239Q195 159 269 134M178 249Q218 197 281 175"
            fill="none" stroke="#d1ecdf" strokeWidth="4" strokeLinecap="round" />
        </g>
        <g className="festival-animated festival-pigment-rose">
          <path d="M222 252C193 165 248 10 355 39C414 56 445 130 412 253C354 289 280 278 222 252Z" fill="#d4598b" fillOpacity=".85" />
          <path d="M252 220Q265 128 322 68M283 244Q297 146 351 93M326 249Q336 177 376 130"
            fill="none" stroke="#f5d5de" strokeWidth="3" strokeLinecap="round" />
        </g>
        <g className="festival-animated festival-pigment-gold">
          <path d="M366 256C345 169 407 78 483 94C554 117 565 200 515 254C469 275 418 279 366 256Z" fill="#dfaa38" fillOpacity=".88" />
          <path d="M394 241Q419 176 474 121M421 255Q449 208 510 163" fill="none" stroke="#f7e3b8" strokeWidth="4" />
        </g>
        {range(18).map(i => <circle key={i} cx={90 + (i * 47) % 470} cy={40 + (i * 71) % 235}
          r={2 + i % 4} fill={["#9e426d", "#238b9b", "#bb841e"][i % 3]} fillOpacity=".55" />)}
        <path d="M118 284Q330 302 545 273" fill="none" stroke="#9d5c76" strokeWidth="3" strokeLinecap="round" />
      </>;
    case "eid":
      return <>
        <path d="M92 305V163Q92 74 163 31Q234 74 234 163V305M400 305V163Q400 74 471 31Q542 74 542 163V305"
          fill="none" stroke="#ad985e" strokeOpacity=".45" strokeWidth="1.5" />
        <path d="M248 310V128Q248 68 320 14Q392 68 392 128V310" fill="#173c3f" stroke="#d7bb7d" strokeOpacity=".35" />
        <g className="festival-animated festival-crescent">
          <circle cx="324" cy="106" r="42" fill="#f1d295" mask={"url(#" + prefix + "-crescent)"} />
        </g>
        <Lantern x={151} length={72} scale={.9} />
        <Lantern x={470} length={45} scale={1.12} />
        <Lantern x={551} length={104} scale={.7} />
        <path d="M265 250L320 194L375 250L320 306ZM281 210H359V288H281Z" fill="none" stroke="#c7ac71" strokeOpacity=".5" />
        <path d="M82 306H562" stroke="#d5bd82" strokeOpacity=".5" />
      </>;
    case "vishu":
      return <>
        <circle cx="347" cy="133" r="109" fill="#e3b84a" fillOpacity=".17" />
        {[{ x: 163, length: 148 }, { x: 260, length: 172 }, { x: 411, length: 154 }, { x: 508, length: 134 }].map((branch, index) =>
          <g key={branch.x} transform={"translate(" + branch.x + " 12)"}>
            <g className="festival-animated festival-konna" style={{ animationDelay: -index * 1.3 + "s" }}>
              <path d={"M0 0Q-20 60 0 " + branch.length} fill="none" stroke="#82712c" strokeWidth="1.5" />
              {range(9).map(i => <g key={i} transform={"translate(" + ((i % 2 ? 1 : -1) * (12 + i % 3 * 4)) + " " + (20 + i * 14) + ")"}>
                <ellipse rx="9" ry="5" transform={"rotate(" + (i % 2 ? 25 : -25) + ")"} fill={i % 3 ? "#e9b52d" : "#f4ce54"} />
                <circle r="2" fill="#a67619" />
              </g>)}
              <path d="M-1 39Q-39 26-30 4Q-6 7-1 39M-3 70Q27 42 30 22Q3 32-3 70"
                fill="#648140" />
            </g>
          </g>
        )}
        <g transform="translate(333 263)">
          <path d="M-91-5Q0 94 91-5Z" fill="#a9802c" stroke="#785b23" strokeWidth="1.5" />
          <ellipse cy="-5" rx="91" ry="18" fill="#dcb656" />
          <ellipse cy="-7" rx="72" ry="11" fill="#685a2e" />
          <path d="M-63-19Q-24-62 8-26Q32-62 62-17" fill="#577439" />
          <ellipse cx="-24" cy="-21" rx="19" ry="12" fill="#deba40" />
          <ellipse cx="23" cy="-22" rx="18" ry="13" fill="#e3c052" />
          <path d="M-51 36Q0 61 51 36M-24 53L-31 63H31L24 53" fill="none" stroke="#856325" strokeWidth="2" />
        </g>
      </>;
    case "christmas":
      return <>
        <path d="M65 288Q306 252 588 286" fill="none" stroke="#aec4ae" strokeOpacity=".6" />
        <Tree x={175} y={250} scale={.7} colour="#264b42" />
        <Tree x={479} y={250} scale={.83} colour="#1d493e" />
        <Tree x={329} y={255} scale={1.1} colour="#32634f" />
        <path d="M329 59L333 71L346 71L336 79L340 92L329 84L318 92L322 79L312 71L325 71Z" fill="#efd49a" />
        {[{ x: 307, y: 145 }, { x: 344, y: 172 }, { x: 286, y: 212 }, { x: 370, y: 227 }].map(p =>
          <circle key={p.x} cx={p.x} cy={p.y} r="5" fill="#c77566" stroke="#f0cbb9" />)}
        <path d="M220 271V240H252V271ZM421 275V249H452V275Z" fill="#8b4140" stroke="#deb785" />
        <path d="M236 240V271M436 249V275" stroke="#efdbad" strokeWidth="3" />
        <g className="festival-animated festival-snow">
          {range(22).map(i => <circle key={i} cx={75 + i * 47 % 500} cy={20 + i * 61 % 254}
            r={1.5 + i % 3} fill="#e5eee4" fillOpacity={.4 + i % 3 * .15} />)}
        </g>
      </>;
    case "newyear":
      return <>
        <path d="M92 298C131 78 491-15 558 181M108 299C145 97 479 3 543 183" fill="none" stroke="#ad894b" strokeOpacity=".5" />
        <g transform="translate(333 148)">
          <circle r="106" fill="#192b47" stroke="#dfbe7a" strokeWidth="1.5" />
          <circle r="92" fill="none" stroke="#a78e5c" />
          {range(12).map(i => {
            const [x1, y1] = polar(79, i * 30);
            const [x2, y2] = polar(85, i * 30);
            return <path key={i} d={"M" + x1 + " " + y1 + "L" + x2 + " " + y2} stroke="#e3c584" strokeWidth="2" />;
          })}
          <g className="festival-animated festival-clock-hand">
            <path d="M0 0L-14-52M0 0V-68" stroke="#f6ddb0" strokeWidth="3" strokeLinecap="round" />
          </g>
          <circle r="5" fill="#e6c483" />
        </g>
        <text x="333" y="295" textAnchor="middle" fill="#e5c68b" fontSize="49" fontWeight="650" letterSpacing="13" fontFamily="inherit">{year}</text>
        <g className="festival-animated festival-ribbon-orbit" fill="none" stroke="#c7a96b" strokeWidth="2">
          <path d="M123 77Q93 88 128 108M504 255Q542 263 529 230M491 50Q524 38 530 66" />
          <path d="M165 202L147 214M513 134L536 137M224 40L212 23" />
        </g>
      </>;
    case "independence":
      return <>
        <g className="festival-animated festival-wind-trails" fill="none" strokeWidth="15" strokeLinecap="round">
          <path d="M64 251C157 105 278 295 404 142S548 67 592 106" stroke="#ce7c36" strokeOpacity=".7" />
          <path d="M75 270C167 124 288 314 415 161S558 86 603 125" stroke="#fff" />
          <path d="M85 290C177 144 298 334 425 181S568 106 613 145" stroke="#4c8058" strokeOpacity=".8" />
        </g>
        {[{ x: 191, y: 95, colour: "#cf7934", size: 1 }, { x: 381, y: 62, colour: "#fcfcf6", size: .8 }, { x: 487, y: 144, colour: "#4d7b51", size: 1.05 }].map((kite, i) =>
          <g key={kite.x} transform={"translate(" + kite.x + " " + kite.y + ") scale(" + kite.size + ")"}>
            <g className="festival-animated festival-kite" style={{ animationDelay: -i * 2 + "s" }}>
              <path d="M0-35L27 0L0 38L-27 0Z" fill={kite.colour} stroke="#597b84" />
              <path d="M0-35V38M-27 0H27M0 38Q-26 76-4 109Q9 128-10 142" fill="none" stroke="#647c7f" />
            </g>
          </g>
        )}
        <path d="M274 142Q285 129 296 141Q304 130 315 135M526 55Q535 46 545 53Q552 43 561 49"
          fill="none" stroke="#3c6473" strokeWidth="2" strokeLinecap="round" />
      </>;
    case "republic":
      return <>
        <path d="M140 274V152C140 17 516 17 516 152V274Z" fill="#e3e7dc" stroke="#8a9b93" />
        <path d="M165 274V153C165 50 491 50 491 153V274M189 274V154C189 80 467 80 467 154V274"
          fill="none" stroke="#80948c" strokeWidth="1.2" />
        <path d="M212 83H245V260H212Z" fill="#cc874b" /><path d="M411 83H444V260H411Z" fill="#4e7a58" />
        <path d="M262 83H394V260H262Z" fill="#f6f2e6" />
        <g transform="translate(328 166)">
          <g className="festival-animated festival-chakra"><Chakra radius={65} /></g>
        </g>
        <path d="M123 274H533V285H123ZM104 285H552V298H104ZM83 298H574V310H83Z" fill="#55747a" />
        <path d="M150 274H506" stroke="#d4ad63" strokeWidth="3" />
      </>;
    case "earthday":
      return <>
        <g transform="translate(331 151)">
          <circle r="100" fill={"url(#" + prefix + "-earth)"} stroke="#4c8a70" strokeWidth="1.5" />
          <path d="M-87-29L-61-61L-33-69L-20-38L-40-13L-23 7L-33 31L-57 18L-67-9ZM20-78L53-65L69-39L43-19L23-32L4-14L-6-42ZM17 16L44 4L65 30L46 52L24 83L5 66L-4 43Z"
            fill="#88b389" />
          <path d="M-97 0H97M0-98C-60-40-60 40 0 98M0-98C60-40 60 40 0 98M-84-50Q0-22 84-50M-84 50Q0 22 84 50"
            fill="none" stroke="#d6e5d0" strokeOpacity=".35" />
          <g className="festival-animated festival-recovery-orbit" fill="none" stroke="#3e7056" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M-120-14Q-104-104-35-122L-42-132M-35-122L-48-115M74-101Q147-48 133 21L146 17M133 21L125 10M69 110Q-14 148-80 98L-82 111M-80 98L-66 99" />
          </g>
        </g>
        <g transform="translate(331 286)">
          <g className="festival-animated festival-sapling">
            <path d="M0 23V-40" stroke="#315f3c" strokeWidth="3" />
            <path d="M0-15Q-50-14-40-49Q-3-52 0-15M0-30Q35-65 49-38Q36-10 0-12" fill="#487a4b" />
          </g>
          <path d="M-51 23Q0 7 51 23" fill="none" stroke="#52775b" strokeWidth="2" />
        </g>
      </>;
    case "valentines":
      return <>
        <path d="M127 298Q167 219 128 148M128 203Q83 205 94 173Q118 173 128 203M140 252Q187 252 175 219Q147 223 140 252M513 299Q470 219 509 144M508 202Q553 199 542 168Q516 170 508 202M495 251Q449 250 462 218Q489 220 495 251"
          fill="none" stroke="#9e6e7a" strokeWidth="1.8" />
        <g className="festival-animated festival-heart-weave">
          <path d="M318 257C294 231 180 170 180 107C180 52 252 26 293 79L318 109L343 79C386 24 458 52 458 107C458 170 344 231 318 257Z"
            fill="none" stroke="#be7c8f" strokeWidth="17" />
          <path d="M343 256C321 231 218 170 218 114C218 67 277 45 314 91L343 125L369 91C406 45 468 68 468 114C468 170 366 231 343 256Z"
            fill="none" stroke="#813d5a" strokeWidth="6" />
          <path d="M240 77Q274 55 299 91M377 216L360 232" fill="none" stroke="#f8e3df" strokeWidth="5" strokeLinecap="round" />
        </g>
        <path d="M207 284H449" stroke="#b68a91" strokeOpacity=".6" />
      </>;
    default:
      return null;
  }
}

export default function FestivalArtwork({ festivalId, year }: { festivalId: string; year: number }) {
  const prefix = "festival-" + useId().replace(/:/g, "");
  const scene = getFestivalScene(festivalId);
  if (!scene) return null;
  return <svg className="festival-artwork" viewBox="0 0 640 320" aria-hidden="true" focusable="false"
    data-festival-art={scene.kind} preserveAspectRatio="xMidYMid meet">
    <defs>
      <radialGradient id={prefix + "-warm"}>
        <stop stopColor="#f5b33b" stopOpacity=".18" /><stop offset="1" stopColor="#f5b33b" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={prefix + "-earth"} x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#337469" /><stop offset="1" stopColor="#679d83" />
      </linearGradient>
      <mask id={prefix + "-crescent"}>
        <rect width="640" height="320" fill="white" />
        <circle cx="340" cy="93" r="40" fill="black" />
      </mask>
    </defs>
    <g data-festival-composition={festivalId}><Composition id={festivalId} prefix={prefix} year={year} /></g>
  </svg>;
}
