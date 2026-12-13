/* PRIME COACH 👑 — اشتراك كوتش (شهرين بـ150 جنيه): الدفع فودافون كاش + سكرين شوت على واتساب
   إضافة بس: مش بتعدّل في كود الموقع. الإعدادات في أول الملف. */
(function () {
  const CFG = {
    price: "150", months: 2,
    cash: "01055488776",        // رقم فودافون كاش (للتحويل)
    wa: "201055488776"          // واتساب استلام السكرين شوت (بصيغة دولية)
  };
  const lang = () => { try { return S.lang === "en" ? "en" : "ar"; } catch (e) { return "ar"; } };
  const T = {
    ar: {
      btn: "👑 Prime Coach", ban: "اتدرّب مع كوتش شخصي", bans: "شهرين بـ{p} جنيه فقط: نظام تمرين + نظام أكل + متابعة مباشرة.", more: "التفاصيل والاشتراك",
      title: "Prime Coach 👑", sub: "اشتراك لمدة {m} شهرين مع كوتش شخصي يتابعك أول بأول.",
      incl: "الاشتراك يشمل", i1: "نظام تمرين كامل مظبوط على هدفك ومستواك", i2: "نظام أكل كامل", i3: "متابعة تمارينك مع الكوتش", i4: "تواصل مباشر مع الكوتش على واتساب طول فترة الاشتراك",
      price: "{p} جنيه", per: "شامل كل ده لمدة شهرين", how: "طريقة الاشتراك",
      s1: "حوّل {p} جنيه على فودافون كاش للرقم:", copy: "نسخ الرقم", copied: "تم النسخ ✓",
      s2: "صوّر شاشة التحويل (سكرين شوت) وابعتها على واتساب:", wa: "ابعت السكرين شوت على واتساب",
      s3: "هنتأكد من التحويل، وبعدها هنوصّلك بالكوتش مباشرة على واتساب.",
      note: "لو عندك أي مرض أو إصابة، قولّها للكوتش قبل ما تبدأ.", close: "إغلاق",
      msg: "أهلاً، أنا {n}. حوّلت {p} جنيه اشتراك Prime Coach (شهرين). مرفق سكرين شوت التحويل."
    },
    en: {
      btn: "👑 Prime Coach", ban: "Train with a personal coach", bans: "{m} months for only {p} EGP: workout plan + meal plan + live follow-up.", more: "Details & join",
      title: "Prime Coach 👑", sub: "{m}-month subscription with a personal coach who follows you closely.",
      incl: "What's included", i1: "A full workout plan matched to your goal and level", i2: "A full meal plan", i3: "Follow-up on your training with the coach", i4: "Direct WhatsApp contact with the coach for the whole period",
      price: "{p} EGP", per: "all included, for {m} months", how: "How to join",
      s1: "Send {p} EGP via Vodafone Cash to:", copy: "Copy number", copied: "Copied ✓",
      s2: "Take a screenshot of the transfer and send it on WhatsApp:", wa: "Send screenshot on WhatsApp",
      s3: "We'll verify the transfer, then connect you with the coach directly on WhatsApp.",
      note: "If you have any illness or injury, tell the coach before you start.", close: "Close",
      msg: "Hi, I'm {n}. I transferred {p} EGP for Prime Coach ({m} months). Transfer screenshot attached."
    }
  };
  const t = (k) => T[lang()][k].replace(/\{p\}/g, CFG.price).replace(/\{m\}/g, CFG.months);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const css = document.createElement("style");
  css.textContent = `
  .pc-ov{position:fixed;inset:0;background:#000b;z-index:100001;display:flex;align-items:flex-start;justify-content:center;padding:14px;overflow:auto}
  .pc-box{background:var(--cd,#16161c);border:1px solid var(--p,#a855f7);border-radius:18px;max-width:440px;width:100%;margin:auto;padding:18px;color:#fff;box-shadow:0 0 40px color-mix(in srgb,var(--p,#a855f7) 40%,transparent)}
  .pc-box h2{margin:0 0 6px}.pc-box p{margin:6px 0}.pc-box ul{margin:6px 0;padding-inline-start:20px;line-height:1.9}
  .pc-price{font-size:34px;font-weight:800;color:var(--g,#39ff14);margin:10px 0 0}.pc-per{color:var(--mu,#9a9aa6);font-size:13px;margin-bottom:8px}
  .pc-h{margin:14px 0 4px;font-weight:700;color:var(--g,#39ff14)}.pc-step{margin:10px 0 4px;color:var(--mu,#9a9aa6);font-size:14px}
  .pc-num{background:#0e0e12;border:1px dashed var(--g,#39ff14);border-radius:12px;padding:10px;text-align:center;font-size:24px;letter-spacing:2px;direction:ltr;margin:6px 0}
  .pc-box button{border:0;border-radius:12px;padding:12px;font-weight:700;font-size:15px;width:100%;margin:6px 0;background:var(--g,#39ff14);color:var(--on,#000)}
  .pc-box button.s{background:transparent;color:#fff;border:1px solid var(--ln,#333)}
  .pc-box a.pc-wa{display:block;text-align:center;background:#25d366;color:#000;font-weight:700;border-radius:12px;padding:12px;text-decoration:none;margin:6px 0}
  .pc-small{font-size:12px;color:var(--mu,#9a9aa6);margin-top:8px}
  .pc-banner{border-color:var(--p,#a855f7)!important;background:linear-gradient(135deg,color-mix(in srgb,var(--p,#a855f7) 25%,var(--bg,#0a0a0c)),var(--cd,#16161c))!important}
  .pc-banner b{font-size:17px}.pc-banner .mu{margin:4px 0 8px}
  `;
  document.head.appendChild(css);

  let ov = null;
  const close = () => { if (ov) ov.remove(); ov = null; };
  function openM() {
    close();
    let name = ""; try { name = S.user.name || ""; } catch (e) {}
    const wa = "https://wa.me/" + CFG.wa + "?text=" + encodeURIComponent(t("msg").replace("{n}", name || "—"));
    ov = document.createElement("div"); ov.className = "pc-ov";
    ov.onclick = (e) => { if (e.target === ov) close(); };
    ov.innerHTML = `<div class="pc-box" dir="${lang() === "ar" ? "rtl" : "ltr"}" role="dialog" aria-label="Prime Coach">
      <h2>${t("title")}</h2><p>${t("sub")}</p>
      <div class="pc-price">${t("price")}</div><div class="pc-per">${t("per")}</div>
      <div class="pc-h">${t("incl")}</div>
      <ul><li>${t("i1")}</li><li>${t("i2")}</li><li>${t("i3")}</li><li>${t("i4")}</li></ul>
      <div class="pc-h">${t("how")}</div>
      <div class="pc-step">1) ${t("s1")}</div><div class="pc-num">${esc(CFG.cash)}</div><button class="s" id="pc-cp">${t("copy")}</button>
      <div class="pc-step">2) ${t("s2")}</div><a class="pc-wa" href="${wa}" target="_blank" rel="noopener">💬 ${t("wa")}</a>
      <div class="pc-step">3) ${t("s3")}</div>
      <div class="pc-small">${t("note")}</div>
      <button class="s" id="pc-x" style="margin-top:12px">${t("close")}</button></div>`;
    document.body.appendChild(ov);
    ov.querySelector("#pc-x").onclick = close;
    const cp = ov.querySelector("#pc-cp");
    cp.onclick = () => { try { navigator.clipboard.writeText(CFG.cash); } catch (e) {} cp.textContent = t("copied"); };
  }

  function enhance() {
    try {
      const hd = document.querySelector("#app header");
      if (!hd) return;
      if (!hd.querySelector(".pc-chip")) {
        const b = document.createElement("button");
        b.className = "chip pc-chip"; b.textContent = t("btn"); b.onclick = openM;
        hd.insertBefore(b, hd.lastElementChild);
      }
      const named = (() => { try { return !!S.user.name; } catch (e) { return true; } })();
      if (named && typeof V !== "undefined" && V.v === "home" && !document.querySelector(".pc-banner")) {
        const d = document.createElement("div"); d.className = "card pc-banner";
        d.innerHTML = `<b>👑 ${t("ban")}</b><div class="mu">${t("bans")}</div><button class="btn" style="margin:0">${t("more")}</button>`;
        d.querySelector("button").onclick = openM;
        hd.after(d);
      }
    } catch (e) {}
  }
  if (typeof render === "function" && !render.__pc) {
    const r0 = render; render = function () { const x = r0.apply(this, arguments); enhance(); return x; }; render.__pc = 1;
  }
  enhance();
  window.YlaPrimeCoach = { open: openM };
})();
