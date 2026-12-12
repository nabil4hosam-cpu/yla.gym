import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect,
         onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, serverTimestamp }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyB9cThCMeZnK8RXdVflQpltnLamDh88uVY",
  authDomain: "ylagym-76f5d.firebaseapp.com",
  projectId: "ylagym-76f5d",
  storageBucket: "ylagym-76f5d.firebasestorage.app",
  messagingSenderId: "705758827864",
  appId: "1:705758827864:web:37918d95ef5335bb4d012d"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

const INTERNAL = "__yla_";
let currentUser = null, syncTimer = null, restoring = false;

const css = `
#yla-login{position:fixed;inset:0;z-index:99999;background:#0a0a0c;display:flex;align-items:center;justify-content:center;padding:24px;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;color:#fff}
#yla-login .card{width:100%;max-width:360px;text-align:center}
#yla-login h1{font-size:34px;margin:0 0 6px;letter-spacing:1px}
#yla-login h1 span{color:#39ff14}
#yla-login p{color:#9a9aa3;margin:0 0 28px;line-height:1.7;font-size:15px}
#yla-login button{width:100%;display:flex;align-items:center;justify-content:center;gap:10px;padding:14px;border:0;border-radius:14px;background:#39ff14;color:#0a0a0c;font-size:16px;font-weight:700;cursor:pointer}
#yla-login .err{color:#ff5470;font-size:13px;margin-top:14px;min-height:18px}
#yla-chip{position:fixed;top:calc(env(safe-area-inset-top,0px) + 10px);left:10px;z-index:9999;display:flex;align-items:center;gap:8px;background:#141418;border:1px solid #2a2a31;border-radius:999px;padding:4px 12px 4px 4px;color:#fff;font:13px system-ui,sans-serif}
#yla-chip img{width:28px;height:28px;border-radius:50%;object-fit:cover}
#yla-chip button{background:none;border:0;color:#39ff14;font-size:12px;cursor:pointer;padding:0 0 0 6px}
`;
const style = document.createElement("style"); style.textContent = css; document.head.appendChild(style);

const gLogo = `<svg width="20" height="20" viewBox="0 0 48 48"><path fill="#0a0a0c" d="M44.5 20H24v8.5h11.8C34.7 33.9 30.1 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 11.8 2 2 11.8 2 24s9.8 22 22 22c11 0 21-8 21-22 0-1.3-.2-2.7-.5-4z"/></svg>`;

function showLogin(msg = "") {
  removeChip();
  let el = document.getElementById("yla-login");
  if (!el) {
    el = document.createElement("div"); el.id = "yla-login";
    el.innerHTML = `<div class="card">
      <h1>Yla<span>.gym</span></h1>
      <p>سجّل دخولك مرة واحدة وبياناتك وتقدمك وجداولك تفضل معاك من أي جهاز.<br>Sign in once — your progress follows you on any device.</p>
      <button id="yla-google">${gLogo}<span>Continue with Google</span></button>
      <div class="err" id="yla-err"></div></div>`;
    document.body.appendChild(el);
    el.querySelector("#yla-google").onclick = loginGoogle;
  }
  el.querySelector("#yla-err").textContent = msg;
}
function hideLogin() { document.getElementById("yla-login")?.remove(); }
function removeChip() { document.getElementById("yla-chip")?.remove(); }
function showChip(u) {
  removeChip();
  const c = document.createElement("div"); c.id = "yla-chip";
  c.innerHTML = `<img alt="" src="${u.photoURL || ""}"><span></span><button>خروج</button>`;
  c.querySelector("span").textContent = u.displayName || u.email;
  c.querySelector("button").onclick = logout;
  document.body.appendChild(c);
}

async function loginGoogle() {
  try { await signInWithPopup(auth, provider); }
  catch (e) {
    if (["auth/popup-blocked", "auth/operation-not-supported-in-this-environment"].includes(e.code)) {
      return signInWithRedirect(auth, provider);
    }
    if (e.code !== "auth/popup-closed-by-user") showLogin("تعذّر تسجيل الدخول، حاول مرة أخرى.");
  }
}
async function logout() {
  await pushNow();
  localStorage.removeItem(INTERNAL + "uid");
  await signOut(auth);
}

function snapshot() {
  const out = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!k.startsWith(INTERNAL)) out[k] = localStorage.getItem(k);
  }
  return JSON.stringify(out);
}
async function pushNow() {
  if (!currentUser || restoring) return;
  clearTimeout(syncTimer);
  try {
    await setDoc(doc(db, "users", currentUser.uid), {
      profile: { name: currentUser.displayName || "", email: currentUser.email || "", photo: currentUser.photoURL || "" },
      data: snapshot(),
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch (e) { console.warn("sync failed", e); }
}
function schedulePush() { clearTimeout(syncTimer); syncTimer = setTimeout(pushNow, 2500); }

const _set = localStorage.setItem.bind(localStorage), _rem = localStorage.removeItem.bind(localStorage);
localStorage.setItem = (k, v) => { _set(k, v); if (!String(k).startsWith(INTERNAL)) schedulePush(); };
localStorage.removeItem = (k) => { _rem(k); if (!String(k).startsWith(INTERNAL)) schedulePush(); };
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") pushNow(); });

async function onLogin(user) {
  currentUser = user;
  window.YlaUser = { uid: user.uid, name: user.displayName || "", email: user.email || "", photo: user.photoURL || "" };
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);
  const firstOnThisDevice = localStorage.getItem(INTERNAL + "uid") !== user.uid;
  if (snap.exists() && snap.data().data && firstOnThisDevice) {
    restoring = true;
    const cloud = JSON.parse(snap.data().data);
    Object.keys(cloud).forEach(k => _set(k, cloud[k]));
    _set(INTERNAL + "uid", user.uid);
    location.reload(); return;
  }
  _set(INTERNAL + "uid", user.uid);
  if (!snap.exists()) await pushNow();
  hideLogin(); showChip(user);
  window.dispatchEvent(new CustomEvent("yla-auth", { detail: window.YlaUser }));
}

onAuthStateChanged(auth, (user) => {
  if (user) onLogin(user).catch(e => { console.error(e); hideLogin(); });
  else { currentUser = null; window.YlaUser = null; showLogin(); window.dispatchEvent(new CustomEvent("yla-auth", { detail: null })); }
});
