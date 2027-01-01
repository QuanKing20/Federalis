P='html'+'[data-graphics-sprint="1"]'*3+' body .shell #main-content#main-content'
def A(s,n=40): return P+f'[data-screen="{s}"]:is(main,'+'#_'*n+')'
SH='@media(max-height:780px){'
c='/* The place a page stands in, across the whole window (back.js, tools/scenes/wide.js). Linked last. */\n'
c+=A('Office')+'.bk-on{isolation:isolate;background:#1d120b!important;'+'''
  & >.bk{position:absolute!important;inset:0!important;z-index:-1!important;overflow:hidden;pointer-events:none;display:block!important;margin:0!important;padding:0!important;width:auto!important;max-width:none!important}
  & .bk-wall{position:absolute;left:0;right:0;top:0;height:var(--edge,140px);background:#1b2a28 right bottom/cover no-repeat}
  & .bk-wall::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#0c1219ee 0,#0c1219c9 32%,#0c12194d 54%,#0c121900 66%),linear-gradient(180deg,#0c121940,#0c121900 40%)}
  & .bk-top{position:absolute;left:0;right:0;top:var(--edge,140px);bottom:0;background:#24150c 0 0/100% 1100px no-repeat}
  & .bk-top::before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#ffdf9e59 0,#ffdf9e00 60px),radial-gradient(900px 560px at 96% 0,#ffc46b6b,#ffc46b00 75%),linear-gradient(75deg,#0a0503b8 0,#0a050300 60%)}
  & .bk-top::after{content:"";position:absolute;inset:0 0 auto;height:3px;background:#c98f55}
  & .dk-hero>.office-head-figs{margin-right:auto!important;margin-left:26px!important}
  & .dk-hero>.office-head-copy{max-width:620px!important}
  & .dk-hero{background:none!important;border:0!important;box-shadow:none!important;overflow:visible!important}
  & .dk-hero>img.scene-paint{display:none!important}
  /* the list of what waits: a leather folder on the desk */
  & .dk-list{background:linear-gradient(160deg,#173a3d,#0f2a2f 60%,#0b2126)!important;border:0!important;border-radius:5px!important;outline:1px solid #d9b45f59;outline-offset:-7px;box-shadow:0 1px 0 #3d6c6b inset,0 16px 26px -8px #000b,0 3px 6px #0008!important}
  & .dk-brief{background:linear-gradient(160deg,#173a3d,#0f2a2f)!important;border:0!important;border-radius:5px!important;box-shadow:0 14px 24px -8px #000b!important}
  & .dk-q.on{background:#f0e6cf!important;border-color:#f0e6cf!important;border-radius:3px!important;box-shadow:0 8px 14px -5px #000a!important}
  & .dk-q.on :is(b,span,small,em,strong){color:#1b2430!important}
  & .dk-q.on .dk-tag,& .dk-q.on small:first-child{color:#7a4a00!important}
  & .dk-list{top:0!important;position:relative!important}
  & .dk-list::before{content:"";position:absolute;left:16px;top:-9px;width:118px;height:10px;border-radius:5px 7px 0 0;background:#1d4649;box-shadow:0 1px 0 #4b7c79 inset}
  & .dk-list::after{content:"";position:absolute;z-index:-1;inset:8px -5px -5px 6px;border-radius:3px;background:#d9ccac;box-shadow:0 10px 20px -6px #000b}
  /* yes and no are the two heavy keys on the paper; what follows is printed under them */
  & .dk-read :is(.bk-yes,.bk-no){background:none!important;border:0!important;box-shadow:none!important;overflow:visible!important}
  & .dk-read :is(.bk-yes,.bk-no)>button{min-height:62px!important;margin:0!important;width:100%!important;font:500 25px/1.1 var(--serif)!important;letter-spacing:.01em!important;color:#fffaf0!important;border:0!important;border-radius:5px!important;padding:12px 20px 15px!important;box-shadow:0 -5px 0 #0000003d inset,0 1px 0 #ffffff4d inset,0 9px 16px -6px #000a!important;transition:transform .08s ease-out}
  & .dk-read .bk-yes>button{background:#23694a!important} & .dk-read .bk-yes>button:hover{background:#2b7c58!important}
  & .dk-read .bk-no>button{background:#8c2f2c!important} & .dk-read .bk-no>button:hover{background:#a33a35!important}
  & .dk-read :is(.bk-yes,.bk-no)>button:active{transform:translateY(3px)}
  /* the other answers: slips of paper laid on the sheet, the act in the same hand as the headline */
  & .dk-read .chx:not(.bk-yes,.bk-no):has(>button){border:0!important;border-radius:3px!important;background:#fffaf0!important;box-shadow:0 10px 16px -8px #000a,0 1px 3px #0006!important}
  & .dk-read .chx:not(.bk-yes,.bk-no)>button{font:500 20px/1.2 var(--serif)!important;border-radius:3px!important}
  & .dk-read:not(:has(>.bst-p)) .dk-kick{color:#7a4a00!important}
  & .dk-read>.sgn{background:#fffaf0!important;border:0!important;border-radius:3px!important;box-shadow:0 1px 3px #0006!important}
  /* the matter being read: paper on the desk, the picture lying beside it */
  & .dk-read.dk-staged{position:relative;isolation:isolate;background:none!important;box-shadow:none!important;border:0!important}
  & .dk-read{border-radius:2px!important}
  & .dk-read.dk-staged::before{content:"";position:absolute;z-index:-1;inset:0 0 0 0;border-radius:2px;background:radial-gradient(760px 420px at 100% 0,#ffcf7d73,#ffcf7d00 72%),linear-gradient(200deg,#0000 55%,#2a160a2e),#eee3ca url("../assets/scenes/wide-paper.webp") 0 0/900px auto;box-shadow:-14px 26px 34px -14px #000d,0 3px 8px #0009}
  & .dk-read.dk-staged>.bst-p{box-shadow:0 18px 28px -10px #000d,0 3px 7px #0009!important}
}
'''
c+='@media(min-width:1300px){'+A('Office')+'''.bk-on{
  & .dk-read.dk-staged:has(>.bst-p)::before{left:252px}
  & .dk-read.dk-staged:has(>.bst-p)::after{content:""!important;position:absolute!important;z-index:-1;left:14px;top:404px;width:214px;height:94px;background:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20220%2096%22%3E%3Cg%20transform%3D%22rotate%28-13%20110%2048%29%22%3E%3Cpath%20d%3D%22M10%2058l190%206%208%206-196-6z%22%20fill%3D%22%23000%22%20opacity%3D%22.4%22/%3E%3Cpath%20d%3D%22M6%2046l30-9v18z%22%20fill%3D%22%23d9b45f%22/%3E%3Cpath%20d%3D%22M6%2046l30%200v9z%22%20fill%3D%22%238d6527%22/%3E%3Cpath%20d%3D%22M36%2035h66v22H36z%22%20fill%3D%22%231c4b4a%22/%3E%3Cpath%20d%3D%22M36%2048h66v9H36z%22%20fill%3D%22%23123433%22/%3E%3Cpath%20d%3D%22M100%2032h8v28h-8z%22%20fill%3D%22%23e3c06c%22/%3E%3Cpath%20d%3D%22M108%2033h86q14%200%2014%2013t-14%2013h-86z%22%20fill%3D%22%231f5553%22/%3E%3Cpath%20d%3D%22M108%2048h100q-2%2011-14%2011h-86z%22%20fill%3D%22%23143b3a%22/%3E%3Cpath%20d%3D%22M112%2037h74%22%20stroke%3D%22%238fc2b4%22%20stroke-width%3D%223%22/%3E%3Cpath%20d%3D%22M130%2029h70v6h-70z%22%20fill%3D%22%23e3c06c%22/%3E%3Cpath%20d%3D%22M130%2029h9v12h-9z%22%20fill%3D%22%23b98a34%22/%3E%3C/g%3E%3C/svg%3E") center/contain no-repeat!important}
  & .dk-id.dk-hero{grid-template-columns:78px 490px auto!important;justify-content:start!important}
  & .dk-id.dk-hero>.dk-id-t{max-width:none!important}
  & .dk-id.dk-hero>.office-head-figs:is(*,:not(:has(>:nth-child(2)))){margin:0 0 0 24px!important;justify-self:start!important}
  & .dk-read.dk-staged>.bst-p{transform:rotate(-1.6deg);margin-left:-12px!important}
}}
'''

# every other page
ALL=':is([data-screen="Energy"],[data-screen="Justice"],[data-screen="Courts"],[data-screen="Economy"],[data-screen="Executive"],[data-screen="Elections"],[data-screen="Laws"],[data-screen="Draft"],[data-screen="State"],[data-screen="News"])'
def Q(n=40): return P+ALL+':is(main,'+'#_'*n+')'
PAPER='background:#f0e6cf url("../assets/scenes/wide-paper.webp") 0 0/900px auto!important;box-shadow:0 16px 28px -10px #000c,0 3px 8px #0008!important;border:0!important;border-radius:3px!important'
c+=Q()+""".bk-on{isolation:isolate;position:relative!important;background:#0c1420!important;
  & >.bk{position:absolute!important;inset:0!important;z-index:-1!important;overflow:hidden;pointer-events:none;display:block!important;margin:0!important;padding:0!important;width:auto!important;max-width:none!important}
  & .bk-pic{position:absolute;left:0;right:0;top:0;height:min(var(--edge,620px),900px);background:#0c1420 right top/cover no-repeat}
  & .bk-pic::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#0a1220e6 0,#0a1220bd 34%,#0a12202e 58%,#0a122000 66%),linear-gradient(180deg,#0a122000 58%,#0c1420 100%)}
  & .bk-wall{position:absolute;left:0;right:0;top:0;height:var(--edge,140px);background:#1b2a28 right bottom/cover no-repeat}
  & .bk-wall::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#0c1219ee 0,#0c1219c9 32%,#0c12194d 54%,#0c121900 66%)}
  & .bk-top{position:absolute;left:0;right:0;top:var(--edge,140px);bottom:0;background:#24150c 0 0/100% 1100px no-repeat}
  & .bk-top::before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#ffdf9e59 0,#ffdf9e00 60px),radial-gradient(900px 560px at 96% 0,#ffc46b6b,#ffc46b00 75%),linear-gradient(75deg,#0a0503b8 0,#0a050300 60%)}
  & .bk-top::after{content:"";position:absolute;inset:0 0 auto;height:3px;background:#c98f55}
  & >header.scene{background:none!important;border:0!important}
  & .xhero{background:none!important} & .xhero>img.scene-paint{display:none!important}
  & h2,& h3{text-wrap:balance}
}
"""
# Energy
c+=A('Energy')+""".bk-on{
  & .ch76-lead h3{max-width:17em!important;line-height:1.1!important}
  & .ch76-act .en-all{background:#101a26e8!important}
  & .ch76-stack{"""+PAPER+""";padding:14px 14px 12px!important}
  & .ch76-sbar{height:214px!important;gap:0!important;border:0!important;border-radius:0!important;overflow:hidden;background:linear-gradient(180deg,#27425f 0,#6d5a72 42%,#e39a62 74%,#f0b876 77%)!important}
  & .ch76-seg.bk-drawn{position:relative;height:100%!important;background:none!important;box-shadow:inset -2px 0 0 #f0e6cf;border-radius:0!important;overflow:hidden;display:block!important}
  & .bk-src{position:absolute;inset:0;background:0 bottom/auto 100% repeat-x}
  & .ch76-seg.bk-drawn>b{position:absolute!important;left:0;right:0;bottom:7px;text-align:center;color:#fff6e2!important;font-size:19px!important;text-shadow:none!important;white-space:nowrap}
  & .ch76-lead h3{text-shadow:0 2px 14px #0a1220}
  & .ch76-lead p{text-shadow:0 1px 8px #0a1220;font-size:18px!important}
  /* what is being built: the engineer's blueprint */
  & .bk-blue{background:linear-gradient(#ffffff0f 1px,#0000 1px) 0 0/100% 24px,linear-gradient(90deg,#ffffff0f 1px,#0000 1px) 0 0/24px 100%,linear-gradient(160deg,#1f5382,#173f68)!important;border:0!important;border-radius:3px!important;outline:1.5px solid #cfe3f34d;outline-offset:-8px;box-shadow:0 14px 24px -10px #000b!important}
  & .bk-blue .cpe-track{background:none!important;border:1.5px dashed #cfe3f38c;height:12px!important}
}
"""
# Justice
c+=A('Justice')+""".bk-on{
  & .cpj-hundred svg .bk-tally{fill:none!important;stroke:#1c3a5c;stroke-width:4.600;stroke-linecap:round} & .cpj-hundred svg .bk-tally.off{stroke:#c0ad84;stroke-width:3} & .cpj-hundred svg .bk-tally.over{stroke:#9c2b26}
  & .bk-pic{background-size:113% auto;background-position:right 0 top}
  & .cpj-hundred svg [fill="#d9ceb5"],& .cpj-hundred svg [opacity]{fill:#b3a37f!important}
  & .cp-justice{background:none!important;border:0!important;box-shadow:none!important;padding-left:0!important;padding-right:0!important}
  & .cpj-weak h2{font-size:clamp(38px,3.3vw,58px)!important;line-height:1.06!important;text-shadow:0 2px 14px #0a1220!important}
  & .cpj-weak p,& .cpj-do small{text-shadow:0 1px 8px #0a1220!important}
  & .cpj-hundred{position:relative;"""+PAPER+""";transform:rotate(1deg);clip-path:polygon(0 .6%,31% 0,62% .8%,100% .2%,99.6% 48%,100% 100%,66% 99.2%,36% 100%,.3% 99.3%,.5% 52%)}
  & .cpj-hundred::before{content:"";position:absolute;left:50%;top:8px;width:13px;height:13px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ef8f7d,#9c2b26 62%);box-shadow:3px 5px 4px #0006}
  /* the case file: a manila folder, the sheet in it, and the strained figures stamped */
  & .cpj-row.bk-file{position:relative;isolation:isolate;display:grid!important;align-items:start!important;margin-top:20px!important;padding:30px 34px 30px 30px!important;background:none!important;border:0!important;box-shadow:none!important}
  & .cpj-row .bk-folder{position:absolute!important;z-index:-1;inset:0 -12px 0 -12px;display:block!important;padding:0!important;margin:0!important;border:0!important;background:none!important}
  & .cpj-row .bk-back{filter:drop-shadow(0 16px 16px #000a)} & .cpj-row .bk-under{inset:8px 0 10px} & .cpj-row .bk-over>svg:first-child{filter:none}
  & .cpj-row .bk-folder>svg:first-child{position:absolute;inset:0;width:100%;height:100%} & .cpj-row .bk-clip{position:absolute;right:46px;top:-15px;width:26px;height:64px;transform:rotate(9deg)}
  @media(max-width:999px){& .cpj-row .bk-over{display:none!important}}
  @media(min-width:1000px){
    & .cpj-row>.cpj-arr{display:none!important}
    /* the ordinary three are record lines on the sheet beneath; the sheet on top belongs to the trouble */
    & .cpj-row>.cpj-s:nth-child(-n+5){grid-column:1;display:grid!important;grid-template-columns:132px 92px minmax(0,1fr)!important;align-content:center;align-items:baseline;gap:0 14px!important;border:0!important;padding:5px 26px 6px 0!important;border-bottom:1px solid #8a7b5c66!important}
    & .cpj-row>.cpj-s:nth-child(5){border-bottom:0!important}
    & .cpj-row>.cpj-s:nth-child(-n+5)>small{grid-area:1/1/3/2;font-size:16px!important;align-self:center} & .cpj-row>.cpj-s:nth-child(-n+5)>b{grid-area:1/2/3/3;font-size:31px!important;align-self:center;text-align:right} & .cpj-row>.cpj-s:nth-child(-n+5)>span{grid-area:1/3;color:#1b2430!important} & .cpj-row>.cpj-s:nth-child(-n+5)>em{grid-area:2/3}
    & .cpj-row>.cpj-s:nth-child(1){grid-row:1} & .cpj-row>.cpj-s:nth-child(3){grid-row:2} & .cpj-row>.cpj-s:nth-child(5){grid-row:3}
    & .cpj-row>.cpj-s:nth-child(7){grid-area:1/2/4/3;border-left:0!important;padding-left:30px!important} & .cpj-row>.cpj-s:nth-child(9){grid-area:1/3/4/4}
    & .cpj-row>:is(.bk-under,.bk-over){position:relative!important;inset:auto!important;align-self:stretch} & .cpj-row>.bk-under{grid-area:1/1/4/2;margin:-18px -14px -16px -20px!important} & .cpj-row>.bk-over{grid-area:1/2/4/4;margin:-22px -22px -20px -2px!important}
    & .cpj-row>.bk-told{display:grid!important;grid-template-columns:auto minmax(0,1fr)!important;gap:4px 8px!important;align-content:start;align-items:baseline} & .cpj-row>.bk-told>small{grid-column:1/-1} & .cpj-row>.bk-told>em{grid-area:2/1/3/3;font:500 24px/1.2 var(--serif)!important;color:#9c2b26!important} & .cpj-row>.bk-told>b{font-size:20px!important;grid-row:3} & .cpj-row>.bk-told>span{grid-row:3}
  }
  & .cpj-row.bk-file::before{content:"Case file";position:absolute;z-index:-2;left:520px;top:-22px;width:190px;height:34px;border-radius:9px 11px 0 0;background:linear-gradient(#d8b87c 2px,#c69f5d 2px);font:600 14px/25px var(--sans);letter-spacing:.04em;color:#3a2a10;text-align:center}
  /* the two bills are slips standing in the folder */
  & .cpj-weak{position:relative;z-index:0;margin-bottom:-56px!important} & .cpj-row.bk-file{z-index:1}
  & .cpj-do button{border:0!important;border-radius:3px 3px 0 0!important;padding:14px 22px 48px!important;font:500 19px/1.2 var(--serif)!important;color:#1b2430!important;background:repeating-linear-gradient(#0000 0 8px,#1b243038 8px 9px) 22px calc(100% - 4px)/calc(100% - 44px) 36px no-repeat,#f6ecd4!important;box-shadow:0 2px 0 #fff8 inset,0 6px 14px #0009!important;transition:transform .12s ease-out}
  & .cpj-do button:first-of-type{background-color:#f4cd85!important;transform:rotate(-.7deg)} & .cpj-do button:nth-of-type(2){transform:rotate(.6deg)} & .cpj-do button:is(:hover,:focus-visible){transform:translateY(-6px)}
  & .cpj-row :is(small,span,em){color:#4a4232!important} & .cpj-row b{color:#1b2430!important;font-size:34px!important;line-height:1.05!important}
  & .cpj-row li{border-color:#8a7b5c66!important;padding-top:4px!important}
  & .cpj-row :is(.cpj-warn,.cpj-bad):not(.bk-told) b{font-size:clamp(31px,3.6vw,62px)!important;line-height:1!important;letter-spacing:-.02em!important;white-space:nowrap}
  & .cpj-row .cpj-warn b{color:#8a4b00!important} & .cpj-row .cpj-bad b{color:#9c2b26!important}
  & .cpj-row .cpj-warn em{justify-self:start;align-self:start;width:max-content;max-width:100%;margin-top:7px!important;padding:5px 11px!important;border:3px solid #9c2b26;border-radius:3px;color:#9c2b26!important;font:700 15px/1.1 var(--sans)!important;text-transform:uppercase;letter-spacing:.07em;transform:rotate(-4deg);min-height:0!important}
}
@media(min-width:1000px){"""+A('Justice')+""".bk-on .cpj-row.bk-file{grid-template-columns:minmax(0,1.08fr) minmax(0,.72fr) minmax(0,.5fr)!important}}
@media(max-width:1399px){"""+A('Justice')+""".bk-on{& .cpj-do button{font-size:16px!important;padding:11px 13px 44px!important} & .cp-justice{align-items:start}}}
@media(min-width:1000px) and (max-height:740px){"""+A('Justice')+""".bk-on .cpj-row.bk-file{padding:20px 24px 16px!important;
  & .cpj-warn{position:relative} & .cpj-warn em{position:absolute;right:10px;top:-4px;margin:0!important;padding:3px 7px!important;font-size:11.5px!important;border-width:2px}}}
"""
# Courts
c+=A('Courts')+""".bk-on{
  & .judicial-bench .jus{border:0!important;border-radius:3px!important;"""+PAPER+"""}
  & .judicial-bench .jus .pf{border-radius:3px 3px 0 0!important;max-height:196px!important;aspect-ratio:auto!important;height:196px!important;border-bottom:4px solid #c98f55!important}
  & .judicial-bench .jus .pf :is(img,.pt){object-position:50% 2%!important}
  & .judicial-bench .jus :is(h4,button,.lnk){color:#14202e!important} & .judicial-bench .jus :is(small,p,span,summary){color:#3b3527!important}
  & .judicial-bench .jus::before{top:156px!important}
  & .judicial-bench .jus .jus-mark{color:#7a4a00!important}
  & .court-nav{border:0!important}
  & .ct-top:has(.court-nominations-empty){display:contents!important}
  & .ct-lead{margin:10px 0 18px!important}
  & .ct-choose{margin:0 0 14px!important} & .court-nominations-empty{order:1!important}
  & .ct-lead{background:none!important;border:0!important;box-shadow:none!important;padding:0!important;max-width:620px;min-height:0!important}
  & .ct-lead h3{font-size:clamp(28px,2.1vw,36px)!important;line-height:1.12!important;text-shadow:0 2px 14px #0a1220!important}
  & .ct-lead p{font-size:18px!important;text-shadow:0 1px 8px #0a1220!important}
  & .judicial-bench{order:-1!important;background:linear-gradient(180deg,#7c4a2e 0,#6e4229 46px,#4f2e1d 46px,#3a2116 100%)!important;border:0!important;border-top:5px solid #c98f55!important;border-radius:3px!important;box-shadow:0 18px 30px -12px #000d!important}
}
"""
# Economy
c+=A('Economy')+""".bk-on{
  & #mpSea stop{stop-color:#c4d3c6}
  & .cp-econ{background:none!important;border:0!important;box-shadow:none!important;padding-left:0!important;padding-right:0!important}
  & .cp-econ>header h2{font-size:clamp(38px,3.3vw,58px)!important;line-height:1.06!important;text-shadow:0 2px 14px #0a1220!important}
  & .cp-econ>header :is(p,.cp-kick){text-shadow:0 1px 8px #0a1220!important}
  & .cp-econ-chart{"""+PAPER+"""}
  & .cp-tiles{background:#101a26f5!important;border-radius:3px 3px 0 0!important}
  & .cp-tile.on{background:#f0e6cf url("../assets/scenes/wide-paper.webp") 0 0/900px auto!important;border-radius:3px 3px 0 0!important}
  & .cp-econ-map{"""+PAPER+""";padding:12px 14px!important;box-sizing:border-box}
  & .cp-econ-map svg.atlas-map{background:#c4d3c6!important;border:1px solid #8a7b5c!important}
  & .cp-econ-map figcaption,& .cp-econ-map figcaption :is(b,span){color:#2a2619!important;text-shadow:none!important}
}
"""
# President's Executive
c+=A('Executive')+""".bk-on{
  & .bk-pic{background-size:111% auto;background-position:left top}
  & .xg-desk .xg-sh{justify-content:flex-start!important;gap:22px!important}
  & .xm-more{background:#0c1624d9!important;border-radius:3px!important;padding:5px 12px!important;text-shadow:none!important}
  & .xg-tl{max-width:740px!important}
  & .xg-now>.bst{background:none!important;box-shadow:none!important;border:0!important}
  & .xg-now .bst>img.bst-art{display:none!important}
  & .xg-sh h3{text-shadow:0 2px 12px #0a1220!important}
  & .xg-t{background:#101c2ae0!important;border-radius:3px!important} & .xg-t.on{"""+PAPER+"""}
  & .xg-t.on :is(b,small,em){color:#1b2430!important}
  & .xg-r-b{"""+PAPER+"""}
  & .xg-now h2{font-size:clamp(34px,2.6vw,46px)!important;line-height:1.08!important;text-shadow:0 2px 14px #0a1220!important}
}
"""
# Elections (race)
c+=A('Elections')+""".bk-on{
  & .rk-phase{background:#0c1624f2!important;border:0!important;border-radius:3px!important}
  & .pc-match.pc-ev{background:none!important;border:0!important;box-shadow:none!important;min-height:250px}
  & .pc-person>img.pt{width:176px!important;height:210px!important;border:5px solid #fffaf0!important;border-radius:2px!important;box-shadow:0 16px 26px -8px #000d!important}
  & .pc-person strong{font-size:64px!important;line-height:1!important;text-shadow:0 2px 14px #0a1220!important}
  & .pc-arc>svg{width:min(478px,31vw)!important;height:auto!important;max-width:none!important;margin:0 auto -4px!important;display:block}
  & .bk-us-map path{stroke:#0d1624;stroke-width:1.6;stroke-linejoin:round} & .bk-us-map .bk-us{fill:#5ba6d3} & .bk-us-map .bk-them{fill:#d5714f}
  & .bk-us-map .bk-us.bk-safe{fill:#2f74a6} & .bk-us-map .bk-them.bk-safe{fill:#a8472f} & .bk-us-map .bk-us.bk-near{fill:#a5d8f2} & .bk-us-map .bk-them.bk-near{fill:#f6b59b}
  & .bk-us-map .bk-drop{filter:blur(5px)} & .bk-us-map .bk-drop path{fill:#04080f;stroke:#04080f;stroke-width:6} & .bk-us-map .bk-near{stroke:#fff6df;stroke-width:4}
  & .bk-us-map text{font:700 32px var(--serif);text-anchor:middle;fill:#0b1320;paint-order:stroke;stroke:#fff6df;stroke-width:3px} & .bk-us-map .bk-270{font-size:32px;fill:#fff6df;stroke:#0b1320;stroke-width:5px}
  & .bk-us-map .bk-goal{stroke:#fff6df;stroke-width:5;fill:none}
  & .pc-person .lnk{font-size:25px!important}
  & .pc-arc strong{font-size:clamp(28px,2.1vw,36px)!important;line-height:1.1!important;text-shadow:0 2px 14px #0a1220!important}
  & .pc-arc small{font-size:16px!important}
  & .pc-match.pc-ev{padding-top:0!important;padding-bottom:6px!important;margin-top:-10px!important;margin-bottom:6px!important} & .camp-plan{padding-top:10px!important} & .cp-inst{margin-block:2px 4px!important}
  & .pc-arc strong{margin-top:6px} & .pc-away :is(small,.lnk){color:#fff2d6!important;text-shadow:0 0 3px #0a1220,0 1px 12px #0a1220}
  & .career-brief-head>div:first-child{display:flex!important;flex-wrap:wrap;align-items:baseline;gap:2px 18px}
  & .rk-plans,& .rk-plans>.camp-brief{background:#0c1624d9!important;border:0!important;box-shadow:none!important;border-radius:3px!important}
  & .camp-plan{"""+PAPER+"""}
}
@media(max-width:1399px){"""+A('Elections')+""".bk-on{
  & .pc-person>img.pt{width:112px!important;height:134px!important;border-width:4px!important} & .pc-person strong{font-size:44px!important} & .pc-person .lnk{font-size:19px!important}
  & .pc-person :is(strong,.lnk,small){overflow-wrap:normal!important;word-break:normal!important} & .pc-arc>svg{width:min(330px,31vw)!important} & .pc-arc strong{font-size:26px!important}
}}
@media(min-width:1400px){"""+A('Elections')+""".bk-on{
  & .rk-phase{padding-block:6px!important;align-items:center!important} & .rk-phase header{display:flex!important;align-items:baseline;gap:12px;flex-direction:row-reverse;justify-content:flex-end} & .rk-phase header *{margin:0!important;white-space:nowrap}
  /* four posters: the drawing bleeds off the sheet */
  & .camp-plan{position:relative;overflow:hidden;padding-left:0!important} & .camp-plan>div{padding-left:22px}
  & .camp-plan .cp-art{position:absolute!important;left:0!important;top:0!important;width:138px!important;height:184px!important;margin:0!important;border:0!important;border-radius:0!important;padding:0!important;--t3:#f4cd85} & .camp-plan .cp-art svg{width:100%!important;height:100%!important;display:block;border:0!important}
  & .camp-plan>div>b:first-child>svg{display:none!important} & .camp-plan dd:first-of-type{font-size:29px!important}
  & .camp-plan>button,& .camp-plan>details{margin-left:14px!important}
}}
"""
# Laws
c+=A('Laws')+""".bk-on{
  & .ch67-la>.bst-law .bst-t{max-width:800px!important}
  & .bk-pic::after{background:linear-gradient(90deg,#0a1220f0 0,#0a1220d9 44%,#0a122080 58%,#0a122014 72%),linear-gradient(180deg,#0a122000 62%,#0c1420 100%)}
  & .ch67-row::after,& .ch67-row>*::after,& .ch67-row>*>*::after{color:#7c2821!important}
  & .bst-law .bst-c>.s{background:#101a26e8!important}
  & .ch67-la>.bst-law{background:none!important;border:0!important;box-shadow:none!important}
  & .bst-law>img.bst-art{display:none!important}
  & .bst-law .bst-t h2{font-size:clamp(34px,3vw,52px)!important;line-height:1.08!important;text-shadow:0 2px 14px #0a1220!important}
  & .ch67-reg{"""+PAPER+""";border-top:5px solid #8c2f2c!important}
  & .ch67-row{background:none!important;border-color:#8a7b5c59!important;color:#1b2430!important}
  & .ch67-row:hover{background:#d9c58f4d!important}
  & .ch67-row :is(span,small,b){color:#2a2619!important} & .ch67-row .ch67-t>b{color:#14202e!important}
  & .ch67-chip{background:none!important;border:2px solid #23694a!important;color:#1d5a3f!important;border-radius:3px!important;text-transform:uppercase;letter-spacing:.04em;font-size:12px!important;transform:rotate(-3deg)}
  & .ch67-chip:nth-child(2){border-color:#8c2f2c!important;color:#8c2f2c!important;transform:rotate(2deg)}
}
"""
# Drafting
c+=A('Draft')+""".bk-on{
  & .bk-wall{background-position:right 70%}
  & .dfstart{padding:4px 20px!important;margin-bottom:14px!important} & .dfstart>summary{border:0!important}
  & .dfstart{background:linear-gradient(160deg,#173a3d,#0f2a2f)!important;border:0!important;border-radius:5px!important;outline:1px solid #d9b45f59;outline-offset:-6px;box-shadow:0 14px 24px -8px #000b!important}
  & .doc.draft-editor{background:#f0e6cf url("../assets/scenes/wide-paper.webp") 0 0/900px auto!important;box-shadow:0 26px 40px -14px #000d,0 3px 8px #0009!important}
}
"""
c+=A('Draft')+""".bk-on{
  & .draft-analysis{background:linear-gradient(160deg,#173a3d,#0f2a2f 60%,#0b2126)!important;border:0!important;border-radius:5px!important;outline:1px solid #d9b45f59;outline-offset:-7px;box-shadow:0 1px 0 #3d6c6b inset,0 16px 26px -8px #000b!important}
}
"""
# Nation
c+=A('State')+""".bk-on{
  & #mpSea stop{stop-color:#c4d3c6}
  & .scene-heading h2{background:none!important} & .scene-heading{background:none!important}
  & .nation-map-panel,& .c:has(>.atlas-map),& .c:has(.nation-map-caption){"""+PAPER+"""}
  & .c:has(.nation-map-caption) :is(label,p,span,small,div.atlas-key *){color:#2a2619!important;text-shadow:none!important}
  & .atlas-map{border:1px solid #8a7b5c!important}
  & .cp-nation{background:linear-gradient(160deg,#173a3d,#0f2a2f 60%,#0b2126)!important;border-radius:5px!important;outline:1px solid #d9b45f59;outline-offset:-7px;box-shadow:0 1px 0 #3d6c6b inset,0 16px 26px -8px #000b!important;padding:22px 26px 20px!important;box-sizing:border-box}
}
"""
# Press
c+=A('News')+""".bk-on{
  & .mp-A{background:#efe5cf url("../assets/scenes/wide-paper.webp") 0 0/900px auto!important;border-radius:1px!important;box-shadow:6px 7px 0 -2px #d6c9a8,10px 12px 0 -3px #b9ab88,0 30px 44px -14px #000e!important}
  & .bk-news{display:grid!important;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);column-gap:24px;align-items:start}
  & .bk-cut{--t0:#1d1b17;--t1:#3c382f;--t2:#77705f;--t3:#a99f88;--t4:#e6dcc3;grid-row:1/span 2;display:block;position:relative;aspect-ratio:16/10;border:1.5px solid #1d1b17;overflow:hidden}
  & .bk-cut svg{display:block;width:100%;height:100%}
  & .bk-cut::after{content:"";position:absolute;inset:0;background:radial-gradient(#1d1b1747 .7px,#0000 1px) 0 0/4px 4px}
  & .bk-news>p{grid-column:2;margin:0 0 14px!important;font-size:20px!important;line-height:1.5!important}
  & .bk-news>figure{grid-column:2;float:none!important;width:auto!important;margin:0!important}
}
"""

# Stories
c+=A('Stories')+'''.bk-on{isolation:isolate;position:relative!important;background:#0c1420!important;
  & >.bk{position:absolute!important;inset:0!important;z-index:-1!important;overflow:hidden;pointer-events:none;display:block!important;margin:0!important;padding:0!important;width:auto!important;max-width:none!important}
  & .bk-pic{position:absolute;left:0;right:0;top:0;height:var(--edge,690px);background:#0c1420 right top/cover no-repeat}
  & .bk-pic::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#0a1220e0 0,#0a1220b8 34%,#0a122026 56%,#0a122000 64%),linear-gradient(180deg,#0a122000 66%,#0c1420 100%)}
  & >header.scene{background:none!important;border:0!important}
  & .sty-pane,& .sty-pane .ch67-card,& .sty-pane .bst{background:none!important;box-shadow:none!important;border:0!important}
  & .sty-pane .bst>img.bst-art{display:none!important}
  & .sty-pane .bst-t>h3{font-size:clamp(34px,3.1vw,54px)!important;line-height:1.08!important;text-shadow:0 2px 14px #0a1220!important}
  & .sty-pane .sty-why{text-shadow:0 1px 8px #0a1220,0 0 2px #0a1220!important;max-width:34em!important}
  & .sty-pane .opts>.chx,& .sty-pane .opts>button{border-radius:3px!important;background:#f0e6cf url("../assets/scenes/wide-paper.webp") 0 0/900px auto!important;box-shadow:0 16px 26px -10px #000c,0 2px 6px #0008!important;transition:transform .16s ease-out}
  & .sty-pane .opts>.chx:has(>button:not(:disabled):hover){transform:translateY(-3px)}
  & .bk-has{position:relative;padding-left:150px!important;min-height:122px!important}
  & .bk-has>.bk-print{position:absolute;left:10px;top:10px;bottom:10px;width:128px;border:4px solid #fffaf0;box-shadow:0 3px 8px #0007;overflow:hidden;background:#173a5f}
  & .bk-has>.bk-print svg{display:block;width:100%!important;height:100%!important;object-fit:cover}
}
@media(max-height:780px),(max-width:1299px){'''+A('Stories')+'''.bk-on{
  & .bk-pic{background-position:right -190px top;background-size:auto 560px}
  & .sty-pane .bst-t>h3{font-size:34px!important;margin:2px 0 4px!important}
  & .sty-pane .sty-why{font-size:16.5px!important;line-height:1.42!important;max-width:42em!important;margin:0 0 8px!important}
  & .sty-pane .bst-t{padding-top:0!important;margin-top:-10px!important}
  & .opts:has(.bk-has){margin-top:0!important;gap:10px 12px!important}
  & .bk-has{padding-left:0!important;min-height:0!important}
  & .bk-has>.bk-print{left:8px;top:8px;bottom:auto;width:66px;height:50px;border-width:3px}
  & .bk-has>button{font-size:16px!important;padding-left:84px!important;min-height:58px!important;display:flex!important;align-items:center}
  & .bk-has>.chx-f{margin-top:4px!important} & .bk-has .chx-w0{margin-bottom:4px!important;font-size:15px!important;line-height:1.35!important}
}}
@media(prefers-reduced-motion:reduce){'''+A('Stories')+'''.bk-on .sty-pane .opts>.chx{transition:none!important;transform:none!important}}
'''
open('/tmp/wk/desktop-preview/src/back.css','w').write(c)
