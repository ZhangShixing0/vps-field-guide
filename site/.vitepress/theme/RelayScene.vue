<script setup>
import { withBase } from 'vitepress'

// Illustrative routes only. The landing page never contacts a probe target.
// The dotted horizon uses public-domain land polygons from Natural Earth
// https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/
const orbit = 'M284 232C161 339 423 299 628 201S718 70 576 95'
const routes = [
  'M46 443 Q145 131 431 357',
  'M215 389 Q472 -95 791 350',
  'M470 357 Q742 42 877 415',
  'M38 495 Q288 331 627 441',
  'M548 478 Q653 335 815 405',
]
const sites = [[46,443],[215,389],[431,357],[791,350],[877,415],[627,441],[548,478],[815,405]]
</script>

<template>
  <div class="relay-art" aria-hidden="true">
    <img class="planet" :src="withBase('/horizon.webp')" alt="" width="1800" height="1000" fetchpriority="high">
    <svg viewBox="0 0 900 500" fill="none" focusable="false">
      <defs>
        <linearGradient id="deck" x1="0" y1="0" x2="1" y2="1">
          <stop stop-color="#0b223d"/><stop offset=".48" stop-color="#143660"/><stop offset="1" stop-color="#277197"/>
        </linearGradient>
        <linearGradient id="rack" x1="-134" x2="134" gradientUnits="userSpaceOnUse">
          <stop stop-color="#29618a"/><stop offset=".023" stop-color="#18446e"/>
          <stop offset=".16" stop-color="#102e52"/><stop offset=".445" stop-color="#153157"/>
          <stop offset=".49" stop-color="#23517d"/><stop offset=".506" stop-color="#0c2444"/>
          <stop offset=".54" stop-color="#0a1c38"/><stop offset=".93" stop-color="#071633"/>
          <stop offset=".986" stop-color="#112d57"/><stop offset="1" stop-color="#205184"/>
        </linearGradient>
        <linearGradient id="shine" x1="-132" x2="132" gradientUnits="userSpaceOnUse">
          <stop stop-color="#caffff"/><stop offset=".24" stop-color="#36ccff"/>
          <stop offset=".51" stop-color="#7defff"/><stop offset="1" stop-color="#479aff"/>
        </linearGradient>
        <linearGradient id="signal" x1="0" y1="0" x2=".98" y2=".35">
          <stop stop-color="#3d85ff"/><stop offset=".36" stop-color="#2cdeff"/>
          <stop offset="1" stop-color="#55ffdd"/>
        </linearGradient>
        <radialGradient id="beam">
          <stop stop-color="#49f8ff" stop-opacity=".95"/><stop offset="1" stop-color="#009bff" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="route-point">
          <stop stop-color="#fff"/><stop offset=".12" stop-color="#acffff"/>
          <stop offset=".28" stop-color="#4afbe5" stop-opacity=".78"/><stop offset="1" stop-color="#06d7ff" stop-opacity="0"/>
        </radialGradient>
        <filter id="bloom" color-interpolation-filters="sRGB" x="-60%" y="-70%" width="220%" height="240%">
          <feGaussianBlur stdDeviation="4"/>
        </filter>
        <path id="lid" d="M-126 -6 -14 -61 Q0 -68 14 -61 L126 -6 Q140 1 126 8 L14 63 Q0 70 -14 63 L-126 8 Q-140 1 -126 -6Z"/>
        <path id="seam" d="M-130 35 -14 92 Q0 99 14 92 L130 35"/>
        <g id="unit" stroke-linejoin="round">
          <path d="M-133 1v29q0 5 7 8L-14 93Q0 100 14 93L126 38Q133 35 133 30V1Z" fill="url(#rack)" stroke="#4498d2"/>
          <use href="#lid" fill="url(#deck)" stroke="url(#shine)" stroke-width="1.8"/>
          <use href="#lid" stroke="#88f5ff" opacity=".48" transform="translate(0 1) scale(.925)"/>
          <path d="M-130 8 -14 65Q0 72 14 65L130 8" stroke="#409ee9" opacity=".8"/>
          <path d="M-130 30 -14 87Q0 94 14 87L130 30" stroke="#061328" stroke-width="2"/>
          <g transform="matrix(1 .49 0 1 -119 17)">
            <rect width="71" height="15" rx="2" fill="#030f25" stroke="#37618e"/>
            <path v-for="n in 14" :key="n" :d="'M'+(n*4.7)+' 3v9'" stroke="#214164" stroke-width="2.1" />
            <rect x="80" width="26" height="15" rx="2" fill="#031327" stroke="#396893"/>
            <g v-for="n in 3" :key="'led'+n">
              <rect :x="79+6*n" y="4" width="3" height="7" rx=".9" fill="#00ffe5" filter="url(#bloom)"/>
              <rect :x="79+6*n" y="4" width="3" height="7" rx=".9" fill="#84ffde"/>
            </g>
          </g>
          <g transform="matrix(1 -.49 0 1 17 68)">
            <rect width="101" height="13" rx="2" fill="#031021" stroke="#29507a"/>
            <path d="M6 6.5H29" stroke="#4cfff2" stroke-width="4" filter="url(#bloom)"/>
            <path d="M6 6.5H29" stroke="#78fff0" stroke-width="2.6" stroke-linecap="round"/>
            <path v-for="n in 9" :key="n" :d="'M'+(48+n*5)+' 4v5'" stroke="#1d3c66" stroke-width="2.4"/>
          </g>
        </g>
        <g id="point">
          <ellipse rx="31" ry="15" fill="url(#route-point)"/>
          <ellipse rx="13" ry="6" stroke="#6afbe7" opacity=".83" />
          <ellipse rx="5" ry="2.7" fill="#f0ffff" />
        </g>
      </defs>
      <g fill="#b2faff">
        <path v-for="(pos,i) in ['200 110','555 46','720 278','318 207','810 111']" :key="pos"
          d="M0 -5 1 -1 5 0 1 1 0 5 -1 1 -5 0 -1 -1Z"
          :transform="'translate('+pos+') scale('+(i%2 ? .65 : 1)+')'" opacity=".78" />
      </g>
      <g v-for="(d,i) in routes" :key="i">
        <path :d="d" stroke="url(#signal)" stroke-width="1.35" opacity=".79"/>
        <path :d="d" pathLength="100" class="signal-run" stroke="#affffc" stroke-width="2.4"
          stroke-dasharray="4 96" stroke-linecap="round" :style="{animationDelay: -i * 1.17 + 's'}"/>
      </g>
      <use v-for="p in sites" :key="p[0]" href="#point" :x="p[0]" :y="p[1]"/>
      <g transform="translate(463 357)">
        <ellipse rx="170" ry="57" fill="url(#beam)"/>
        <ellipse v-for="r in [58,93,122]" :key="r" :rx="r" :ry="r*.275" stroke="#62ffff" opacity=".55"/>
        <path d="M-54 0 -124 -103H124L54 0Z" fill="url(#beam)" opacity=".55"/>
      </g>
      <path d="M576 95Q495 109 406 148M284 232Q304 211 345 185" stroke="#67c6ff" stroke-dasharray="4 8" opacity=".6"/>
      <g class="rack-stack">
        <g v-for="y in [248,194,140]" :key="y" :transform="'translate(463 '+y+')'">
          <use href="#unit"/>
          <use href="#seam" stroke="#00feff" stroke-width="5" opacity=".85" filter="url(#bloom)"/>
          <use href="#seam" stroke="#5af5ff" stroke-width="1.85"/>
        </g>
        <g transform="matrix(1.88 .18 -.4 1.12 416 99)">
          <path fill="#74fdd9" d="M8 17h12q3 0 4.4 2.6L38 44l-3.2 5.8a4.7 4.7 0 0 1-8.2 0z"/>
          <path fill="url(#signal)" d="M22.2 42 39 16q2-3 5.6-3H57L34.8 49.8a4.7 4.7 0 0 1-8.2 0z"/>
        </g>
      </g>
      <g class="orbit">
        <path :d="orbit" stroke="url(#signal)" stroke-width="1.25"/>
        <g class="flight-light">
          <circle r="19" fill="url(#route-point)"/>
          <circle r="4.5" fill="#e8ffff"/>
          <animateMotion :path="orbit" dur="6.5s" repeatCount="indefinite"/>
        </g>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.relay-art{position:absolute;bottom:0;right:-13%;height:100%;aspect-ratio:9/5;pointer-events:none;isolation:isolate;mask-image:linear-gradient(90deg,transparent,#000 16%,#000 86%,transparent)}
.relay-art :is(svg,img){position:absolute;inset:0;width:100%;height:100%}
.planet{mask-image:linear-gradient(#000 46%,#000b 70%,#0003 100%)}
@media (prefers-reduced-motion:no-preference){
  .signal-run{animation:send 5.4s linear infinite}
  .flight-light{animation:flash 6.5s ease-in-out infinite}
  @keyframes flash{0%,100%{opacity:0} 12%,84%{opacity:1}}
  .rack-stack{animation:levitate 6s ease-in-out infinite}
  @keyframes send{to{stroke-dashoffset:-100}}
  @keyframes levitate{50%{transform:translateY(-6px)}}
}
@media (prefers-reduced-motion:reduce){
  .flight-light{display:none}
  .signal-run{stroke-dashoffset:-46}
}
</style>
