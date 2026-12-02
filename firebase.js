// Liga o sistema ao Firebase: login (Authentication) e dados (Cloud Firestore).
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc, setDoc, deleteDoc, getDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const $ = s => document.querySelector(s);
const msg = t => { $("#lmsg").textContent = t || ""; };

if (!firebaseConfig.apiKey || firebaseConfig.apiKey === "COLE_AQUI") {
  msg("Falta configurar o Firebase: preencha o arquivo firebase-config.js (veja o README).");
  $("#lf").querySelectorAll("input,button").forEach(el => el.disabled = true);
  throw new Error("firebase-config.js não preenchido");
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
let fs;
try { fs = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) }); }
catch { fs = initializeFirestore(app, {}); }

// ---- adaptador com a mesma interface usada pelo sistema ----
const code = e => (e && e.code ? String(e.code).replace(/^firestore\//, "") : "unavailable");
const wrapDoc = s => ({ id: s.id, exists: s.exists(), data: () => s.data(), metadata: { fromCache: s.metadata.fromCache, hasPendingWrites: s.metadata.hasPendingWrites } });
const mkDoc = ref => ({
  id: ref.id, path: ref.path,
  set: o => setDoc(ref, o).catch(e => { throw { code: code(e), message: e.message }; }),
  delete: () => deleteDoc(ref).catch(e => { throw { code: code(e), message: e.message }; }),
  get: async () => wrapDoc(await getDoc(ref)),
  onSnapshot: (next, err) => onSnapshot(ref, s => next(wrapDoc(s)), e => err && err({ code: code(e), message: e.message }))
});
const db = {
  doc: p => mkDoc(doc(fs, p)),
  collection: p => {
    const c = collection(fs, p);
    return {
      path: p,
      doc: id => mkDoc(id ? doc(c, id) : doc(c)),
      onSnapshot: (next, err) => onSnapshot(c, s => next({
        docs: s.docs.map(wrapDoc), size: s.size, empty: s.empty,
        metadata: { fromCache: s.metadata.fromCache, hasPendingWrites: s.metadata.hasPendingWrites }
      }), e => err && err({ code: code(e), message: e.message }))
    };
  }
};

// ---- downloads: PDF, CSV e backup ----
const downloads = {
  save: async ({ filename, data }) => {
    const blob = data instanceof Blob ? data : new Blob([data]);
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement("a"), { href: url, download: filename });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    return { status: "saved" };
  }
};

// ---- artes: imagem reduzida e guardada no Firestore (sem Cloud Storage, que exige plano pago) ----
const arteCache = {};
async function comprimir(blob) {
  const url = URL.createObjectURL(blob);
  const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
  let lado = 1400, q = 0.82, out = "";
  for (let t = 0; t < 6; t++) {
    const k = Math.min(1, lado / Math.max(im.naturalWidth, im.naturalHeight));
    const cv = document.createElement("canvas");
    cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k);
    const x = cv.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(im, 0, 0, cv.width, cv.height);
    out = cv.toDataURL("image/jpeg", q);
    if (out.length < 700000) break;
    lado = Math.round(lado * 0.8); q = Math.max(0.6, q - 0.06);
  }
  URL.revokeObjectURL(url);
  return out;
}
const assets = {
  upload: async blob => {
    const d = await comprimir(blob);
    const ref = doc(collection(fs, "artes"));
    try { await setDoc(ref, { data: d, criado: new Date().toISOString() }); }
    catch (e) { throw { code: code(e) === "permission-denied" ? "upstream_auth" : "upstream_error", message: e.message }; }
    arteCache[ref.id] = d;
    return { id: ref.id, url: d, sizeBytes: d.length, contentType: "image/jpeg" };
  }
};
window.ARTE = async id => {
  if (arteCache[id]) return arteCache[id];
  const s = await getDoc(doc(fs, "artes", id));
  const d = s.exists() ? s.data().data : null;
  if (d) arteCache[id] = d;
  return d;
};

// ---- login ----
$("#lf").addEventListener("submit", async e => {
  e.preventDefault(); e.stopPropagation();
  const b = $("#lf button[type=submit]"); b.disabled = true; msg("");
  try { await signInWithEmailAndPassword(auth, $("#le").value.trim(), $("#lp").value); }
  catch (er) {
    msg({ "auth/invalid-credential": "E-mail ou senha incorretos.", "auth/invalid-email": "E-mail inválido.", "auth/user-disabled": "Usuário desativado.",
      "auth/too-many-requests": "Muitas tentativas. Aguarde alguns minutos.", "auth/network-request-failed": "Sem internet. Verifique a conexão." }[er.code] || "Não foi possível entrar.");
  }
  b.disabled = false;
}, true);
$("#lreset").addEventListener("click", async () => {
  const em = $("#le").value.trim();
  if (!em) { msg("Digite seu e-mail e clique de novo em “Esqueci a senha”."); return; }
  try { await sendPasswordResetEmail(auth, em); msg("Enviamos um link para redefinir a senha. Confira seu e-mail."); }
  catch { msg("Não foi possível enviar o e-mail de redefinição."); }
});

let iniciado = false;
onAuthStateChanged(auth, user => {
  if (!user) { if (iniciado) location.reload(); document.body.classList.add("off"); return; }
  document.body.classList.remove("off");
  document.querySelectorAll(".who").forEach(el => el.textContent = user.email);
  if (iniciado) return;
  iniciado = true;
  window.claude = { use: async k => ({ db, downloads, assets })[k] || null };
  window.__boot();
});
document.addEventListener("click", e => { if (e.target.closest("[data-sair]")) signOut(auth); });
