/* הציור: תחנה מרכזית למטה, שערי גן עדן למעלה, ומלאך בגופייה באמצע */
{
  const K = 'stroke="#17120f" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  const el = (bottom, side, width, svg, cls = '') => `<div class="${cls}" style="bottom:${bottom}%;${side};width:${width}">${svg}</div>`;
  const cloud = (c = '#fff', t = '') => `<svg viewBox="0 0 220 100"><path d="M30 84Q4 80 12 58 18 42 40 46 44 16 78 20 98 0 124 20 156 8 166 40 206 36 208 64 206 84 184 84Z" fill="${c}" ${K}/><text x="110" y="66" text-anchor="middle" font-family="Frank" font-weight="900" font-size="24">${t}</text></svg>`;
  const building = (w, h, fill, extra = '') => {
    let win = '';
    for (let y = 60; y < h - 60; y += 52) for (let x = 18; x < w - 30; x += 44) win += `<rect x="${x}" y="${y}" width="26" height="30" fill="${(x * y) % 7 < 3 ? '#ffe08a' : '#5b3a4a'}" ${K}/>`;
    return `<svg viewBox="0 0 ${w} ${h}" style="display:block"><g fill="#fff" ${K}><rect x="20" y="8" width="42" height="18" rx="9"/><path d="M66 38 88 14 96 38Z" fill="#3d7ea6"/></g><rect x="2" y="38" width="${w - 4}" height="${h - 38}" fill="${fill}" ${K}/>${win}${extra}</svg>`;
  };
  const bus = `<svg viewBox="0 0 260 110"><rect x="4" y="14" width="250" height="74" rx="12" fill="#2f9e5b" ${K}/><g fill="#d7f1f5" ${K}><rect x="18" y="26" width="40" height="28"/><rect x="66" y="26" width="40" height="28"/><rect x="114" y="26" width="40" height="28"/><rect x="162" y="26" width="40" height="28"/><rect x="212" y="26" width="36" height="46"/></g><text x="130" y="78" text-anchor="middle" font-family="Frank" font-weight="900" font-size="20" fill="#fff">קו 7 לגן עדן</text><circle cx="60" cy="90" r="15" fill="#17120f"/><circle cx="200" cy="90" r="15" fill="#17120f"/></svg>`;
  const laundry = `<svg viewBox="0 0 320 110"><path d="M0 12Q160 36 320 12" fill="none" ${K}/><path d="M40 20h56l-6 34-18-10-20 10Z" fill="#fff" ${K}/><path d="M130 26h20q4 14 14 0h20l-4 60h-46Z" fill="#fff" ${K}/><path d="M222 22h54l4 44-20 2-10-22-12 22-20-2Z" fill="#e5484d" ${K}/></svg>`;
  const pigeon = `<svg viewBox="0 0 120 80"><path d="M8 40 40 34Q50 18 74 24L92 14q14 2 12 16l12 6-14 4Q92 66 60 62 36 60 8 40Z" fill="#8b8fa3" ${K}/><path d="M46 38 70 2 78 40Z" fill="#b9bccb" ${K}/><circle cx="94" cy="26" r="3"/><path d="M58 70v5M56 80h6" ${K}/></svg>`;
  const plane = `<svg viewBox="0 0 330 130"><path d="M16 26 54 24 84 54H262q44 6 54 24-10 16-54 16H60Z" fill="#fff" ${K}/><path d="M130 82 90 122h34l66-40ZM150 54l-30-34h24l46 34Z" fill="#2b6fd1" ${K}/><path d="M276 62h22l10 10h-32Z" fill="#17120f"/><text x="196" y="78" text-anchor="middle" font-family="Frank" font-weight="900" font-size="21">בלי ארוחה</text></svg>`;
  const flop = `<svg viewBox="0 0 90 130"><path d="M45 6q32 0 30 44-4 20 0 42-4 30-30 30T15 92q4-22 0-42Q13 6 45 6Z" fill="#19a7ce" ${K}/><path d="M45 28 24 66M45 28l21 38" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/></svg>`;
  const sat = `<svg viewBox="0 0 200 90"><g ${K}><rect x="4" y="26" width="62" height="36" fill="#3167b1"/><rect x="134" y="26" width="62" height="36" fill="#3167b1"/><path d="M66 44h68M100 24V6" fill="none"/><rect x="78" y="24" width="44" height="42" fill="#ffc62e"/></g><text x="100" y="52" text-anchor="middle" font-family="Frank" font-weight="900" font-size="19">יס</text></svg>`;
  const gate = `<svg viewBox="0 0 400 330"><g ${K}><path d="M20 320V120Q20 100 40 100H70V320ZM330 320V100h30q20 0 20 20V320Z" fill="#fff"/><path d="M78 320V170Q200 60 322 170V320" fill="#fff3c4"/><path d="M200 116V320M108 150V320M139 130V320M170 119V320M230 119V320M261 130V320M292 150V320M78 220H322" fill="none" stroke="#c98a00" stroke-width="7"/><circle cx="45" cy="86" r="15" fill="#ffc62e"/><circle cx="355" cy="86" r="15" fill="#ffc62e"/><rect x="92" y="12" width="216" height="70" fill="#d3241c"/></g><text x="200" y="45" text-anchor="middle" font-family="Frank" font-weight="900" font-size="33" fill="#fff">גן עדן</text><text x="200" y="70" text-anchor="middle" font-family="Frank" font-weight="700" font-size="18" fill="#fff">קללות? תיכנס מאחור</text></svg>`;
  const levels = Array.from({ length: 7 }, (_, i) => `<div class="lvl" style="bottom:${12.5 * (i + 1)}%">רקיע ${'אבגדהוז'[i]}׳</div>`).join('');

  document.getElementById('world').innerHTML = levels +
    `<div style="bottom:0;inset-inline:0;height:9vh;background:#4a4048;border-top:4px solid #17120f"></div>` +
    el(1.1, 'left:-14px', 'max(150px,17vw)', building(200, 420, '#f3d9b1')) +
    el(1.1, 'right:-20px', 'max(140px,15vw)', building(190, 350, '#e8b7a0')) +
    el(1.1, 'left:24%', 'max(110px,12vw)', building(160, 230, '#d8c3a5')) +
    el(1.1, 'right:22%', 'max(120px,14vw)', building(190, 270, '#efcf9b', `<rect x="8" y="196" width="174" height="34" fill="#17120f"/><text x="95" y="221" text-anchor="middle" font-family="Frank" font-weight="900" font-size="23" fill="#ffc62e">תחנה מרכזית</text>`)) +
    el(.25, 'left:6%', 'min(230px,48vw)', bus) +
    el(11, 'left:4%', 'min(320px,74vw)', laundry) +
    el(17, 'right:8%', '110px', pigeon, 'drift') +
    el(22, 'left:-8%', 'min(300px,60vw)', cloud('#fff', 'נרגילה'), 'drift') +
    el(30, 'right:-6%', 'min(280px,56vw)', cloud('#ffe3ea', 'פלוץ ישן'), 'drift') +
    el(35, 'left:8%', '80px', flop, 'drift') +
    el(41, 'right:5%', 'min(360px,78vw)', plane, 'drift') +
    el(48, 'left:-6%', 'min(320px,62vw)', cloud(), 'drift') +
    el(55, 'right:-8%', 'min(300px,60vw)', cloud('#fff', 'אמא שלך'), 'drift') +
    el(62, 'left:7%', 'min(210px,46vw)', sat, 'drift') +
    el(69, 'right:4%', 'min(260px,54vw)', cloud('#fff8df'), 'drift') +
    el(76, 'left:-4%', 'min(300px,58vw)', cloud('#fff', 'וי איי פי'), 'drift') +
    el(83, 'right:-5%', 'min(300px,60vw)', cloud('#fff3c4'), 'drift') +
    el(90, 'left:50%;translate:-50% 0', 'min(420px,92vw)', gate) +
    el(88.6, 'left:-8%', 'min(420px,70vw)', cloud()) + el(88.4, 'right:-8%', 'min(420px,70vw)', cloud());

  const wing = 'M78 118Q30 60 6 84 0 104 18 112 4 126 24 136 18 152 40 150 58 158 80 138Z';
  document.getElementById('hero').innerHTML = `<svg viewBox="0 0 220 262"><g ${K}>
    <path class="wl" d="${wing}" fill="#fff"/><g transform="matrix(-1 0 0 1 220 0)"><path class="wl" d="${wing}" fill="#fff"/></g>
    <path d="M84 190v44M136 190v44" stroke-width="22" stroke="#17120f"/><path d="M84 190v42M136 190v42" stroke-width="16" stroke="#d99566"/>
    <path d="M66 236h34q6 12-6 14H66q-10-6 0-14ZM120 236h34q10 8 0 14h-28q-12-2-6-14Z" fill="#19a7ce"/>
    <path d="M66 172h88l4 38h-40l-8-16-8 16H62Z" fill="#23408f"/><path d="M70 176l-3 32M150 176l3 32" stroke="#fff"/>
    <path d="M62 122Q42 146 52 172M158 122q28-10 26-40" stroke-width="21" fill="none"/><path d="M62 122Q42 146 52 172M158 122q28-10 26-40" stroke="#d99566" stroke-width="15" fill="none"/>
    <path d="M70 108q40-12 80 0 18 44 6 70-46 16-92 0-12-26 6-70Z" fill="#fff"/>
    <path d="M86 104q24 34 48 0" fill="#d99566"/><path d="M98 118l5 6M110 121v7M121 118l-4 6" stroke-width="2"/>
    <path d="M84 104q26 50 52 0" fill="none" stroke="#b97a00" stroke-width="7"/><path d="M84 104q26 50 52 0" fill="none" stroke="#ffc62e" stroke-width="4"/>
    <path d="M94 160q16 8 32 0" fill="none"/><path d="M138 148q8 4 6 14" fill="none" stroke="#d3241c"/>
    <circle cx="110" cy="66" r="37" fill="#d99566"/><path d="M73 60q-2-34 37-34t37 34q-12-16-37-16T73 60Z" fill="#2b1d16"/>
    <path d="M74 60h72l-4 14q-14 10-25-4h-14q-11 14-25 4Z" fill="#17120f"/><path d="M84 65l10 0M124 65h9" stroke="#fff" stroke-width="2"/>
    <path d="M97 88q14 9 27-3" fill="none"/><rect x="122" y="82" width="22" height="5" rx="2" fill="#fff" stroke-width="2"/><circle cx="145" cy="84" r="3" fill="#d3241c" stroke="none"/>
    <circle cx="74" cy="72" r="4" fill="#ffc62e" stroke-width="2"/>
    <ellipse cx="116" cy="16" rx="31" ry="9" fill="none" stroke="#17120f" stroke-width="11" transform="rotate(9 116 16)"/><ellipse cx="116" cy="16" rx="31" ry="9" fill="none" stroke="#ffd84d" stroke-width="6" transform="rotate(9 116 16)"/>
  </g></svg>`;
}
