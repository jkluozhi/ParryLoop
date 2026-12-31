var e = `parryloop/hud`,
  t = `
  <svg viewBox="0 0 420 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="14" y="8" width="392" height="284" rx="5" fill="#d9c39a" stroke="#8d7854" stroke-width="2"/>
    <rect x="24" y="16" width="372" height="268" rx="3" fill="#e8d7b2" stroke="rgba(120,98,66,.55)" stroke-width="1"/>
    <path d="M40 16 L40 284" stroke="rgba(140,105,64,.45)" stroke-width="2"/>
    ${Array.from({ length: 47 }, (e, t) => {
      let n = 24 + t * 5.7,
        r = 310 - ((t * 17) % 74),
        i = 0.16 + ((t * 7) % 13) / 38,
        a =
          t % 3 == 0 || t % 11 == 0
            ? `<line x1="46" y1="${(n + 2.4).toFixed(1)}" x2="${(46 + r + 8).toFixed(1)}" y2="${(n - 2.2).toFixed(1)}" stroke="rgba(96,38,26,${(0.24 + i * 0.7).toFixed(2)})" stroke-width="${(1.1 + (t % 4) * 0.38).toFixed(2)}"/>`
            : ``;
      return `<line x1="52" y1="${n.toFixed(1)}" x2="${(52 + r).toFixed(1)}" y2="${n.toFixed(1)}" stroke="rgba(58,46,34,${i.toFixed(2)})" stroke-width="${(0.9 + (t % 3) * 0.3).toFixed(2)}"/>${a}`;
    }).join(``)}
  </svg>`,
  n = `
  :host, .root { all: initial; }
  .hud { position:absolute; inset:0; pointer-events:none; overflow:hidden;
         font-family:"Microsoft YaHei","PingFang SC",ui-sans-serif,sans-serif; color:#e9eef6; user-select:none; }
  .hud * { box-sizing:border-box; }
  .panel { position:absolute; background:rgba(14,18,26,.76); border:1px solid rgba(150,180,210,.20);
           border-radius:10px; padding:10px 13px; backdrop-filter:blur(6px); }
  .label { font-size:10px; letter-spacing:.16em; color:#8ea4c0; text-transform:uppercase; margin-bottom:5px; }
  .left { top:16px; left:16px; width:250px; }
  .track { height:8px; background:rgba(255,255,255,.09); border-radius:5px; overflow:hidden; }
  .fill { height:100%; background:linear-gradient(90deg,#6ee2a0,#2eb56d); border-radius:5px; transition:width .1s linear; }
  .fill.low { background:linear-gradient(90deg,#ffab5b,#e0502f); }
  .value { font-size:12px; color:#c6d5e9; margin-top:5px; }
  .progress { margin-top:8px; height:5px; background:rgba(255,255,255,.09); border-radius:4px; overflow:hidden; }
  .progress > div { height:100%; background:linear-gradient(90deg,#6aa6ff,#9bd8ff); width:0%; }
  .stage { font-size:12px; color:#9fd9c4; margin-bottom:4px; letter-spacing:.06em; }
  .right { top:16px; right:16px; width:290px; font-size:12px; line-height:1.7; color:#c3d2e6; }
  .right b { color:#f0d79a; font-weight:600; }
  .right .teach { color:#8ea4c0; font-size:11px; margin-top:6px; border-top:1px solid rgba(160,190,220,.16); padding-top:6px; }
  .counts { margin-top:7px; font-size:11px; color:#8fa6c2; }
  .hints { position:absolute; bottom:16px; left:50%; transform:translateX(-50%); font-size:12px;
           color:#a9bcd4; background:rgba(14,18,26,.66); border:1px solid rgba(150,180,210,.16);
           border-radius:20px; padding:7px 16px; white-space:nowrap; }
  kbd { background:rgba(255,255,255,.12); border-radius:4px; padding:1px 6px; font-size:11px; color:#e6eefb; }
  .chip { position:absolute; bottom:60px; left:16px; font-size:11px; color:#9fb3cd;
          background:rgba(14,18,26,.72); border:1px solid rgba(150,180,210,.2); border-radius:8px; padding:6px 10px; }
  .chip b { color:#8ce8c0; }
  .gstack { color:#f0a35a; }
  .gstack.lock { color:#ff6b6b; }
  .inscriptions { position:absolute; inset:0; }
  .ins { position:absolute; left:0; top:0; width:380px; height:96px;
         transform-origin:0 0; display:flex; align-items:center; justify-content:center;
         font-family:"STKaiti","KaiTi","Microsoft YaHei",serif;
         font-size:25px; font-weight:700; letter-spacing:.14em; white-space:pre-line;
         line-height:1.2; text-align:center;
         color:#d9e4ee; text-shadow:0 1px 0 #26303b, 0 -1px 0 #0c1118, 0 3px 8px rgba(0,0,0,.85);
         transition:opacity .4s ease; will-change:transform,opacity; }
  .ins.ins-multi { font-size:21px; line-height:1.44; letter-spacing:.06em; }
  .ins.ins-multi::after { display:none; }
  .ins::after { content:""; position:absolute; left:-6%; right:-6%; top:48%; height:1px;
                background:linear-gradient(90deg,transparent,rgba(180,205,230,.35),transparent); }
  .dlg { position:absolute; left:50%; bottom:38px; transform:translateX(-50%);
         width:min(960px,92%); height:196px; display:none;
         background:linear-gradient(180deg,rgba(9,14,22,.90),rgba(9,13,20,.96));
         border:1px solid rgba(196,220,246,.34); border-radius:4px;
         box-shadow:0 18px 60px rgba(0,0,0,.55), inset 0 0 0 1px rgba(255,255,255,.04); }
  .dlg.show { display:block; animation:dlgIn .22s ease-out; }
  @keyframes dlgIn { from { opacity:0; transform:translateX(-50%) translateY(10px); }
                     to { opacity:1; transform:translateX(-50%) translateY(0); } }
  .dlg .edge { position:absolute; inset:6px; border:1px solid rgba(150,190,220,.12); pointer-events:none; }
  .portrait { position:absolute; left:-14px; bottom:0; width:186px; height:206px;
              display:flex; align-items:flex-end; justify-content:center; opacity:.94; }
  .portrait svg { width:100%; height:100%; filter:drop-shadow(0 0 16px rgba(180,225,255,.28));
                  animation:breathe 3.4s ease-in-out infinite; }
  /* 2D 半身像立绘：放大并裁切上半身以清晰展示面部神态 */
  .portrait.pic { left:-18px; bottom:0; width:236px; height:272px; opacity:1; overflow:hidden; pointer-events:none; }
  .portrait.pic img { position:absolute; left:50%; top:-4px; margin-left:-215px; width:430px; height:430px; max-width:none;
                      object-fit:contain; object-position:50% 0%;
                      filter:drop-shadow(0 6px 22px rgba(0,0,0,.55));
                      -webkit-mask-image:linear-gradient(to bottom,#000 0%,#000 84%,transparent 100%);
                      mask-image:linear-gradient(to bottom,#000 0%,#000 84%,transparent 100%); }
  .portrait.pic[data-portrait-crane] img { left:50%; top:12px; margin-left:-126px; width:340px; height:340px; }
  @keyframes breathe { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-5px); } }
  .nameplate { position:absolute; left:224px; top:-17px; min-width:180px;
               background:linear-gradient(90deg,#1b3a4c,#12222f); border:1px solid rgba(140,215,235,.55);
               border-radius:3px; padding:7px 16px; font-size:14px; letter-spacing:.24em; color:#d7f3ee;
               box-shadow:0 4px 14px rgba(0,0,0,.5); }
  .dlg .line { position:absolute; left:224px; right:26px; top:30px; bottom:44px;
               font-family:"STKaiti","KaiTi","Microsoft YaHei",serif; font-size:21px; line-height:1.62;
               letter-spacing:.06em; color:#eef3f9; text-shadow:0 2px 5px rgba(0,0,0,.6); overflow:hidden; }
  .caret { display:inline-block; color:#8fe3d0; animation:blink .8s steps(1) infinite; }
  @keyframes blink { 50% { opacity:0; } }
  .dlg .foot { position:absolute; left:224px; right:22px; bottom:12px; display:flex; justify-content:space-between;
               font-size:11px; color:#8ea4c0; letter-spacing:.06em; }
  .thoughtsub { position:absolute; left:50%; bottom:74px; transform:translateX(-50%); pointer-events:none;
                font-family:"STKaiti","KaiTi","Microsoft YaHei",serif; font-size:19px; letter-spacing:.14em;
                color:#d8f5ee; background:rgba(9,14,22,.74); border:1px solid rgba(130,220,200,.32);
                border-radius:6px; padding:8px 20px; text-shadow:0 2px 8px rgba(0,0,0,.85);
                opacity:0; transition:opacity .35s ease; z-index:20; white-space:nowrap; }
  .thoughtsub.show { opacity:1; }
  .deathpop { position:absolute; left:50%; top:18%; transform:translateX(-50%) scale(.92); pointer-events:none;
              font-family:"STKaiti","KaiTi","Microsoft YaHei",serif; font-size:24px; font-weight:700;
              letter-spacing:.36em; padding:10px 26px; border-radius:6px; color:#ffd6d6;
              background:rgba(124,18,20,.88); border:1px solid rgba(255,105,105,.74);
              box-shadow:0 8px 28px rgba(180,20,20,.55), inset 0 0 14px rgba(255,80,80,.18);
              text-shadow:0 2px 8px rgba(0,0,0,.85); opacity:0;
              transition:opacity .22s ease, transform .22s ease; z-index:30; white-space:nowrap; }
  .deathpop.show { opacity:1; transform:translateX(-50%) scale(1); }
  .dlg .counter { color:#9fd9c4; font-variant-numeric:tabular-nums; }
  .dlg .auto { color:#f0d79a; }
  .next { position:absolute; right:22px; bottom:32px; color:#9fe8d6; font-size:16px;
          animation:blink 1s steps(1) infinite; }
  .letterbox { position:absolute; inset:0; pointer-events:none; opacity:0; transition:opacity .25s; }
  .letterbox::before, .letterbox::after { content:""; position:absolute; left:0; right:0; height:8%;
                                          background:rgba(3,5,9,.92); }
  .letterbox::before { top:0; } .letterbox::after { bottom:0; }
  .letterbox.show { opacity:1; }
  .hud.cinematic .panel, .hud.cinematic .hints, .hud.cinematic .chip,
  .hud.cinematic .inscriptions, .hud.cinematic .rprompt, .hud.cinematic .pullprompt,
  .hud.cinematic .bgmbtn, .hud.cinematic .gatebanner { opacity:0; }
  .cinecap { position:absolute; left:50%; bottom:13%; transform:translateX(-50%); display:none;
             font-family:"STKaiti","KaiTi",serif; font-size:15px; letter-spacing:.3em; color:#c9d8e8; opacity:.82; }
  .cinecap.show { display:block; }
  .gatebanner { position:absolute; bottom:96px; left:50%; transform:translateX(-50%); display:none;
                font-family:"STKaiti","KaiTi",serif; font-size:22px; letter-spacing:.24em; color:#f0d79a;
                background:rgba(10,16,24,.74); border:1px solid rgba(240,215,154,.4); border-radius:6px;
                padding:8px 22px; text-shadow:0 2px 8px rgba(0,0,0,.7); }
  .gatebanner.show { display:block; animation:gateIn .6s ease-out; }
  @keyframes gateIn { from { opacity:0; transform:translateX(-50%) translateY(8px); }
                      to { opacity:1; transform:translateX(-50%) translateY(0); } }
  .bgmbtn { position:absolute; right:16px; bottom:16px; pointer-events:auto; cursor:pointer;
            font-size:11px; color:#c9d8e8; background:rgba(14,18,26,.8);
            border:1px solid rgba(150,180,210,.28); border-radius:16px; padding:5px 12px; }
  .bgmbtn:hover { border-color:rgba(160,220,235,.6); }
  .rprompt { position:absolute; bottom:150px; left:50%; transform:translateX(-50%); font-size:13px;
             color:#f0d79a; background:rgba(14,18,26,.8); border:1px solid rgba(240,215,154,.4);
             border-radius:8px; padding:7px 14px; display:none; }
  .rprompt.show { display:block; }
  .rprompt.after { bottom:118px; font-size:16px; padding:10px 20px; color:#fff3cf;
                   background:rgba(58,32,12,.92); border-color:#ffd27a;
                   box-shadow:0 0 20px rgba(255,190,90,.45); animation:rpromptPulse 1s ease-in-out infinite alternate; }
  @keyframes rpromptPulse { from { transform:translateX(-50%) scale(1); }
                            to { transform:translateX(-50%) scale(1.06); } }
  .pullprompt { position:absolute; bottom:150px; left:50%; transform:translateX(-50%); font-size:14px;
             color:#c2f2e2; background:rgba(12,28,30,.84); border:1px solid rgba(120,230,195,.52);
             border-radius:8px; padding:9px 18px; display:none; letter-spacing:.04em; }
  .pullprompt.show { display:block; }
  .freeze { position:absolute; inset:0; pointer-events:none; background:rgba(150,180,215,.10);
            opacity:0; transition:opacity .2s; }
  .freeze.show { opacity:1; }
  .flash { position:absolute; inset:0; background:#fff; pointer-events:none; opacity:0; }
  .vignette { position:absolute; inset:0; pointer-events:none; box-shadow:inset 0 0 160px rgba(180,30,30,.55); opacity:0; transition:opacity .2s; }
  .fade { position:absolute; inset:0; background:#05070b; pointer-events:none; opacity:0; }
  .ending { position:absolute; inset:0; display:none; align-items:center; justify-content:center; flex-direction:column;
            background:#05070b; color:#dce6f2; text-align:center; gap:14px; }
  .ending.show { display:flex; }
  .ending h2 { font-family:"STKaiti","KaiTi",serif; font-size:34px; margin:0; letter-spacing:.16em; font-weight:500; }
  .ending p { font-size:13px; color:#8ea4c0; margin:0; line-height:1.9; }
  .check { display:none; position:absolute; top:44px; left:50%; transform:translateX(-50%); width:min(700px,88%);
           max-height:80vh; overflow:auto; pointer-events:auto; }
  .check.show { display:block; }
  .check ol { margin:8px 0 0; padding-left:22px; line-height:1.85; font-size:12px; color:#c9d8ea; }
  .tune { display:none; position:absolute; bottom:56px; right:16px; width:288px; pointer-events:auto; }
  .tune.show { display:block; }
  .tune h4 { margin:0 0 9px; font-size:11px; letter-spacing:.12em; color:#8ea4c0; font-weight:600; }
  .row { margin-bottom:8px; }
  .row label { display:flex; justify-content:space-between; font-size:11px; color:#aabed7; margin-bottom:3px; }
  .row input { width:100%; accent-color:#6aa6ff; }
  .aimbtn { width:100%; margin-top:6px; background:#25334a; color:#e4edfa; border:1px solid #3d5372;
            border-radius:6px; padding:6px; font-size:11px; cursor:pointer; }
  .loglist { margin:6px 0 0; padding-left:16px; font-size:11px; color:#9fb3cd; line-height:1.6; }

  /* ---------- 第二关：Boss 血条 / 技能槽 / 警示 ---------- */
  .bossbar { position:absolute; left:50%; bottom:74px; transform:translateX(-50%);
             width:min(620px,72%); display:none; text-align:center; }
  .bossbar.show { display:block; animation:bossIn .5s ease-out; }
  @keyframes bossIn { from { opacity:0; transform:translateX(-50%) translateY(14px); }
                      to { opacity:1; transform:translateX(-50%) translateY(0); } }
  .bossbar .bname { font-family:"STKaiti","KaiTi",serif; font-size:16px; letter-spacing:.34em;
                    color:#f2d9c2; text-shadow:0 2px 10px rgba(0,0,0,.8); margin-bottom:6px; }
  .bossbar .bname .ph { font-size:10px; letter-spacing:.1em; color:#e08a5a; margin-left:8px; }
  .btrack { position:relative; height:10px; background:rgba(10,6,6,.78);
            border:1px solid rgba(210,140,110,.42); border-radius:3px; overflow:hidden; }
  .bfill { height:100%; width:100%; background:linear-gradient(90deg,#d9432f,#f0a35a); transition:width .12s linear; }
  .bfill.stagger { background:linear-gradient(90deg,#7f8ecf,#b9c6ff); }
  .bmark { position:absolute; top:-3px; left:60%; width:1px; height:16px; background:rgba(255,225,190,.55); }
  .fslot { position:absolute; left:16px; bottom:104px; display:none; align-items:center; gap:8px;
           background:rgba(10,24,26,.82); border:1px solid rgba(90,220,205,.5); border-radius:8px;
           padding:6px 12px; font-size:12px; color:#b9f2ea; letter-spacing:.16em; }
  .fslot.show { display:flex; }
  .fslot.lit { box-shadow:0 0 18px rgba(80,235,215,.55); border-color:rgba(120,255,235,.9); }
  .fslot kbd { background:rgba(80,235,215,.18); color:#d6fffa; }
  .fslot.lock { opacity:.42; }
  .pillars { position:absolute; right:16px; bottom:104px; display:none; gap:6px; }
  .pillars.show { display:flex; }
  .pillars i { width:9px; height:22px; border-radius:2px; background:rgba(90,190,225,.75);
               box-shadow:0 0 8px rgba(90,190,225,.6); }
  .pillars i.dead { background:rgba(70,80,90,.5); box-shadow:none; }

  /* ---------- 第三关：神之兵剧情标记 / 灵鹿 / 神 ---------- */
  .sslot { position:absolute; left:16px; bottom:150px; display:none; align-items:center; gap:8px;
           background:rgba(20,16,10,.82); border:1px solid rgba(240,215,154,.5); border-radius:8px;
           padding:6px 12px; font-size:12px; color:#f2e0b8; letter-spacing:.12em; }
  .sslot.show { display:flex; }
  /* §6.1 册子特写：第四句起镜头给 1.5s，密密横线 + 深浅不一的划痕 */
  .bookcloseup { position:absolute; left:50%; top:13%; transform:translateX(-50%) rotate(-3deg) scale(.93);
                 width:min(420px,52%); opacity:0; pointer-events:none;
                 transition:opacity .35s ease, transform .5s ease;
                 filter:drop-shadow(0 24px 50px rgba(0,0,0,.72)); }
  .bookcloseup.show { opacity:1; transform:translateX(-50%) rotate(-3deg) scale(1); }
  .bookcloseup svg { width:100%; height:auto; display:block; }
  /* §6.1 全程神只低头看册子：立绘下压、不看主角的脸。
     注：换 2D 立绘后不再画米黄色册子遮挡块（原来用 ::after 画一块册子挡在胸前，
     在 PNG 立绘上会变成一个突兀的米白长方形，已删）。 */
  .portrait.looking-down { opacity:1; }
  .portrait.looking-down svg { animation:none; transform:translateY(16px) rotate(4deg);
                               filter:drop-shadow(0 0 12px rgba(220,190,140,.30)); }
  .portrait.pic.looking-down img { transform:translateY(20px) rotate(4deg);
                                   filter:drop-shadow(0 0 14px rgba(220,190,140,.34)); }
  /* §6.2 战后神跪坐、册子掉在地上（同一张立绘下压收肩，不做第二套差分） */
  .portrait.kneeling svg { animation:none; transform:translateY(32px) scaleY(.86); }
  .portrait.pic.kneeling img { transform:translateY(40px) scaleY(.9); }
  .deer { position:absolute; right:16px; bottom:150px; display:none; gap:8px; }
  .deer.show { display:flex; }
  .deer i { width:12px; height:12px; border-radius:50%; background:rgba(210,180,120,.85);
            box-shadow:0 0 8px rgba(230,190,120,.55); }
  .deer i.dead { background:rgba(70,80,90,.5); box-shadow:none; }
  .wpick { position:absolute; left:50%; bottom:128px; transform:translateX(-50%); display:none;
           font-size:13px; color:#f0d79a; background:rgba(14,18,26,.8); border:1px solid rgba(240,215,154,.4);
           border-radius:8px; padding:7px 14px; }
  .wpick.show { display:block; }
  /* 第四关结局：炉倒 → 黑屏 → 标题《借灵》→ 致谢 → 三行名单（HUD 只渲染，不做时间线） */
  .ending4 { position:absolute; inset:0; display:none; pointer-events:none;
             background:rgba(3,5,9,1); color:#eef3f9;
             font-family:"STKaiti","KaiTi","Microsoft YaHei",serif;
             align-items:center; justify-content:center; flex-direction:column; }
  .ending4.show { display:flex; }
  .ending4 .title4 { font-size:52px; letter-spacing:.42em; font-weight:700; opacity:0;
                     text-shadow:0 4px 24px rgba(0,0,0,.9); transition:opacity .12s linear; }
  .ending4 .thanks4 { margin-top:30px; font-size:22px; letter-spacing:.16em; opacity:0;
                      text-align:center; color:#eef3f9; transition:opacity .4s ease; }
  .ending4 .credits4 { margin-top:38px; font-size:19px; letter-spacing:.24em; line-height:2.3;
                       text-align:center; color:#d7e2ef; }
  .ending4 .credits4 div { opacity:0; transition:opacity .35s ease; }
  .ending4 .anykey4 { position:absolute; bottom:9%; font-size:14px; letter-spacing:.28em;
                      color:#9fb3cd; opacity:0; transition:opacity .4s ease; }
`,
  r = [
    {
      key: `parry_window`,
      label: `化解窗口`,
      min: 0.12,
      max: 0.45,
      step: 0.01,
      format: (e) => `${e.toFixed(2)}s`,
    },
    {
      key: `telegraph_time`,
      label: `攻击预警`,
      min: 0.35,
      max: 0.8,
      step: 0.01,
      format: (e) => `${e.toFixed(2)}s`,
    },
    {
      key: `pull_angular_speed`,
      label: `牵引角速度`,
      min: 60,
      max: 600,
      step: 10,
      format: (e) => `${Math.round(e)}°/s`,
    },
    {
      key: `guard_reduce`,
      label: `全向格挡减伤`,
      min: 0,
      max: 0.9,
      step: 0.05,
      format: (e) => `${Math.round(e * 100)}%`,
    },
    {
      key: `player_move_speed`,
      label: `移动速度`,
      min: 2,
      max: 8,
      step: 0.1,
      format: (e) => `${e.toFixed(1)} m/s`,
    },
  ],
  i = [
    {
      key: `slash_parry_window`,
      label: `近身斩化解窗口`,
      min: 0.12,
      max: 0.45,
      step: 0.01,
      format: (e) => `${e.toFixed(2)}s`,
    },
    {
      key: `slash_warn`,
      label: `近身斩预警`,
      min: 0.35,
      max: 0.9,
      step: 0.01,
      format: (e) => `${e.toFixed(2)}s`,
    },
    {
      key: `boss_hp`,
      label: `狐白妖生命 · 可压到 0`,
      min: 0,
      max: 600,
      step: 10,
      format: (e) => `${Math.round(e)}`,
    },
    {
      key: `fireball_damage`,
      label: `火球伤害`,
      min: 0,
      max: 30,
      step: 1,
      format: (e) => `${Math.round(e)}`,
    },
    {
      key: `pull_angular_speed`,
      label: `牵引角速度`,
      min: 60,
      max: 600,
      step: 10,
      format: (e) => `${Math.round(e)}°/s`,
    },
    {
      key: `player_move_speed`,
      label: `移动速度`,
      min: 2,
      max: 8,
      step: 0.1,
      format: (e) => `${e.toFixed(1)} m/s`,
    },
  ],
  a = [
    {
      key: `parry_window`,
      label: `化解窗口`,
      min: 0.12,
      max: 0.45,
      step: 0.01,
      format: (e) => `${e.toFixed(2)}s`,
    },
    {
      key: `charge_arc_max`,
      label: `蓄力扇最大角`,
      min: 90,
      max: 180,
      step: 5,
      format: (e) => `${Math.round(e)}°`,
    },
    {
      key: `boss_hp`,
      label: `神生命 · 可压到 0`,
      min: 0,
      max: 600,
      step: 10,
      format: (e) => `${Math.round(e)}`,
    },
    {
      key: `deer_damage`,
      label: `灵鹿伤害`,
      min: 0,
      max: 30,
      step: 1,
      format: (e) => `${Math.round(e)}`,
    },
    {
      key: `guard_reduce`,
      label: `全向格挡减伤`,
      min: 0,
      max: 0.9,
      step: 0.05,
      format: (e) => `${Math.round(e * 100)}%`,
    },
    {
      key: `player_move_speed`,
      label: `移动速度`,
      min: 2,
      max: 8,
      step: 0.1,
      format: (e) => `${e.toFixed(1)} m/s`,
    },
  ],
  o = [
    {
      key: `parry_window`,
      label: `化解窗口`,
      min: 0.12,
      max: 0.45,
      step: 0.01,
      format: (e) => `${e.toFixed(2)}s`,
    },
    {
      key: `boss_hp`,
      label: `仙生命 · 可压到 0`,
      min: 0,
      max: 900,
      step: 20,
      format: (e) => `${Math.round(e)}`,
    },
    {
      key: `qilin_hp`,
      label: `麒麟生命`,
      min: 1,
      max: 60,
      step: 1,
      format: (e) => `${Math.round(e)}`,
    },
    {
      key: `qilin_warn`,
      label: `麒麟冲撞预警`,
      min: 0.2,
      max: 1.2,
      step: 0.05,
      format: (e) => `${e.toFixed(2)}s`,
    },
    {
      key: `summon_count`,
      label: `召唤数量`,
      min: 1,
      max: 12,
      step: 1,
      format: (e) => `${Math.round(e)} 只`,
    },
    {
      key: `fan_damage`,
      label: `三向火球伤害`,
      min: 0,
      max: 30,
      step: 1,
      format: (e) => `${Math.round(e)}`,
    },
    {
      key: `guard_reduce`,
      label: `全向格挡减伤`,
      min: 0,
      max: 0.9,
      step: 0.05,
      format: (e) => `${Math.round(e * 100)}%`,
    },
    {
      key: `player_move_speed`,
      label: `移动速度`,
      min: 2,
      max: 8,
      step: 0.1,
      format: (e) => `${e.toFixed(1)} m/s`,
    },
  ],
  ee = `
  <svg viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="swSkin" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#f6e8dd"/><stop offset="1" stop-color="#d8bcae"/>
      </linearGradient>
      <linearGradient id="swHat" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#e3d3a8"/><stop offset="1" stop-color="#b09f74"/>
      </linearGradient>
    </defs>
    <!-- 斗笠 -->
    <path d="M18 76 C34 34 146 34 162 76 C126 88 54 88 18 76 Z" fill="url(#swHat)" stroke="#8d7f5c" stroke-width="1.2"/>
    <path d="M18 76 C54 88 126 88 162 76 L160 84 C124 96 56 96 20 84 Z" fill="#a3926a" stroke="none"/>
    <!-- 脸 -->
    <path d="M64 80 C66 96 74 106 90 112 C106 106 114 96 116 80 Z" fill="url(#swSkin)" stroke="#b79b8c" stroke-width="1"/>
    <!-- 眼（青色瞳，与灵火同色） -->
    <path d="M70 92 C75 89 81 89 85 92" fill="none" stroke="#243036" stroke-width="2" stroke-linecap="round"/>
    <path d="M95 92 C99 89 105 89 110 92" fill="none" stroke="#243036" stroke-width="2" stroke-linecap="round"/>
    <circle cx="78" cy="95" r="2.2" fill="#2fbfae"/>
    <circle cx="102" cy="95" r="2.2" fill="#2fbfae"/>
    <path d="M86 104 C89 106 91 106 94 104" fill="none" stroke="#b0716a" stroke-width="1.6" stroke-linecap="round"/>
    <!-- 青衫肩 -->
    <path d="M34 196 C38 152 58 122 90 116 C122 122 142 152 146 196 Z" fill="#20403f" stroke="#2c5c58" stroke-width="1.2"/>
    <path d="M90 116 C76 128 70 158 68 196 L34 196 C38 152 58 122 90 116 Z" fill="#2b5551"/>
    <!-- 交领 -->
    <path d="M78 120 L90 140 L102 120 L96 116 L90 128 L84 116 Z" fill="#d9e6e2" stroke="none"/>
    <!-- 背后的刀 -->
    <path d="M124 138 L178 62 L172 57 L118 132 Z" fill="#dbe8ee" stroke="#a9c1cb" stroke-width="1"/>
    <path d="M118 132 L124 138 L112 152 L106 146 Z" fill="#5c4a35" stroke="none"/>
  </svg>`,
  te = `
  <svg viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs><linearGradient id="craneG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f4fbff"/><stop offset="1" stop-color="#9fc6d8"/>
    </linearGradient></defs>
    <g fill="url(#craneG)" stroke="#d8eef8" stroke-width="1.1" stroke-linejoin="round">
      <path d="M118 132 C142 120 156 108 166 92 C160 116 148 132 128 142 Z" opacity=".8"/>
      <path d="M62 128 C58 104 74 88 98 88 C122 88 138 104 132 130 C128 150 108 160 88 156 C72 152 64 142 62 128 Z"/>
      <path d="M82 104 C96 92 118 96 130 112 C118 108 106 112 96 122 C90 128 84 122 82 104 Z" opacity=".78"/>
      <path d="M72 108 C62 92 62 70 70 52 C76 38 84 30 92 28 L98 34 C90 38 82 48 78 62 C72 80 74 94 82 106 Z"/>
      <path d="M88 24 C96 18 108 20 112 28 C115 34 110 40 102 40 C94 40 86 34 88 24 Z"/>
      <path d="M110 28 L142 34 L110 36 Z" fill="#e8b96a" stroke="#e8b96a"/>
      <path d="M84 154 L80 186 M80 186 L66 192 M100 154 L104 186 M104 186 L118 192"
            fill="none" stroke="#cfe4f0" stroke-width="2.4"/>
    </g>
    <circle cx="103" cy="29" r="1.8" fill="#20303c"/>
  </svg>`,
  s = `
  <svg viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs><linearGradient id="foxG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fbfdff"/><stop offset="1" stop-color="#c8d6e2"/>
    </linearGradient></defs>
    <g fill="url(#foxG)" stroke="#dbe7f2" stroke-width="1.1" stroke-linejoin="round">
      <!-- 披狐皮的肩 -->
      <path d="M46 196 C48 160 66 140 92 140 C118 140 136 160 138 196 Z" opacity=".92"/>
      <path d="M92 140 C74 148 62 166 58 196 L46 196 C48 160 66 140 92 140 Z" opacity=".55"/>
      <!-- 头 -->
      <path d="M90 58 C112 58 126 76 126 96 C126 118 110 134 90 134 C70 134 54 118 54 96 C54 76 68 58 90 58 Z"/>
      <!-- 耳 -->
      <path d="M60 66 L54 30 L82 52 Z"/><path d="M120 66 L126 30 L98 52 Z"/>
      <!-- 吻 -->
      <path d="M76 104 C84 96 96 96 104 104 C104 118 96 126 90 126 C84 126 76 118 76 104 Z" opacity=".9"/>
      <!-- 眼 -->
      <circle cx="76" cy="92" r="3.4" fill="#1d2a33" stroke="none"/>
      <circle cx="104" cy="92" r="3.4" fill="#1d2a33" stroke="none"/>
    </g>
    <!-- 尾 -->
    <path d="M138 176 C160 170 172 158 176 140 C168 166 152 184 130 190 Z" fill="#eef4fa" opacity=".8"/>
  </svg>`,
  c = `
  <svg viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="immSkin" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#f0e6d2"/><stop offset="1" stop-color="#cbb596"/>
      </linearGradient>
      <linearGradient id="immRobe" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#e8dcc0"/><stop offset="1" stop-color="#b9a67e"/>
      </linearGradient>
    </defs>
    <!-- 仙翁白发与髻 -->
    <path d="M90 44 C64 44 46 60 42 82 C40 94 46 104 58 108 C70 112 110 112 122 108 C134 104 140 94 138 82 C134 60 116 44 90 44 Z" fill="#f4f1ea"/>
    <path d="M90 30 C84 16 70 12 62 20 C70 14 82 14 90 26 Z" fill="#efe9dc"/>
    <circle cx="90" cy="26" r="7" fill="#e6dfd0"/>
    <!-- 脸 -->
    <path d="M90 58 C104 58 116 70 116 88 C116 106 104 120 90 120 C76 120 64 106 64 88 C64 70 76 58 90 58 Z" fill="url(#immSkin)" stroke="#c3a983" stroke-width="1"/>
    <!-- 长眉与眼 -->
    <path d="M66 82 C72 76 80 76 86 80" fill="none" stroke="#e8e2d6" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M94 80 C100 76 108 76 114 82" fill="none" stroke="#e8e2d6" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M72 92 C76 89 82 89 85 92" fill="none" stroke="#3a322a" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M95 92 C98 89 104 89 108 92" fill="none" stroke="#3a322a" stroke-width="1.8" stroke-linecap="round"/>
    <!-- 长须 -->
    <path d="M80 106 C76 116 76 126 78 136" fill="none" stroke="#efe9dc" stroke-width="2"/>
    <path d="M100 106 C104 116 104 126 102 136" fill="none" stroke="#efe9dc" stroke-width="2"/>
    <path d="M90 108 C90 118 90 130 90 140" fill="none" stroke="#e9e2d4" stroke-width="1.6"/>
    <!-- 仙袍 -->
    <path d="M44 200 C46 164 64 138 90 134 C116 138 134 164 136 200 Z" fill="url(#immRobe)" stroke="#a8946c" stroke-width="1.2"/>
    <path d="M90 134 C76 146 68 168 66 200 L44 200 C46 164 64 138 90 134 Z" fill="#cbb98e"/>
    <path d="M78 138 L90 158 L102 138 L97 132 L90 144 L83 132 Z" fill="#f2ecdb"/>
    <!-- 袖中持册 -->
    <path d="M120 150 L150 148 L148 176 L122 178 Z" fill="#e2d7bc" stroke="#a8946c" stroke-width="1"/>
  </svg>`,
  l = {
    name: `parryloop/level-hud`,
    inject: [`gameHost`],
    apply(l) {
      let u = l.gameHost,
        d = u?.uiRoot;
      if (d === void 0) return;
      let f = u?.presentationPort ?? u?.port,
        ne = (() => {
          try {
            let e = new URLSearchParams(location.search).get(`chapter`);
            return e === `1`
              ? 1
              : e === `2`
                ? 2
                : e === `3`
                  ? 3
                  : e === `4`
                    ? 4
                    : 0;
          } catch {
            return 0;
          }
        })(),
        p = document.createElement(`div`);
      p.className = `hud`;
      let m = document.createElement(`style`);
      (m.textContent = n), p.append(m);
      let h = (e) =>
        `<div class="row" data-set=""><label>${e.label} <span data-v="${e.key}">—</span></label><input type="range" min="${e.min}" max="${e.max}" step="${e.step}" data-k="${e.key}"></div>`;
      p.insertAdjacentHTML(
        `beforeend`,
        `
      <div class="panel left">
        <div class="stage" data-stage>S0 · 家门前</div>
        <div class="label">生命</div>
        <div class="track"><div class="fill" data-hp></div></div>
        <div class="value"><span data-hp-text>100 / 100</span> · <span data-x>2</span> / <span data-xmax>120</span> m</div>
        <div class="progress"><div data-progress></div></div>
        <div class="value" data-diff>宽容档 · 标准数值</div>
      </div>
      <div class="panel right">
        <div><b data-status>沿着青石板往前走</b></div>
        <div class="teach" data-teach>移动 · 垫步</div>
        <div class="counts" data-counts>化解 0 · 牵引 0 · 相撞 0 · 死亡 0</div>
        <ul class="loglist" data-log></ul>
      </div>
      <div class="inscriptions" data-ins></div>
      <div class="chip">垫步 <kbd>Space</kbd> <b data-dodge>就绪</b> · 连段 <b data-combo>0</b>
        <span data-gstack class="gstack"></span></div>
      <div class="hints"><kbd>WASD</kbd> 行走 · <kbd>空格</kbd> 垫步 · <kbd>左键</kbd> 三段挥刀 · <kbd>E</kbd> 全向格挡 / 出招瞬间化解 / 时停里再按 E 确认牵引 · <kbd>R</kbd> 交谈 · <kbd>F1</kbd> 验收 · <kbd>F2</kbd> 调参</div>
      <div class="thoughtsub" data-thoughtsub>（若以狐火，当能破此门。）</div>
      <div class="deathpop" data-deathpop>殒　命</div>
      <div class="rprompt" data-rprompt>按 <kbd>R</kbd> 与白鹤交谈</div>
      <div class="pullprompt" data-pullprompt>时停 · 移动光标选落点，按 <kbd>E</kbd> 确认牵引</div>
      <div class="letterbox" data-letterbox></div>
      <div class="cinecap" data-cinecap>背 影 · 一 步</div>
      <div class="gatebanner" data-gatebanner>前 往 下 一 关</div>
      <div class="bossbar" data-bossbar>
        <div class="bname"><span data-bname>狐 白 妖</span><span class="ph" data-bphase></span></div>
        <div class="btrack"><div class="bfill" data-bfill></div><i class="bmark" data-bmark></i></div>
      </div>
      <div class="fslot" data-fslot><kbd>F</kbd><span>灵火</span></div>
      <div class="pillars" data-pillars></div>
      <div class="sslot" data-sslot><span>神之兵 · 已取（长按左键蓄力横扫）</span></div>
      <div class="deer" data-deer></div>
      <div class="wpick" data-wpick><kbd>R</kbd>　取兵器</div>
      <div class="bookcloseup" data-bookcloseup>${t}</div>
      <div class="dlg" data-dlg>
        <div class="edge"></div>
        <div class="portrait" data-portrait>${te}</div>
        <div class="portrait" data-portrait-fox style="display:none">${s}</div>
        <div class="portrait" data-portrait-immortal style="display:none">${c}</div>
        <div class="portrait pic" data-portrait-senior style="display:none"><img data-img-senior alt="神"></div>
        <div class="portrait pic" data-portrait-elder style="display:none"><img data-img-elder alt="仙"></div>
        <div class="portrait pic" data-portrait-girl style="display:none"><img data-img-girl alt="主角"></div>
        <div class="portrait pic" data-portrait-crane style="display:none"><img data-img-crane alt="白鹤使者"></div>
        <div class="portrait pic" data-portrait-foxpic style="display:none"><img data-img-fox alt="狐白妖"></div>
        <div class="nameplate" data-nameplate>白 鹤 使 者</div>
        <div class="line"><span data-line></span><span class="caret" data-caret>▍</span></div>
        <div class="next" data-next>▼</div>
        <div class="foot"><span data-dlgtip>左键 / 空格 继续 · 打字中先补全本句</span>
          <span><span class="auto" data-auto>AUTO</span> · <span class="counter" data-counter>01 / 08</span></span></div>
      </div>
      <button class="bgmbtn" data-bgmbtn>BGM 开</button>
      <div class="freeze" data-freeze></div>
      <div class="flash" data-flash></div>
      <div class="vignette" data-vignette></div>
      <div class="fade" data-fade></div>
      <div class="ending" data-ending>
        <h2 data-endh2>第二关 · 灵狐岭</h2>
        <p data-endp>本关不实现第二关内容，只保留切场接口与关卡索引。<br>对话、伏笔与「前往下一关」的因果链已完整走通。</p>
      </div>
      <div class="ending4" data-ending4>
        <div class="title4" data-title></div>
        <div class="thanks4" data-thanks></div>
        <div class="credits4" data-credit-lines></div>
        <div class="anykey4" data-anykey style="display:none"></div>
      </div>
      <div class="panel check" data-check><div class="label">验收标准（关卡设计文档 §10）</div><ol data-checklist></ol></div>
      <div class="panel tune" data-tune>
        <h4 data-tunetitle>运行时调参 · 改数不重启</h4>
        <div data-sliders-l1>${r.map(h).join(``)}</div>
        <div data-sliders-l2 style="display:none">${i.map(h).join(``)}</div>
        <div data-sliders-l3 style="display:none">${a.map(h).join(``)}</div>
        <div data-sliders-l4 style="display:none">${o.map(h).join(``)}</div>
        <button class="aimbtn" data-aim>瞄准模式：自由光标（点击才转向）</button>
      </div>
    `,
      ),
        d.append(p);
      let g = (e) => p.querySelector(e),
        re = g(`[data-hp]`),
        ie = g(`[data-hp-text]`),
        ae = g(`[data-x]`),
        oe = g(`[data-xmax]`),
        se = g(`[data-progress]`),
        ce = g(`[data-diff]`),
        le = g(`[data-stage]`),
        ue = g(`[data-status]`),
        de = g(`[data-teach]`),
        fe = g(`[data-counts]`),
        pe = g(`[data-log]`),
        me = g(`[data-dodge]`),
        he = g(`[data-combo]`),
        ge = g(`[data-gstack]`),
        _e = g(`[data-ins]`),
        ve = g(`[data-dlg]`),
        ye = g(`[data-line]`),
        be = g(`[data-caret]`),
        xe = g(`[data-next]`),
        Se = g(`[data-counter]`),
        Ce = g(`[data-dlgtip]`),
        we = g(`[data-auto]`),
        _ = g(`[data-nameplate]`),
        v = g(`[data-portrait]`),
        y = g(`[data-portrait-fox]`),
        Te = g(`[data-letterbox]`),
        Ee = g(`[data-cinecap]`),
        De = g(`[data-gatebanner]`),
        Oe = g(`[data-bgmbtn]`),
        b = g(`[data-rprompt]`),
        __thoughtEl = g(`[data-thoughtsub]`),
        __deathEl = g(`[data-deathpop]`),
        ke = g(`[data-pullprompt]`),
        Ae = g(`[data-freeze]`),
        je = g(`[data-flash]`),
        Me = g(`[data-vignette]`),
        Ne = g(`[data-fade]`),
        Pe = g(`[data-ending]`),
        x = g(`[data-endh2]`),
        S = g(`[data-endp]`),
        Fe = g(`[data-check]`),
        Ie = g(`[data-checklist]`),
        Le = g(`[data-tune]`),
        Re = g(`[data-tunetitle]`),
        ze = g(`[data-sliders-l1]`),
        Be = g(`[data-sliders-l2]`),
        Ve = g(`[data-sliders-l3]`),
        He = g(`[data-sliders-l4]`),
        Ue = g(`[data-ending4]`),
        We = g(`[data-title]`),
        Ge = g(`[data-thanks]`),
        C = g(`[data-credit-lines]`),
        Ke = g(`[data-anykey]`),
        qe = g(`[data-aim]`),
        Je = g(`[data-bossbar]`),
        Ye = g(`[data-bname]`),
        Xe = g(`[data-bphase]`),
        Ze = g(`[data-bfill]`),
        Qe = g(`[data-bmark]`),
        w = g(`[data-fslot]`),
        $e = g(`[data-pillars]`),
        T = g(`[data-sslot]`),
        et = g(`[data-bookcloseup]`),
        E = g(`[data-deer]`),
        tt = g(`[data-wpick]`),
        D = g(`[data-portrait-immortal]`),
        O = g(`[data-portrait-senior]`),
        k = g(`[data-portrait-girl]`),
        nt = g(`[data-img-senior]`),
        rt = g(`[data-img-girl]`),
        A = g(`[data-portrait-elder]`),
        it = g(`[data-img-elder]`),
        j = g(`[data-portrait-crane]`),
        M = g(`[data-portrait-foxpic]`),
        at = g(`[data-img-crane]`),
        ot = g(`[data-img-fox]`),
        st = {
          senior: [`calm`, `pity`, `cunning`, `annoyed`, `sad`, `sigh`],
          girl: [`shock`, `calm`, `annoyed`, `angry`],
          crane: [`calm`, `annoyed`, `cunning`, `pity`],
          fox: [`calm`, `sad`, `sigh`],
          elder: [
            `calm`,
            `shock`,
            `pity`,
            `annoyed`,
            `angry`,
            `sad`,
            `sigh`,
            `cunning`,
            `regret`,
          ],
        },
        N = (e, t, n) => {
          let r = `${t}_${(st[t] ?? []).includes(n) ? n : `calm`}`;
          e.dataset.src !== r &&
            ((e.dataset.src = r),
            (e.src = new URL(`./portraits/${r}.png`, F.baseURI).href));
        },
        P = new Map(),
        F = d.ownerDocument ?? document,
        I = () => {
          let e = u?.canvas;
          if (e !== void 0 && typeof e.getBoundingClientRect == `function`)
            return e;
          let t = d.querySelector?.(`canvas`);
          if (t instanceof HTMLCanvasElement) return t;
          let n = F.querySelector(`canvas`);
          return n instanceof HTMLCanvasElement ? n : void 0;
        },
        L = { w: 0, h: 0, left: 0, top: 0, offX: 0, offY: 0, dpr: 1 },
        ct = ``,
        R = (t = !1) => {
          let n = I(),
            r = n?.getBoundingClientRect(),
            i = p.getBoundingClientRect();
          (L.w = Math.max(1, r?.width || window.innerWidth || 1)),
            (L.h = Math.max(1, r?.height || window.innerHeight || 1)),
            (L.left = r?.left ?? 0),
            (L.top = r?.top ?? 0),
            (L.offX = L.left - (i.left || 0)),
            (L.offY = L.top - (i.top || 0)),
            (L.dpr =
              n && n.width > 0
                ? n.width / Math.max(1, L.w)
                : window.devicePixelRatio || 1);
          let a = [L.w, L.h, L.left, L.top, L.offX, L.offY, L.dpr]
            .map((e) => e.toFixed(2))
            .join(`/`);
          (t || a !== ct) &&
            ((ct = a),
            f?.postMessage({
              channel: e,
              kind: `viewport`,
              width: L.w,
              height: L.h,
              offsetX: L.offX,
              offsetY: L.offY,
              dpr: L.dpr,
            }),
            (_e.style.transform = `translate(${L.offX}px, ${L.offY}px)`));
        },
        z = (t) => {
          f?.postMessage({
            channel: e,
            kind: `pointer`,
            x: t.clientX - L.left,
            y: t.clientY - L.top,
          });
        },
        B = () => R(!0);
      R(!0),
        window.addEventListener(`resize`, B),
        window.visualViewport?.addEventListener(`resize`, B),
        F.addEventListener(`pointermove`, z, { capture: !0 }),
        F.addEventListener(`pointerdown`, z, { capture: !0 });
      let lt =
          typeof ResizeObserver > `u` ? void 0 : new ResizeObserver(() => R()),
        ut = I();
      lt !== void 0 && ut !== void 0 && lt.observe(ut);
      let dt = ``,
        ft = ``,
        pt = !1,
        mt = ``,
        ht = !1,
        V = `free`,
        H = `level1`,
        gt = `none`,
        _t,
        U = (t, n) => {
          for (let r of t) {
            let t = n.querySelector(`[data-k="${r.key}"]`),
              i = n.querySelector(`[data-v="${r.key}"]`);
            t !== null &&
              i !== null &&
              t.addEventListener(`input`, () => {
                let n = Number(t.value);
                (i.textContent = r.format(n)),
                  f?.postMessage({
                    channel: e,
                    kind: `tune`,
                    tunables: { [r.key]: n },
                  });
              });
          }
        };
      U(r, ze),
        U(i, Be),
        U(a, Ve),
        U(o, He),
        qe.addEventListener(`click`, () => {
          (V = V === `free` ? `follow` : `free`),
            (qe.textContent =
              V === `free`
                ? `瞄准模式：自由光标（点击才转向）`
                : `瞄准模式：始终朝向光标（文档 §3.1）`),
            f?.postMessage({ channel: e, kind: `aim`, aimMode: V });
        });
      let vt = (t) => {
        t.code === `F1` && (t.preventDefault(), Fe.classList.toggle(`show`)),
          t.code === `F2` && (t.preventDefault(), Le.classList.toggle(`show`)),
          gt === `title` && f?.postMessage({ channel: e, kind: `ending-skip` });
      };
      window.addEventListener(`keydown`, vt);
      let yt = (e) =>
          e === `level2`
            ? `./bgm2.m4a`
            : e === `level3`
              ? `./bgm3.mp3`
              : e === `level4`
                ? `./bgm4.mp3`
                : `./bgm.m4a`,
        bt = (() => {
          try {
            let e = new URLSearchParams(location.search).get(`chapter`);
            return e === `2`
              ? `level2`
              : e === `3`
                ? `level3`
                : e === `4`
                  ? `level4`
                  : `level1`;
          } catch {
            return `level1`;
          }
        })(),
        W = new Audio(),
        G = bt;
      (W.src = new URL(yt(G), F.baseURI).href),
        (W.loop = !0),
        (W.volume = 0.38),
        (W.preload = `auto`);
      let K = !0,
        q = !1,
        __vAudio = new Audio(),
        __iAudio = new Audio(),
        __curVK = ``,
        __pendVK = ``,
        __l3IntroDone = !1,
        __l3IntroPend = !1,
        __l3IntroUntil = 0,
        __l4FurnaceDone = !1,
        __l4FurnacePend = !1,
        __l4FurnaceUntil = 0,
        __lastDeaths = null,
        __deathUntil = 0,
        __vLoading = ``,
        __lastVS = ``,
        __parryVoiceBusy = (globalThis.__parryVoiceBusy = (k) =>
          !!K &&
          __curVK === k &&
          !__pendVK &&
          !__vAudio.error &&
          !__vAudio.ended &&
          (__vLoading === k || !__vAudio.paused)),
        __sendVS = () => {
          let b = __parryVoiceBusy(__curVK),
            sig = __curVK + `|` + (b ? 1 : 0);
          sig !== __lastVS &&
            ((__lastVS = sig),
            f?.postMessage({
              channel: e,
              kind: `voice-state`,
              key: __curVK,
              busy: b,
            }));
        },
        __stopVoice = () => {
          (__curVK = ``), (__pendVK = ``), (__vLoading = ``), __vAudio.pause();
          try {
            __vAudio.currentTime = 0;
          } catch {}
          __sendVS();
        },
        __playVoice = (k) => {
          if (!k || k === __curVK) return;
          (__curVK = k),
            (__pendVK = ``),
            (__vLoading = k),
            (__vAudio.src = new URL(`./voices/${k}.mp3`, F.baseURI).href),
            (__vAudio.volume = 0.94),
            (__vAudio.muted = !K),
            __sendVS();
          let p = __vAudio.play();
          p &&
            typeof p.catch == `function` &&
            p.catch(() => {
              (__pendVK = k), (__vLoading = ``), __sendVS();
            });
        };
      for (let ev of [`playing`, `ended`, `pause`, `error`])
        __vAudio.addEventListener(ev, () => {
          (__vLoading = ``), __sendVS();
        });
      let __vsDummy = 0,
        J = () => {
          Oe.textContent = q
            ? `BGM 不可用`
            : K
              ? `BGM 开 · M 静音`
              : `BGM 关 · M 开`;
        },
        xt = !1,
        Y = () => {
          if (!xt && K) {
            if (__pendVK) {
              let k = __pendVK;
              (__pendVK = ``), (__vAudio.muted = !K);
              let p = __vAudio.play();
              p &&
                typeof p.catch == `function` &&
                p.catch(() => {
                  __pendVK = k;
                });
            }
            if (__l3IntroPend) {
              (__l3IntroPend = !1), (__iAudio.muted = !K);
              let p = __iAudio.play();
              p &&
                typeof p.catch == `function` &&
                p.catch(() => {
                  __l3IntroPend = !0;
                }),
                (__l3IntroUntil = Math.max(
                  __l3IntroUntil,
                  performance.now() + 2800,
                ));
            }
            if (__l4FurnacePend) {
              (__l4FurnacePend = !1), (__iAudio.muted = !K);
              let p = __iAudio.play();
              p &&
                typeof p.catch == `function` &&
                p.catch(() => {
                  __l4FurnacePend = !0;
                }),
                (__l4FurnaceUntil = Math.max(
                  __l4FurnaceUntil,
                  performance.now() + 3700,
                ));
            }
          }
          if (xt || !K || q || !W.paused) return;
          let e = W.play();
          e && typeof e.catch == `function` && e.catch(() => {});
        },
        St = (e) => {
          e !== G &&
            ((G = e),
            (q = !1),
            (W.src = new URL(yt(e), F.baseURI).href),
            W.load(),
            Y(),
            J());
        },
        Ct = () => {
          q ||
            xt ||
            ((K = !K),
            (W.muted = !K),
            (__vAudio.muted = !K),
            (__iAudio.muted = !K),
            K && Y(),
            J());
        };
      W.addEventListener(`error`, () => {
        (q = !0), J();
      }),
        Oe.addEventListener(`click`, Ct),
        F.addEventListener(`pointerdown`, Y, { capture: !0 });
      let wt = (e) => {
        e.code === `KeyM` && Ct(), Y();
      };
      window.addEventListener(`keydown`, wt),
        J(),
        (window.__parryBgm = () => ({
          on: K,
          broken: q,
          paused: W.paused,
          src: W.currentSrc,
          chapter: G,
          volume: W.volume,
          codec: W.canPlayType(`audio/mp4; codecs="opus"`),
        }));
      let Tt = {
          parry: { file: `./sfx_parry.wav`, volume: 0.55 },
          pull: { file: `./sfx_pull.wav`, volume: 0.5 },
          swing: { file: `./sfx_pull.wav`, volume: 0.62 },
          hit: { file: `./sfx_hit.wav`, volume: 0.72 },
          hurt: { file: `./sfx_hurt.wav`, volume: 0.6 },
          guard: { file: `./sfx_parry.wav`, volume: 0.55 },
          boss: { file: `./sfx_boss.wav`, volume: 0.5 },
          fireball: { file: `./sfx_fireball.wav`, volume: 0.46 },
          melee: { file: `./sfx_melee.wav`, volume: 0.58 },
          immortalSummon: { file: `./sfx_immortal_summon.wav`, volume: 0.62 },
          immortalSlash: { file: `./sfx_immortal_slash.wav`, volume: 0.64 },
        },
        X = {
          parry: [],
          pull: [],
          swing: [],
          hit: [],
          hurt: [],
          guard: [],
          boss: [],
          fireball: [],
          melee: [],
          immortalSummon: [],
          immortalSlash: [],
        },
        Et = {
          parry: !1,
          pull: !1,
          swing: !1,
          hit: !1,
          hurt: !1,
          guard: !1,
          boss: !1,
          fireball: !1,
          melee: !1,
          immortalSummon: !1,
          immortalSlash: !1,
        },
        Z = {
          parry: 0,
          pull: 0,
          swing: 0,
          hit: 0,
          hurt: 0,
          guard: 0,
          boss: 0,
          fireball: 0,
          melee: 0,
          immortalSummon: 0,
          immortalSlash: 0,
        },
        Dt = !1,
        Q = (e) => {
          if (!K || Et[e]) return;
          let t = Tt[e],
            n = X[e].find((e) => e.paused);
          n === void 0 &&
            ((n = new Audio()),
            (n.src = new URL(t.file, F.baseURI).href),
            (n.preload = `auto`),
            n.addEventListener(`error`, () => {
              Et[e] = !0;
            }),
            X[e].push(n)),
            (n.volume = t.volume),
            (n.currentTime = 0);
          let r = n.play();
          r && typeof r.catch == `function` && r.catch(() => {});
        };
      window.__parrySfx = () => ({
        counts: { ...Z },
        broken: { ...Et },
        pool: Object.fromEntries(Object.keys(X).map((e) => [e, X[e].length])),
        play: (e) => Q(e),
      });
      let Ot = ``,
        kt = ``,
        At = ne,
        jt = 0,
        $ = 0,
        Mt = !1,
        Nt = (t) => {
          if (At === 0 || Mt) return;
          if (
            (t === `level2`
              ? 2
              : t === `level3`
                ? 3
                : t === `level4`
                  ? 4
                  : 1) === At
          ) {
            (Mt = !0), ($ = 0);
            return;
          }
          let n = performance.now();
          $ === 0 && ($ = n + 3e4),
            n > $
              ? ($ = 0)
              : ((jt += 1),
                jt % 6 == 1 &&
                  f?.postMessage({
                    channel: e,
                    kind: `chapter-jump`,
                    chapter: At,
                  }));
        },
        Pt = (e) => {
          let t = e.ending,
            n = H === `level4` && t !== void 0 && t.phase !== `none`;
          if ((Ue.classList.toggle(`show`, n), !n)) {
            (We.style.opacity = `0`),
              (Ge.style.opacity = `0`),
              (C.innerHTML = ``),
              (Ke.style.opacity = `0`);
            return;
          }
          let r = Math.max(0, Math.min(1, t.bgmFade ?? 0));
          Ue.style.background = `rgba(3,5,9,${r})`;
          let i =
              t.phase === `title` ||
              t.phase === `thanks` ||
              t.phase === `credits` ||
              t.phase === `done`,
            a = t.phase === `title` ? Math.min(1, t.t / 1.2) : 1;
          (We.textContent = t.titleText ?? `借灵`),
            (We.style.opacity = String(i ? a : 0)),
            (Ge.textContent = t.thanksText ?? `谢谢你玩我们的游戏`),
            (Ge.style.opacity =
              t.phase === `thanks` ? String(Math.min(1, t.t / 0.4)) : `0`);
          let o = t.phase === `credits` || t.phase === `done`,
            ee = t.creditText ?? [];
          if (o) {
            C.children.length !== ee.length &&
              (C.innerHTML = ee.map((e) => `<div>${e}</div>`).join(``));
            for (let e = 0; e < C.children.length; e += 1) {
              let n =
                t.phase === `done`
                  ? 1
                  : Math.max(0, Math.min(1, (t.t - e * 0.4) / 0.4));
              C.children[e].style.opacity = String(n);
            }
          } else C.innerHTML = ``;
          Ke.style.opacity = `0`;
        },
        Ft = (t) => {
          let n = t.data;
          if (n?.channel !== e) return;
          if (n.kind === `chapter-reload`) {
            try {
              let e = new URL(window.location.href);
              e.searchParams.set(`chapter`, String(n.chapter ?? 3)),
                window.location.replace(e.href);
            } catch {}
            return;
          }
          if (n.kind !== `state` || n.state === void 0) return;
          R();
          let s = n.state;
          __sendVS(),
            (H = s.chapter ?? `level1`),
            (gt = s.ending?.phase ?? `none`),
            (xt = !1),
            W.paused && K && !q && H === `level4` && Y(),
            (W.muted = !K),
            St(H),
            Nt(s.chapter),
            Pt(s);
          let c = Math.max(0, Math.min(1, s.hp / Math.max(1, s.maxHp)));
          (re.style.width = `${c * 100}%`),
            re.classList.toggle(`low`, c < 0.35),
            (ie.textContent = `${s.hp} / ${s.maxHp}`),
            (ae.textContent = s.x.toFixed(0)),
            (se.style.width = `${Math.min(100, (s.x / s.length) * 100)}%`),
            (le.textContent = `${s.stage} · ${s.stageName}`),
            (ce.textContent =
              H === `level4`
                ? `全向格挡 · 仙 ${s.boss?.hp ?? 0} / ${s.boss?.maxHp ?? 0} · 麒麟 ${s.qilinAliveCount ?? 0}`
                : H === `level3`
                  ? `全向格挡 · 神 ${s.boss?.hp ?? 0} / ${s.boss?.maxHp ?? 0}`
                  : H === `level2`
                    ? `${(s.config.slash_parry_window ?? 0).toFixed(2)}s 化解 / ${(s.config.slash_warn ?? 0).toFixed(2)}s 预警`
                    : `${(s.config.parry_window ?? 0).toFixed(2)}s 窗口 / ${(s.config.telegraph_time ?? 0).toFixed(2)}s 预警`),
            s.status !== dt && ((dt = s.status), (ue.textContent = s.status)),
            (de.textContent = s.teach),
            (fe.textContent = `化解 ${s.parryCount} · 牵引 ${s.pullCount} · 击散 ${s.kills} · 死亡 ${s.deaths}`);
          let l = {
            parry: s.parryCount,
            pull: s.pullCount,
            swing: s.swingCount,
            hit: s.attackHitCount + s.collisionCount + s.kills,
            hurt: s.playerHurtCount,
            guard: s.guardHitCount,
            boss: s.bossSkillCount ?? 0,
            fireball: s.fireballCount ?? 0,
            melee: s.meleeSwingCount ?? 0,
            immortalSummon: s.immortalSummonCount ?? 0,
            immortalSlash: s.immortalSlashCount ?? 0,
          };
          Dt
            ? (l.parry > Z.parry && Q(`parry`),
              l.pull > Z.pull && Q(`pull`),
              l.swing > Z.swing && Q(`swing`),
              l.hit > Z.hit && Q(`hit`),
              l.hurt > Z.hurt && Q(`hurt`),
              l.guard > Z.guard && Q(`guard`),
              l.boss > Z.boss && Q(`boss`),
              l.fireball > Z.fireball && Q(`fireball`),
              l.melee > Z.melee && Q(`melee`),
              l.immortalSummon > Z.immortalSummon && Q(`immortalSummon`),
              l.immortalSlash > Z.immortalSlash && Q(`immortalSlash`),
              (Z = l))
            : ((Dt = !0), (Z = l));
          let u = (s.log ?? []).join(`|`);
          u !== ft &&
            ((ft = u),
            (pe.innerHTML = (s.log ?? [])
              .map((e) => `<li>${e}</li>`)
              .join(``)));
          let d = (s.checklist ?? []).join(`|`);
          if (
            (d !== mt &&
              ((mt = d),
              (Ie.innerHTML = (s.checklist ?? [])
                .map((e) => `<li>${e}</li>`)
                .join(``))),
            (me.textContent =
              s.dodgeCd <= 0.01 ? `就绪` : `${s.dodgeCd.toFixed(1)}s`),
            (he.textContent = String(s.combo)),
            H === `level2` || H === `level3` || H === `level4`)
          ) {
            let e = s.guardStacks ?? 0,
              t = s.guardLocked ?? !1;
            (ge.className = t ? `gstack lock` : `gstack`),
              (ge.textContent = t
                ? `· 防御锁定 ${(s.guardLockLeft ?? 0).toFixed(1)}s`
                : e > 0
                  ? `· 防御层数 ${e}`
                  : ``);
          } else ge.textContent = ``;
          let f = new Set();
          for (let e of s.inscriptions) {
            f.add(e.id);
            let t = P.get(e.id);
            t === void 0 &&
              ((t = document.createElement(`div`)),
              (t.className = e.text.includes(`
`)
                ? `ins ins-multi`
                : `ins`),
              (t.textContent = e.text),
              (t.title = e.hint),
              _e.append(t),
              P.set(e.id, t)),
              (t.style.display = e.visible ? `flex` : `none`),
              (t.style.opacity = String(e.opacity)),
              (t.style.transform =
                e.matrix === `` ? `none` : `matrix3d(${e.matrix})`);
          }
          for (let [e, t] of P) f.has(e) || (t.remove(), P.delete(e));
          if (
            (H === `level2` || H === `level3` || H === `level4`) &&
            s.boss !== void 0
          ) {
            Je.classList.toggle(`show`, s.bossVisible === !0 && !s.cleared);
            let e = Math.max(
              0,
              Math.min(1, s.boss.hp / Math.max(1, s.boss.maxHp)),
            );
            (Ze.style.width = `${e * 100}%`),
              Ze.classList.toggle(`stagger`, s.boss.stagger),
              (Xe.textContent = s.boss.phase === 2 ? `· 二阶段` : ``),
              (Qe.style.display = s.boss.phase === 1 ? `block` : `none`),
              (Ye.textContent = s.boss.name.split(``).join(` `));
            let t = (s.pillars ?? [])
              .map((e) => `${e.id}${+!!e.alive}`)
              .join(``);
            if (
              (t !== Ot &&
                ((Ot = t),
                ($e.innerHTML = (s.pillars ?? [])
                  .map((e) => `<i class="${e.alive ? `` : `dead`}"></i>`)
                  .join(``))),
              $e.classList.toggle(
                `show`,
                (s.pillars ?? []).some((e) => e.alive),
              ),
              w.classList.toggle(`show`, s.fireUnlocked === !0),
              w.classList.toggle(
                `lit`,
                s.fireUnlocked === !0 && s.fireSlotSeen !== !0,
              ),
              w.classList.toggle(`lock`, s.cleared === !0),
              H === `level3`)
            ) {
              let e = s.deer ?? [],
                t = e.map((e) => `${e.id}${+(e.hp > 0)}`).join(``);
              t !== kt &&
                ((kt = t),
                (E.innerHTML = e
                  .map((e) => `<i class="${e.hp > 0 ? `` : `dead`}"></i>`)
                  .join(``))),
                E.classList.toggle(`show`, e.length > 0),
                T.classList.toggle(
                  `show`,
                  s.weaponPicked === !0 && s.cleared !== !0,
                ),
                tt.classList.toggle(
                  `show`,
                  s.canPickWeapon === !0 && s.cleared !== !0,
                );
            } else
              E.classList.remove(`show`),
                T.classList.remove(`show`),
                tt.classList.remove(`show`);
          } else
            Je.classList.remove(`show`),
              $e.classList.remove(`show`),
              w.classList.remove(`show`),
              E.classList.remove(`show`),
              T.classList.remove(`show`),
              tt.classList.remove(`show`);
          let __now = performance.now(),
            __cd = s.deaths ?? 0;
          if (__lastDeaths === null || __cd < __lastDeaths) __lastDeaths = __cd;
          else if (__cd > __lastDeaths) {
            (__lastDeaths = __cd), (__deathUntil = __now + 2400);
          }
          __deathEl.classList.toggle(
            `show`,
            __now < __deathUntil && s.cleared !== !0,
          );
          if (
            H === `level3` &&
            !__l3IntroDone &&
            !s.cleared &&
            s.x < 14 &&
            F.documentElement?.getAttribute(`data-forgeax-input`) === `open`
          ) {
            (__l3IntroDone = !0),
              (__l3IntroUntil = __now + 2800),
              (__iAudio.src = new URL(`./voices/l3_intro.mp3`, F.baseURI).href),
              (__iAudio.volume = 0.78),
              (__iAudio.muted = !K);
            let p = __iAudio.play();
            p &&
              typeof p.catch == `function` &&
              p.catch(() => {
                __l3IntroPend = !0;
              });
          }
          if (
            H === `level4` &&
            s.boss?.state !== `kneel` &&
            s.boss?.state !== `dead` &&
            !s.furnace?.broken
          )
            __l4FurnaceDone = !1;
          if (
            H === `level4` &&
            !__l4FurnaceDone &&
            !s.cleared &&
            !s.furnace?.broken &&
            (s.boss?.state === `kneel` || s.boss?.state === `dead`) &&
            (s.x >= 103 || s.furnace?.canHit === !0) &&
            s.dialogueActive !== !0 &&
            F.documentElement?.getAttribute(`data-forgeax-input`) === `open`
          ) {
            (__l4FurnaceDone = !0),
              (__l4FurnaceUntil = __now + 3700),
              (__iAudio.src = new URL(
                `./voices/l4_furnace.mp3`,
                F.baseURI,
              ).href),
              (__iAudio.volume = 0.78),
              (__iAudio.muted = !K);
            let p = __iAudio.play();
            p &&
              typeof p.catch == `function` &&
              p.catch(() => {
                __l4FurnacePend = !0;
              });
          }
          if (s.dialogueActive === !0 && !__iAudio.paused) {
            try {
              __iAudio.pause();
            } catch {}
          }
          let __showL3T =
              H === `level3` &&
              !s.cleared &&
              __now < __l3IntroUntil &&
              s.dialogueActive !== !0,
            __showL4T =
              H === `level4` &&
              !s.cleared &&
              !s.furnace?.broken &&
              __now < __l4FurnaceUntil &&
              s.dialogueActive !== !0;
          if (__showL4T)
            __thoughtEl.textContent = `（狐火应当能毁掉这害人的炉子。）`;
          else if (__showL3T)
            __thoughtEl.textContent = `（若以狐火，当能破此门。）`;
          __thoughtEl.classList.toggle(`show`, __showL3T || __showL4T);
          let ne = (H === `level3` || H === `level4`) && s.dialogueAuto === !0,
            m = H === `level3` && s.bookCloseup === !0;
          et.classList.toggle(`show`, m && s.cleared !== !0),
            D.classList.toggle(
              `looking-down`,
              H === `level3` && s.dialogueLookingDown === !0,
            ),
            D.classList.toggle(
              `kneeling`,
              H === `level3` &&
                s.dialoguePhase === `after` &&
                (s.dialogueActive === !0 || (s.afterStillLeft ?? 0) > 0),
            ),
            O.classList.toggle(
              `looking-down`,
              H === `level3` && s.dialogueLookingDown === !0,
            ),
            O.classList.toggle(
              `kneeling`,
              H === `level3` &&
                s.dialoguePhase === `after` &&
                (s.dialogueActive === !0 || (s.afterStillLeft ?? 0) > 0),
            );
          let h = s.dialogueActive === !0 && s.cleared !== !0 && !m;
          if (h) {
            let vk =
              H === `level1`
                ? `l1_${s.dialogueIndex}`
                : H === `level2`
                  ? `l2_${s.dialogueIndex}`
                  : H === `level3`
                    ? `l3_${s.dialoguePhase === `after` ? `after` : `pre`}_${s.dialogueIndex}`
                    : `l4_${s.dialoguePhase === `after` ? `after` : `pre`}_${s.dialogueIndex}`;
            __playVoice(vk);
          } else if (!m && __curVK) __stopVoice();
          let __l4Quiet =
            H === `level4` &&
            s.dialogueActive === !0 &&
            ((s.dialogueSilenceLeft ?? 0) > 0 ||
              (s.dialoguePhase === `pre` &&
                (s.dialogueIndex === 9 ||
                  s.dialogueIndex === 10 ||
                  s.dialogueIndex === 11)));
          W.volume =
            (s.dialogueSilenceLeft ?? 0) > 0
              ? 0.04
              : __l4Quiet
                ? 0.14
                : h
                  ? 0.22
                  : !__iAudio.paused
                    ? 0.24
                    : 0.38;
          if ((ve.classList.toggle(`show`, h), h)) {
            let e = Math.max(
              0,
              Math.min(s.dialogueLine.length, s.dialogueChars),
            );
            ye.textContent = s.dialogueLine.slice(0, e);
            let t = e >= s.dialogueLine.length;
            (be.style.display = t ? `none` : `inline-block`),
              (xe.style.display = t ? `block` : `none`),
              ne
                ? ((Ce.textContent = m
                    ? `册子特写 · 左键 / 空格 跳过`
                    : (s.dialogueSilenceLeft ?? 0) > 0
                      ? `静场 · 1.5s · 左键 / 空格 跳过`
                      : t
                        ? `左键 / 空格 继续`
                        : `左键 / 空格 先补全本句`),
                  (we.textContent = `AUTO · 可跳过`))
                : ((Ce.textContent = t
                    ? `左键 / 空格 继续`
                    : `左键 / 空格 先补全本句`),
                  (we.textContent = `AUTO`));
            let n = s.dialogueTotalLines ?? 8;
            Se.textContent = `${String(s.dialogueIndex + 1).padStart(2, `0`)} / ${String(n).padStart(2, `0`)}`;
            let r = s.dialogueSpeaker ?? `boss`;
            if (H === `level2`) {
              (_.textContent = r === `player` ? `主　角` : `狐 白 妖`),
                (v.style.display = `none`),
                (y.style.display = `none`),
                (D.style.display = `none`),
                (O.style.display = `none`),
                (j.style.display = `none`),
                (A.style.display = `none`);
              let e = s.dialogueEmotion || `calm`;
              r === `boss`
                ? ((M.style.display = `flex`),
                  (k.style.display = `none`),
                  N(ot, `fox`, e))
                : ((M.style.display = `none`),
                  (k.style.display = `flex`),
                  N(rt, `girl`, e));
            } else if (H === `level3`) {
              (_.textContent = r === `player` ? `主　角` : `神`),
                (v.style.display = `none`),
                (y.style.display = `none`),
                (D.style.display = `none`),
                (j.style.display = `none`),
                (M.style.display = `none`),
                (A.style.display = `none`);
              let e = s.dialogueEmotion || `calm`;
              r === `boss`
                ? ((O.style.display = `flex`),
                  (k.style.display = `none`),
                  N(nt, `senior`, e))
                : ((O.style.display = `none`),
                  (k.style.display = `flex`),
                  N(rt, `girl`, e));
            } else if (H === `level4`) {
              _.textContent = r === `player` ? `主　角` : `仙`;
              for (let e of [v, y, D, O, j, M]) e.style.display = `none`;
              let e = s.dialogueEmotion || `calm`;
              r === `boss`
                ? ((A.style.display = `flex`),
                  (k.style.display = `none`),
                  N(it, `elder`, e))
                : ((A.style.display = `none`),
                  (k.style.display = `flex`),
                  N(rt, `girl`, e));
            } else
              (_.textContent = `白 鹤 使 者`),
                (v.style.display = `none`),
                (y.style.display = `none`),
                (D.style.display = `none`),
                (O.style.display = `none`),
                (k.style.display = `none`),
                (M.style.display = `none`),
                (A.style.display = `none`),
                (j.style.display = `flex`),
                N(at, `crane`, s.dialogueEmotion || `calm`);
          }
          let g = s.cinematic === !0,
            Oe =
              H === `level2` &&
              s.epilogue !== void 0 &&
              s.epilogue !== `` &&
              s.epilogue !== `none`;
          p.classList.toggle(`cinematic`, g),
            Te.classList.toggle(`show`, g || h || m || Oe),
            Ee.classList.toggle(`show`, g && s.epilogue === `backview`),
            De.classList.toggle(
              `show`,
              H === `level2`
                ? s.dialogueDone === !0 && s.cleared !== !0 && !h
                : s.mistCleared === !0 && s.cleared !== !0 && !h,
            );
          let Fe =
            H === `level3`
              ? `按 <kbd>R</kbd> 与神交谈`
              : H === `level4`
                ? s.furnace?.canHit === !0
                  ? `按 <kbd>F</kbd> 灵火轰碎丹炉`
                  : `按 <kbd>R</kbd> 与仙交谈`
                : H === `level2`
                  ? `按 <kbd>R</kbd> 与狐白妖交谈`
                  : `按 <kbd>R</kbd> 与白鹤交谈`;
          b.innerHTML !== Fe && (b.innerHTML = Fe);
          let Le =
            ((s.nearCrane === !0 || s.canTalk === !0) &&
              s.dialogueActive !== !0 &&
              s.dialogueDone !== !0 &&
              s.cleared !== !0 &&
              g !== !0) ||
            (s.afterTalkReady === !0 &&
              s.dialogueActive !== !0 &&
              s.cleared !== !0);
          if (
            (b.classList.toggle(`show`, Le),
            b.classList.toggle(`after`, s.afterTalkReady === !0),
            ke.classList.toggle(
              `show`,
              s.frozen === !0 && s.pulling !== !0 && s.cleared !== !0,
            ),
            Ae.classList.toggle(`show`, s.frozen === !0),
            s.frozen !== pt)
          ) {
            pt = s.frozen;
            let e = I();
            e !== void 0 &&
              ((e.style.transition = `filter .18s ease`),
              (e.style.filter = s.frozen
                ? `grayscale(1) contrast(1.05) brightness(0.94)`
                : ``));
          }
          (je.style.opacity = String(Math.min(0.85, s.flash))),
            (Me.style.opacity = s.hp < 30 ? `0.75` : `0`);
          let Ue =
            s.fadeOut > 0
              ? s.fadeOut > 0.5
                ? Math.min(1, (2 - s.fadeOut) / 1.5)
                : 1
              : 0;
          if (
            ((Ne.style.opacity = String(Ue)),
            s.cleared
              ? (H === `level2` && x.dataset.done !== `1`
                  ? ((x.dataset.done = `1`),
                    (x.textContent = `第三关 · 天庭 · 神`),
                    (S.innerHTML = `刀是青的。路往上。<br>第二关《灵狐岭 · 狐白妖》完 · 天阶之上还没有写完。`))
                  : H === `level3` && x.dataset.done !== `2`
                    ? ((x.dataset.done = `2`),
                      (x.textContent = `第三关 · 南天门 · 神`),
                      (S.innerHTML = `册子划满。兵器易主。<br>第三关《南天门 · 神》完 · 下一班，也得自己带。`))
                    : H === `level4` &&
                      x.dataset.done !== `4` &&
                      ((x.dataset.done = `4`),
                      (x.textContent = `借　灵`),
                      (S.innerHTML = `第四关《丹房 · 仙》完 · 全篇终。`)),
                H === `level4`
                  ? Pe.classList.remove(`show`)
                  : Pe.classList.add(`show`))
              : Pe.classList.remove(`show`),
            !ht || _t !== H)
          ) {
            let e = !ht;
            (ht = !0),
              R(!0),
              (_t = H),
              (v.innerHTML =
                H === `level4`
                  ? ``
                  : H === `level2` || H === `level3`
                    ? ee
                    : te),
              (A.style.display = `none`),
              (oe.textContent =
                H === `level2`
                  ? `70`
                  : H === `level3`
                    ? `104`
                    : H === `level4`
                      ? `119`
                      : `120`);
            let t =
                H === `level2`
                  ? i
                  : H === `level3`
                    ? a
                    : H === `level4`
                      ? o
                      : r,
              n =
                H === `level2`
                  ? Be
                  : H === `level3`
                    ? Ve
                    : H === `level4`
                      ? He
                      : ze;
            (ze.style.display = H === `level1` ? `block` : `none`),
              (Be.style.display = H === `level2` ? `block` : `none`),
              (Ve.style.display = H === `level3` ? `block` : `none`),
              (He.style.display = H === `level4` ? `block` : `none`),
              (Re.textContent =
                H === `level4`
                  ? `运行时调参 · 改数不重启（第四关 §9）`
                  : H === `level3`
                    ? `运行时调参 · 改数不重启（第三关 §8）`
                    : H === `level2`
                      ? `运行时调参 · 改数不重启（第二关 §8）`
                      : `运行时调参 · 改数不重启（第一关 §8）`);
            for (let e of t) {
              let t = s.config[e.key];
              if (typeof t == `number`) {
                let r = n.querySelector(`[data-k="${e.key}"]`),
                  i = n.querySelector(`[data-v="${e.key}"]`);
                r !== null && (r.value = String(t)),
                  i !== null && (i.textContent = e.format(t));
              }
            }
            e &&
              ((V = s.aimMode),
              (qe.textContent =
                V === `free`
                  ? `瞄准模式：自由光标（点击才转向）`
                  : `瞄准模式：始终朝向光标（文档 §3.1）`));
          }
        };
      f?.addEventListener(`message`, Ft),
        f?.start(),
        l.effect(() => () => {
          f?.removeEventListener(`message`, Ft),
            window.removeEventListener(`keydown`, vt),
            window.removeEventListener(`keydown`, wt),
            window.removeEventListener(`resize`, B),
            window.visualViewport?.removeEventListener(`resize`, B),
            F.removeEventListener(`pointermove`, z, { capture: !0 }),
            F.removeEventListener(`pointerdown`, z, { capture: !0 }),
            F.removeEventListener(`pointerdown`, Y, { capture: !0 }),
            lt?.disconnect(),
            W.pause(),
            __vAudio.pause(),
            __iAudio.pause();
          let e = I();
          e !== void 0 && (e.style.filter = ``);
          for (let e of Object.keys(X)) for (let t of X[e]) t.pause();
          p.remove();
        });
    },
  };
export { l as t };
