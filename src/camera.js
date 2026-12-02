import { html } from 'htm/preact';
import { DCLogic } from './dc.js';
class Component extends DCLogic {
  renderVals() {
    const st = this.state || {};
    const s = st.screen || 'lock', f = st.frame || 0;
    const curCode = st.code || '';
    const go = (x) => () => this.setState({ screen: x, code: '', err: false });
    const frames = [
      { meta: 'ISO 400 · f/2.0 · 1/125 · 35mm', note: 'ما نبيع قهوة، نبيع اللحظة اللي قبل الدوام. المنتج يظهر كظل بس.' },
      { meta: 'ISO 100 · f/1.4 · 1/250 · 85mm', note: 'العطر ما ينصور. نصور الأثر: هالة خفيفة حول القارورة، والباقي للخيال.' },
      { meta: 'ISO 800 · f/4.0 · 1/1000 · 24mm', note: 'الحركة بالشرطات، مو بالحذاء. التكرار يعطي إحساس السرعة.' }
    ];
    const press = (d) => () => {
      if (d === 'C') return this.setState({ code: '', err: false });
      if (d === '⌫') return this.setState({ code: curCode.slice(0, -1), err: false });
      const c = (curCode + d).slice(0, 3);
      if (c.length === 3) {
        if (c === '067') return this.setState({ screen: 'open', code: '' });
        return this.setState({ code: '', err: true });
      }
      this.setState({ code: c, err: false });
    };
    const labels = ['1','2','3','4','5','6','7','8','9','C','0','⌫'];
    const code = curCode;
    const crumbs = { lock: 'LOCKED', card: 'SD/', campaign: 'SD/100_CAMPAIGNS', rejected: 'SD/101_REJECTED', voice: 'SD/102_VOICE_MEMOS', launch: 'SD/103_LAUNCH', open: 'SD/103_LAUNCH' };
    return {
      isLock: s === 'lock', isCard: s === 'card', isCampaign: s === 'campaign', isRejected: s === 'rejected',
      isVoice: s === 'voice', isLaunchLock: s === 'launch', isLaunchOpen: s === 'open',
      crumb: crumbs[s],
      f0: f === 0, f1: f === 1, f2: f === 2,
      meta: frames[f].meta, note: frames[f].note, counter: (f + 1) + ' / 3',
      goLock: go('lock'), goCard: go('card'), goCampaign: go('campaign'), goRejected: go('rejected'), goVoice: go('voice'), goLaunch: go('launch'),
      next: () => this.setState({ frame: (f + 1) % 3, screen: 'campaign' }),
      prev: () => this.setState({ frame: (f + 2) % 3, screen: 'campaign' }),
      slots: [0,1,2].map((i) => ({ ch: code[i] || '', border: i === code.length ? '#FFD600' : '#333' })),
      keys: labels.map((l) => ({ label: l, press: press(l) })),
      err: !!st.err
    };
  }
}
Component.prototype.template = function (v) { return html`<div style="width:1120px;height:720px;box-sizing:border-box;background:#0B0B0B;font-family:'IBM Plex Sans Arabic',sans-serif;color:#F4F4F4;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden">
<div aria-hidden="true" style="position:absolute;left:-60px;top:-80px;width:70px;height:420px;background:#FFD600;transform:skewX(-23deg);opacity:.9"></div>
<div aria-hidden="true" style="position:absolute;right:40px;bottom:-120px;width:22px;height:300px;background:#FFD600;transform:skewX(-23deg);opacity:.5"></div>

<div dir="ltr" style="width:980px;height:600px;background:#161616;border:1px solid #2c2c2c;border-radius:56px;box-sizing:border-box;padding:56px 48px 48px;display:flex;gap:40px;position:relative;box-shadow:0 40px 80px rgba(0,0,0,.6)">
<div style="position:absolute;top:18px;left:56px;display:flex;align-items:center;gap:10px">
<span class="lat" style="font-weight:900;font-size:15px;color:#F4F4F4;letter-spacing:.02em">GoB</span>
<span aria-hidden="true" style="width:5px;height:16px;background:#FFD600;transform:skewX(-23deg);display:inline-block"></span>
<span class="mono" style="font-size:11px;color:#8a8a8a">CREATIVE AGENCY · CAM-01</span>
</div>
<div style="position:absolute;top:14px;right:120px;display:flex;gap:6px;align-items:center">
<span class="mono" style="font-size:11px;color:#8a8a8a">REC</span>
<span style="width:10px;height:10px;border-radius:50%;background:#FFD600;display:inline-block"></span>
</div>


<div dir="rtl" style="width:680px;height:490px;background:#000;border:10px solid #0d0d0d;border-radius:14px;box-sizing:border-box;position:relative;overflow:hidden">
<div class="mono" dir="ltr" style="position:absolute;top:0;left:0;right:0;height:30px;display:flex;justify-content:space-between;align-items:center;padding:0 16px;font-size:11px;color:#9a9a9a;background:rgba(255,255,255,.03);z-index:2">
<span>BATT 12% · CARD 98%</span><span>${v.crumb}</span><span>01.12.2026 09:53</span>
</div>

${v.isLock ? html`
<div style="position:absolute;inset:30px 0 0 0;padding:34px 44px;display:flex;flex-direction:column;gap:18px;background:radial-gradient(circle at 80% 20%,#1b1b1b,#000 60%)">
<div style="font-size:15px;color:#9a9a9a">ثلاثاء ١ ديسمبر · ٩:٥٣ ص</div>
<h1 style="margin:0;font-size:46px;line-height:1.15;font-weight:700">هذي الكاميرا ضايعة.</h1>
<p style="margin:0;font-size:17px;color:#cfcfcf">إذا لقيتها، رجّعها لاستديو GoBanana. — المصوّر</p>
<div style="display:inline-flex;align-self:flex-start;align-items:center;gap:10px;background:#FFD600;color:#0B0B0B;padding:8px 14px;font-weight:700;font-size:18px">لقيت كاميرا؟ لا تفتح الكرت.</div>
<div style="display:flex;flex-direction:column;gap:8px;margin-top:6px">
<div style="background:#141414;border:1px solid #262626;border-radius:10px;padding:10px 14px;font-size:14px"><b style="color:#FFD600">سارة | الكوبي رايتر:</b> لو أحد لقى كاميرا نواف… لا يفتح مجلد ١٠٣</div>
<div style="background:#141414;border:1px solid #262626;border-radius:10px;padding:10px 14px;font-size:14px"><b style="color:#FFD600">العميل:</b> عجبتنا الفكرة الثالثة… بس متى نشوفها؟</div>
</div>
<button type="button" onClick=${v.goCard} style="position:absolute;left:44px;bottom:30px;background:#FFD600;color:#0B0B0B;border:0;border-radius:999px;padding:12px 26px;font-weight:700;font-size:16px">افتح الكرت ←</button>
</div>
` : null}

${v.isCard ? html`
<div style="position:absolute;inset:30px 0 0 0;padding:26px 30px;display:flex;flex-direction:column;gap:16px">
<div style="display:flex;justify-content:space-between;align-items:baseline"><h2 style="margin:0;font-size:24px">كرت الذاكرة</h2><span class="mono" style="font-size:12px;color:#8a8a8a">SD · 64GB · 4 FOLDERS</span></div>
<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;flex-grow:1">
<button type="button" class="tile" onClick=${v.goCampaign} style="background:#111;border:1px solid #2a2a2a;border-radius:12px;color:#F4F4F4;text-align:right;padding:18px;display:flex;flex-direction:column;justify-content:space-between">
<span class="mono" dir="ltr" style="font-size:14px;color:#FFD600;align-self:flex-end">100_CAMPAIGNS</span>
<span style="font-size:20px;font-weight:700">حملات قيد التصوير</span><span style="font-size:13px;color:#9a9a9a">٣ أفكار لثلاث براندات</span></button>
<button type="button" class="tile" onClick=${v.goRejected} style="background:#111;border:1px solid #2a2a2a;border-radius:12px;color:#F4F4F4;text-align:right;padding:18px;display:flex;flex-direction:column;justify-content:space-between">
<span class="mono" dir="ltr" style="font-size:14px;color:#FFD600;align-self:flex-end">101_REJECTED</span>
<span style="font-size:20px;font-weight:700">لقطات انرفضت</span><span style="font-size:13px;color:#9a9a9a">وليش انرفضت</span></button>
<button type="button" class="tile" onClick=${v.goVoice} style="background:#111;border:1px solid #2a2a2a;border-radius:12px;color:#F4F4F4;text-align:right;padding:18px;display:flex;flex-direction:column;justify-content:space-between">
<span class="mono" dir="ltr" style="font-size:14px;color:#FFD600;align-self:flex-end">102_VOICE_MEMOS</span>
<span style="font-size:20px;font-weight:700">ملاحظات صوتية</span><span style="font-size:13px;color:#9a9a9a">من البرينستورم</span></button>
<button type="button" class="tile" onClick=${v.goLaunch} style="background:#FFD600;border:1px solid #FFD600;border-radius:12px;color:#0B0B0B;text-align:right;padding:18px;display:flex;flex-direction:column;justify-content:space-between">
<span style="display:flex;justify-content:space-between;width:100%;align-items:center"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0B0B0B" stroke-width="2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3"></path></svg><span class="mono" dir="ltr" style="font-size:14px;font-weight:700">103_LAUNCH</span></span>
<span style="font-size:20px;font-weight:700">لا تفتحه.</span><span style="font-size:13px">مقفل برمز من ٣ أرقام</span></button>
</div>
</div>
` : null}

${v.isCampaign ? html`
<div style="position:absolute;inset:30px 0 0 0;display:flex;flex-direction:column">
<div style="height:300px;position:relative;overflow:hidden">
${v.f0 ? html`
<div style="position:absolute;inset:0;background:#0B0B0B">
<div aria-hidden="true" style="position:absolute;left:50%;bottom:-170px;width:340px;height:340px;margin-left:-170px;border-radius:50%;background:#FFD600"></div>
<svg aria-hidden="true" width="120" height="110" viewBox="0 0 120 110" style="position:absolute;left:50%;bottom:30px;margin-left:-60px"><path d="M20 30h70v40a30 30 0 0 1-30 30h-10a30 30 0 0 1-30-30z" fill="#0B0B0B"></path><path d="M90 40h8a12 12 0 0 1 0 24h-8" stroke="#0B0B0B" stroke-width="8" fill="none"></path><path d="M45 5c-6 8 6 12 0 20M62 5c-6 8 6 12 0 20" stroke="#F4F4F4" stroke-width="3" fill="none"></path></svg>
<div style="position:absolute;top:24px;right:28px;font-size:30px;font-weight:700">الصباح يبدأ قبل الشمس.</div>
<div class="mono" style="position:absolute;top:30px;left:24px;font-size:12px;color:#8a8a8a">CLIENT: سُرى للقهوة</div>
</div>
` : null}
${v.f1 ? html`
<div style="position:absolute;inset:0;background:#F4F4F4;color:#0B0B0B">
<div aria-hidden="true" style="position:absolute;left:50%;top:40px;width:90px;height:210px;margin-left:-45px;border:3px solid #0B0B0B;border-radius:18px 18px 28px 28px"></div>
<div aria-hidden="true" style="position:absolute;left:50%;top:22px;width:40px;height:22px;margin-left:-20px;background:#0B0B0B"></div>
<div aria-hidden="true" style="position:absolute;left:50%;top:60px;width:260px;height:180px;margin-left:-130px;border-radius:50%;background:radial-gradient(#d9d9d9,transparent 70%);opacity:.8"></div>
<div style="position:absolute;bottom:26px;right:28px;font-size:28px;font-weight:700">عطر ما ينشاف… ينحس.</div>
<div class="mono" style="position:absolute;top:30px;left:24px;font-size:12px;color:#555">CLIENT: عطور مَدى</div>
<div class="mono" dir="ltr" style="position:absolute;top:24px;right:28px;width:34px;height:34px;border:2px solid #0B0B0B;display:flex;align-items:center;justify-content:center;font-weight:700;background:#FFD600">0</div>
</div>
` : null}
${v.f2 ? html`
<div style="position:absolute;inset:0;background:#FFD600;color:#0B0B0B">
<div aria-hidden="true" style="position:absolute;top:40px;left:80px;display:flex;gap:26px"><span style="width:26px;height:220px;background:#0B0B0B;transform:skewX(-23deg);opacity:.15"></span><span style="width:26px;height:220px;background:#0B0B0B;transform:skewX(-23deg);opacity:.35"></span><span style="width:26px;height:220px;background:#0B0B0B;transform:skewX(-23deg);opacity:.6"></span><span style="width:26px;height:220px;background:#0B0B0B;transform:skewX(-23deg)"></span></div>
<div style="position:absolute;bottom:28px;right:28px;font-size:32px;font-weight:700">كل خطوة لها قصة.</div>
<div class="mono" style="position:absolute;top:30px;right:28px;font-size:12px">CLIENT: خطوة للأحذية</div>
</div>
` : null}
</div>
<div style="flex-grow:1;padding:14px 22px;display:flex;flex-direction:column;gap:8px;border-top:1px solid #222">
<div class="mono" dir="ltr" style="font-size:12px;color:#9a9a9a;display:flex;justify-content:space-between"><span>${v.meta}</span><span>${v.counter}</span></div>
<div style="font-size:15px;line-height:1.6"><b style="color:#FFD600">ملاحظة الدايركتور:</b> ${v.note}</div>
<div style="display:flex;gap:10px;margin-top:auto">
<button type="button" onClick=${v.prev} style="background:#1a1a1a;color:#F4F4F4;border:1px solid #333;border-radius:999px;padding:6px 16px;font-size:14px">→ السابق</button>
<button type="button" onClick=${v.next} style="background:#1a1a1a;color:#F4F4F4;border:1px solid #333;border-radius:999px;padding:6px 16px;font-size:14px">التالي ←</button>
<button type="button" onClick=${v.goCard} style="margin-right:auto;background:none;color:#9a9a9a;border:0;font-size:14px">رجوع للكرت</button>
</div>
</div>
</div>
` : null}

${v.isRejected ? html`
<div style="position:absolute;inset:30px 0 0 0;padding:22px 30px;display:flex;flex-direction:column;gap:12px">
<h2 style="margin:0;font-size:22px">لقطات انرفضت <span style="font-size:14px;color:#9a9a9a;font-weight:400">· عشان وحدة تنجح، عشر تنرفض</span></h2>
<div style="display:flex;flex-direction:column;gap:10px">
<div style="display:flex;gap:14px;align-items:center;background:#111;border:1px solid #242424;border-radius:10px;padding:12px 14px"><span class="mono" dir="ltr" style="font-size:12px;color:#777">DSC_0412</span><span style="text-decoration:line-through;color:#8a8a8a">المنتج في نص الصورة</span><span style="margin-right:auto;font-size:14px">متوقعة. الكل يسويها.</span></div>
<div style="display:flex;gap:14px;align-items:center;background:#111;border:1px solid #242424;border-radius:10px;padding:12px 14px"><span class="mono" dir="ltr" style="font-size:12px;color:#777">DSC_0419</span><span style="text-decoration:line-through;color:#8a8a8a">فلتر دافي وأوراق شجر</span><span style="margin-right:auto;font-size:14px">جميلة… وما تشبه أحد.</span></div>
<div style="display:flex;gap:14px;align-items:center;background:#111;border:1px solid #242424;border-radius:10px;padding:12px 14px"><span class="mono" dir="ltr" style="font-size:12px;color:#777">DSC_0426</span><span style="text-decoration:line-through;color:#8a8a8a">الموديل يبتسم للكاميرا</span><span style="margin-right:auto;font-size:14px">البراند واثق، ما يحتاج يبتسم.</span></div>
<div style="display:flex;gap:14px;align-items:center;background:#111;border:1px solid #FFD600;border-radius:10px;padding:12px 14px"><span class="mono" dir="ltr" style="font-size:12px;color:#777">DSC_0431</span><span style="text-decoration:line-through;color:#8a8a8a">الشعار كبير بزاوية الصورة</span><span style="margin-right:auto;font-size:14px">العميل طلبه أكبر <span class="mono" style="background:#FFD600;color:#0B0B0B;padding:0 8px;font-weight:700">6</span> مرات.</span></div>
</div>
<button type="button" onClick=${v.goCard} style="align-self:flex-start;margin-top:auto;background:none;color:#9a9a9a;border:0;font-size:14px;padding:0">رجوع للكرت</button>
</div>
` : null}

${v.isVoice ? html`
<div style="position:absolute;inset:30px 0 0 0;padding:22px 30px;display:flex;flex-direction:column;gap:12px">
<h2 style="margin:0;font-size:22px">ملاحظات صوتية <span style="font-size:14px;color:#9a9a9a;font-weight:400">· برينستورم الثلاثاء ٢ الفجر</span></h2>
<div style="display:flex;flex-direction:column;gap:10px">
<div style="background:#111;border:1px solid #242424;border-radius:10px;padding:12px 14px;display:flex;gap:12px;align-items:flex-start"><span class="mono" dir="ltr" style="font-size:12px;color:#FFD600;white-space:nowrap">▶ 0:14</span><span style="font-size:15px;line-height:1.6">«ماذا لو إعلان القهوة كله بدون قهوة؟ بس الشمس وهي تطلع.»</span></div>
<div style="background:#111;border:1px solid #242424;border-radius:10px;padding:12px 14px;display:flex;gap:12px;align-items:flex-start"><span class="mono" dir="ltr" style="font-size:12px;color:#FFD600;white-space:nowrap">▶ 0:22</span><span style="font-size:15px;line-height:1.6">«العطر ما نصوره، نصور الناس اللي التفتوا له.»</span></div>
<div style="background:#111;border:1px solid #242424;border-radius:10px;padding:12px 14px;display:flex;gap:12px;align-items:flex-start"><span class="mono" dir="ltr" style="font-size:12px;color:#FFD600;white-space:nowrap">▶ 0:07</span><span style="font-size:15px;line-height:1.6">«الإطلاق يكون الساعة <span class="mono" style="background:#FFD600;color:#0B0B0B;padding:0 8px;font-weight:700">7</span>… ولا أحد يفتح مجلد ١٠٣ قبلها.»</span></div>
</div>
<button type="button" onClick=${v.goCard} style="align-self:flex-start;margin-top:auto;background:none;color:#9a9a9a;border:0;font-size:14px;padding:0">رجوع للكرت</button>
</div>
` : null}

${v.isLaunchLock ? html`
<div style="position:absolute;inset:30px 0 0 0;padding:22px 30px;display:flex;gap:28px;align-items:center">
<div style="flex:1;display:flex;flex-direction:column;gap:12px">
<span class="mono" dir="ltr" style="font-size:13px;color:#FFD600;align-self:flex-end">103_LAUNCH · LOCKED</span>
<h2 style="margin:0;font-size:30px;line-height:1.25">قلنا لك لا تفتحه.</h2>
<p style="margin:0;font-size:15px;color:#bdbdbd;line-height:1.7">الرمز ٣ أرقام، كل رقم مخبّى بالأصفر في مجلد. وإذا تعرف هويتنا زين… هو نفس زاوية الشرطة.</p>
<div dir="ltr" style="display:flex;gap:10px;margin-top:6px">
${(v.slots || []).map((s, i1) => html`<span class="mono" style=${`width:52px;height:60px;border:2px solid ${s.border};border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:700;color:#F4F4F4`}>${s.ch}</span>`)}
</div>
${v.err ? html`<span style="font-size:14px;color:#FFD600">غلط. ارجع دوّر في المجلدات.</span>` : null}
<button type="button" onClick=${v.goCard} style="align-self:flex-start;background:none;color:#9a9a9a;border:0;font-size:14px;padding:0">رجوع للكرت</button>
</div>
<div dir="ltr" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;width:210px">
${(v.keys || []).map((k, i2) => html`<button type="button" class="key mono" onClick=${k.press} aria-label=${k.label} style="height:52px;background:#161616;border:1px solid #2c2c2c;border-radius:10px;color:#F4F4F4;font-size:20px;font-weight:700">${k.label}</button>`)}
</div>
</div>
` : null}

${v.isLaunchOpen ? html`
<div style="position:absolute;inset:30px 0 0 0;background:#0B0B0B;padding:34px 40px;display:flex;flex-direction:column;gap:14px;overflow:hidden">
<div aria-hidden="true" style="position:absolute;left:30px;top:-40px;width:60px;height:520px;background:#FFD600;transform:skewX(-23deg)"></div>
<span class="mono" dir="ltr" style="font-size:13px;color:#FFD600;align-self:flex-start;position:relative">103_LAUNCH · UNLOCKED</span>
<h2 class="lat" dir="ltr" style="margin:0;font-size:54px;font-weight:900;line-height:1;text-align:right;letter-spacing:-.01em">GO BEYOND<br />ORDINARY.</h2>
<p style="margin:0;font-size:18px;line-height:1.7;max-width:420px">كل اللي شفته في هالكرت… فكرة، ثم قرار، ثم صورة. هذي GoBanana. وكالتنا ومنصة حجزنا تنطلق [تاريخ الإطلاق].</p>
<div style="display:flex;gap:12px;align-items:center;margin-top:4px">
<span style="background:#F4F4F4;color:#0B0B0B;padding:8px 14px;font-size:15px">كود أول من فتح الكرت: <b class="mono">[الكود]</b></span>
</div>
<a href="#" class="lat" dir="ltr" style="align-self:flex-start;margin-top:auto;background:#FFD600;color:#0B0B0B;text-decoration:none;font-weight:800;padding:12px 26px;border-radius:999px;font-size:15px;letter-spacing:.04em">LET'S CREATE →</a>
</div>
` : null}
</div>


<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:6px 0">
<div style="width:92px;height:92px;border-radius:50%;background:#0d0d0d;border:6px solid #262626;box-sizing:border-box;display:flex;align-items:center;justify-content:center"><span class="mono" style="font-size:12px;color:#777">M A S P</span></div>
<button type="button" onClick=${v.goCard} class="mono" style="width:120px;height:44px;background:#222;border:1px solid #333;border-radius:10px;color:#F4F4F4;font-size:13px;font-weight:700">MENU</button>
<div style="width:150px;height:150px;border-radius:50%;background:#1f1f1f;border:1px solid #333;position:relative">
<button type="button" onClick=${v.prev} aria-label="السابق" style="position:absolute;left:8px;top:50%;margin-top:-22px;width:44px;height:44px;background:none;border:0;color:#bbb;font-size:18px">◀</button>
<button type="button" onClick=${v.next} aria-label="التالي" style="position:absolute;right:8px;top:50%;margin-top:-22px;width:44px;height:44px;background:none;border:0;color:#bbb;font-size:18px">▶</button>
<button type="button" onClick=${v.goCampaign} class="mono" style="position:absolute;left:50%;top:50%;width:58px;height:58px;margin:-29px 0 0 -29px;border-radius:50%;background:#2c2c2c;border:1px solid #3a3a3a;color:#F4F4F4;font-size:12px;font-weight:700">PLAY</button>
</div>
<button type="button" onClick=${v.goLock} class="mono" style="width:120px;height:44px;background:#FFD600;border:0;border-radius:10px;color:#0B0B0B;font-size:13px;font-weight:700">POWER</button>
</div>
</div>
</div>`; };
export default Component;
