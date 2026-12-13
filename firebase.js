// Liga o sistema ao Firebase: login (Authentication) e dados (Cloud Firestore).
import { initializeApp, deleteApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, sendPasswordResetEmail, createUserWithEmailAndPassword, setPersistence, inMemoryPersistence, updatePassword, reauthenticateWithCredential, EmailAuthProvider } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc, setDoc, updateDoc, deleteDoc, getDoc, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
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
auth.languageCode = "pt-BR";
const DONO = "estampasaaz@gmail.com";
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
  // includeMetadataChanges: avisa quando os dados do aparelho são confirmados pelo servidor, mesmo sem mudança nos dados
  onSnapshot: (next, err) => onSnapshot(ref, { includeMetadataChanges: true }, s => next(wrapDoc(s)), e => err && err({ code: code(e), message: e.message }))
});
const db = {
  doc: p => mkDoc(doc(fs, p)),
  collection: p => {
    const c = collection(fs, p);
    return {
      path: p,
      doc: id => mkDoc(id ? doc(c, id) : doc(c)),
      onSnapshot: (next, err) => onSnapshot(c, { includeMetadataChanges: true }, s => next({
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
  let lado = 1200, q = 0.8, out = "";
  for (let t = 0; t < 6; t++) {
    const k = Math.min(1, lado / Math.max(im.naturalWidth, im.naturalHeight));
    const cv = document.createElement("canvas");
    cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k);
    const x = cv.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(im, 0, 0, cv.width, cv.height);
    out = cv.toDataURL("image/jpeg", q);
    if (out.length < 300000) break; // ~220 KB por imagem: cabe ~3x mais no 1 GiB gratuito
    lado = Math.round(lado * 0.8); q = Math.max(0.6, q - 0.06);
  }
  URL.revokeObjectURL(url);
  return out;
}
const assets = {
  // options.colecao: "artes" (padrão, artes de clientes) ou "fotos" (fotos do catálogo)
  upload: async (blob, options) => {
    const col = options && options.colecao === "fotos" ? "fotos" : "artes";
    const d = await comprimir(blob);
    const ref = doc(collection(fs, col));
    try { await setDoc(ref, { data: d, criado: new Date().toISOString() }); }
    catch (e) { throw { code: code(e) === "permission-denied" ? "upstream_auth" : "upstream_error", message: e.message }; }
    arteCache[col + "/" + ref.id] = d;
    return { id: ref.id, url: d, sizeBytes: d.length, contentType: "image/jpeg" };
  }
};
window.IMG = async (col, id) => {
  const k = col + "/" + id;
  if (arteCache[k]) return arteCache[k];
  const s = await getDoc(doc(fs, col, id));
  const d = s.exists() ? s.data().data : null;
  if (d) arteCache[k] = d;
  return d;
};
window.ARTE = id => window.IMG("artes", id);

// ---- login ----
// 1.14.0: a senha digitada fica só na memória até conferir a regra de senha (Configurações) e é apagada em seguida.
let senhaDigitada = null;
const regraSenha = r => ({ min: Math.max(6, Math.min(30, Math.round(+r.senhaMin) || 6)), forte: r.senhaForte === true });
const senhaFora = (pw, r) => { const g = regraSenha(r); return pw.length < g.min || (g.forte && !(/[a-zA-Z]/.test(pw) && /\d/.test(pw))); };
// Uso do sistema neste aparelho (para "sair sozinho depois de X dias sem usar").
const chaveUso = uid => "eaz-uso-" + uid;
let ultimoRegistro = 0;
const marcarUso = () => { const u = auth.currentUser; const t = Date.now(); if (!u || t - ultimoRegistro < 60000) return; ultimoRegistro = t; try { localStorage.setItem(chaveUso(u.uid), String(t)); } catch {} };
["pointerdown", "keydown"].forEach(ev => document.addEventListener(ev, marcarUso, { passive: true }));
let diasSessao = 0;
const sessaoVencida = uid => { if (!diasSessao) return false; let u = 0; try { u = +localStorage.getItem(chaveUso(uid)) || 0; } catch {} return u > 0 && Date.now() - u > diasSessao * 864e5; };
document.addEventListener("visibilitychange", () => { const u = auth.currentUser; if (document.visibilityState === "visible" && u && sessaoVencida(u.uid)) { avisoLogin(`Por segurança, entre de novo (mais de ${diasSessao} dia(s) sem usar).`); signOut(auth); } });
$("#lf").addEventListener("submit", async e => {
  e.preventDefault(); e.stopPropagation();
  const b = $("#lf button[type=submit]"); b.disabled = true; msg("");
  senhaDigitada = $("#lp").value;
  try { await signInWithEmailAndPassword(auth, $("#le").value.trim(), senhaDigitada); }
  catch (er) {
    senhaDigitada = null;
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

// ---- usuários e perfil ----
const authMsg = {
  "auth/email-already-in-use": "Esse e-mail já tem login. Se a pessoa foi desativada, reative-a na lista de usuários.",
  "auth/invalid-email": "E-mail inválido.",
  "auth/invalid-credential": "Senha atual incorreta.",
  "auth/wrong-password": "Senha atual incorreta.",
  "auth/weak-password": "A senha precisa ter pelo menos 6 caracteres.",
  "auth/too-many-requests": "Muitas tentativas. Aguarde alguns minutos.",
  "auth/requires-recent-login": "Por segurança, saia e entre de novo antes de trocar a senha.",
  "auth/network-request-failed": "Sem internet. Verifique a conexão."
};
const falha = e => { const m = authMsg[e && e.code]; return m ? new Error(m) : e; };
window.AUTHAPI = {
  // Cria o login numa instância separada do Firebase, para não desconectar quem está cadastrando.
  async criarUsuario(email) {
    const app2 = initializeApp(firebaseConfig, "cadastro-" + Date.now());
    const a2 = getAuth(app2);
    try {
      await setPersistence(a2, inMemoryPersistence);
      const senha = Array.from(crypto.getRandomValues(new Uint8Array(18)), b => (b % 36).toString(36)).join("") + "A1!";
      const cred = await createUserWithEmailAndPassword(a2, email, senha);
      await signOut(a2);
      return cred.user.uid;
    } catch (e) { throw falha(e); }
    finally { deleteApp(app2).catch(() => {}); }
  },
  // Troca obrigatória logo após o login (senha fora da regra).
  async trocarObrig(nova) {
    const u = auth.currentUser;
    try { await updatePassword(u, nova); }
    catch (e) {
      if (e && e.code === "auth/requires-recent-login" && senhaDigitada) {
        try { await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, senhaDigitada)); await updatePassword(u, nova); }
        catch (e2) { throw falha(e2); }
      } else throw falha(e);
    }
    senhaDigitada = null;
  },
  // "Desconectar todos os aparelhos": grava o horário do servidor; logins anteriores perdem o acesso (regras do banco).
  async revogarTodos() {
    try { await setDoc(doc(fs, "config", "regras"), { revogadoEm: serverTimestamp() }, { merge: true }); }
    catch (e) { throw { code: code(e), message: e.message }; }
  },
  async enviarLink(email) { try { await sendPasswordResetEmail(auth, email); } catch (e) { throw falha(e); } },
  async salvarPerfil(d) {
    const permitido = ["nome", "telefone", "cargo", "foto", "tema", "menu"], o = { atualizado: new Date().toISOString() };
    permitido.forEach(k => { if (k in d) o[k] = d[k]; });
    try { await updateDoc(doc(fs, "usuarios", auth.currentUser.uid), o); } catch (e) { throw { code: code(e), message: e.message }; }
  },
  async trocarSenha(atual, nova) {
    try {
      const u = auth.currentUser;
      await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, atual));
      await updatePassword(u, nova);
    } catch (e) { throw falha(e); }
  }
};

const avisoLogin = t => { try { sessionStorage.setItem("aviso", t); } catch {} };
try { const t = sessionStorage.getItem("aviso"); if (t) { msg(t); sessionStorage.removeItem("aviso"); } } catch {}

let iniciado = false;
onAuthStateChanged(auth, async user => {
  if (!user) { if (iniciado) location.reload(); document.body.classList.add("off"); return; }
  const ref = doc(fs, "usuarios", user.uid);
  let s;
  try { s = await getDoc(ref); } catch { s = null; }
  if (!s || !s.exists()) {
    if ((user.email || "").toLowerCase() === DONO) {
      await setDoc(ref, { nome: "Estampas de A a Z", email: DONO, nivel: "admin", ativo: true, criado: new Date().toISOString() });
      s = await getDoc(ref);
    } else {
      msg("Seu acesso ainda não foi liberado. Fale com o administrador.");
      await signOut(auth); return;
    }
  }
  if (s.data().ativo === false) { msg("Este usuário está desativado. Fale com o administrador."); await signOut(auth); return; }
  // 1.14.0: regras de acesso (Configurações)
  let regras = {};
  try { const r = await getDoc(doc(fs, "config", "regras")); regras = r.exists() ? r.data() : {}; } catch {}
  diasSessao = Math.round(+regras.sessaoDias) || 0;
  const loginAgora = senhaDigitada !== null;
  if (!loginAgora && sessaoVencida(user.uid)) { msg(`Por segurança, entre de novo (mais de ${diasSessao} dia(s) sem usar).`); await signOut(auth); return; }
  try { localStorage.setItem(chaveUso(user.uid), String(Date.now())); } catch {}
  let authTime = 0;
  try { authTime = (+(await user.getIdTokenResult()).claims.auth_time || 0) * 1000; } catch {}
  const trocar = loginAgora && senhaFora(senhaDigitada, regras);
  if (loginAgora && !trocar) senhaDigitada = null;
  onSnapshot(doc(fs, "config", "regras"), d => {
    const r = d.exists() ? d.data() : {};
    diasSessao = Math.round(+r.sessaoDias) || 0;
    const rv = r.revogadoEm && !d.metadata.hasPendingWrites && typeof r.revogadoEm.toMillis === "function" ? r.revogadoEm.toMillis() : 0;
    if (rv && authTime && rv > authTime) { avisoLogin("Todos os aparelhos foram desconectados pelo administrador. Entre de novo."); signOut(auth); }
  }, () => {});
  window.ME = { uid: user.uid, ...s.data(), email: user.email };
  document.body.classList.remove("off");
  onSnapshot(ref, d => {
    if (!d.exists() || d.data().ativo === false) { avisoLogin("Seu acesso foi desativado."); signOut(auth); return; }
    const antes = window.ME.nivel;
    window.ME = { uid: user.uid, ...d.data(), email: user.email };
    if (iniciado && antes !== window.ME.nivel) location.reload();
    else if (window.__refresh) window.__refresh();
  }, () => {});
  if (iniciado) return;
  iniciado = true;
  window.claude = { use: async k => ({ db, downloads, assets })[k] || null };
  window.__boot();
  if (trocar && window.abrirTrocaObrig) window.abrirTrocaObrig();
});
document.addEventListener("click", e => { if (e.target.closest("[data-sair]")) signOut(auth); });
