/* Penyimpanan hasil kuis di Firebase (proyek han-academy-mandarin) lewat REST API.
   Murid masuk otomatis sebagai pengguna anonim (tanpa login). */
(function () {
  const API_KEY = "AIzaSyDNrNY7LwBfnPqwK1wace1mweOf7hESlHA";
  const PROJECT = "han-academy-mandarin";
  const COL = "kuisHasil";
  const DOCS = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
  const TK = "ha_anon_token";

  async function token() {
    let t = null;
    try { t = JSON.parse(localStorage.getItem(TK)); } catch (e) {}
    const now = Date.now();
    if (t && t.idToken && t.exp > now + 60000) return t.idToken;
    let r, j;
    if (t && t.refreshToken) {
      r = await fetch(`https://securetoken.googleapis.com/v1/token?key=${API_KEY}`, {
        method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "grant_type=refresh_token&refresh_token=" + encodeURIComponent(t.refreshToken)
      });
      if (r.ok) {
        j = await r.json();
        t = { idToken: j.id_token, refreshToken: j.refresh_token, exp: now + (+j.expires_in) * 1000 };
        try { localStorage.setItem(TK, JSON.stringify(t)); } catch (e) {}
        return t.idToken;
      }
    }
    r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${API_KEY}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ returnSecureToken: true })
    });
    if (!r.ok) throw new Error("auth " + r.status);
    j = await r.json();
    t = { idToken: j.idToken, refreshToken: j.refreshToken, exp: now + (+j.expiresIn) * 1000 };
    try { localStorage.setItem(TK, JSON.stringify(t)); } catch (e) {}
    return t.idToken;
  }

  function enc(v) {
    if (v instanceof Date) return { timestampValue: v.toISOString() };
    if (typeof v === "number") return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
    if (typeof v === "boolean") return { booleanValue: v };
    return { stringValue: String(v) };
  }
  function dec(f) {
    if (!f) return null;
    if ("integerValue" in f) return +f.integerValue;
    if ("doubleValue" in f) return f.doubleValue;
    if ("timestampValue" in f) return new Date(f.timestampValue);
    if ("booleanValue" in f) return f.booleanValue;
    return f.stringValue ?? null;
  }

  /* data: objek datar (string / angka / Date) */
  async function simpan(data) {
    const fields = {};
    for (const k in data) fields[k] = enc(data[k]);
    const r = await fetch(`${DOCS}/${COL}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + (await token()) },
      body: JSON.stringify({ fields })
    });
    if (!r.ok) throw new Error("simpan " + r.status);
    return true;
  }

  /* semua hasil untuk satu kuis */
  async function ambil(kuis) {
    const r = await fetch(`${DOCS}:runQuery`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + (await token()) },
      body: JSON.stringify({ structuredQuery: {
        from: [{ collectionId: COL }],
        where: { fieldFilter: { field: { fieldPath: "kuis" }, op: "EQUAL", value: { stringValue: kuis } } },
        limit: 2000
      } })
    });
    if (!r.ok) throw new Error("ambil " + r.status);
    const rows = await r.json();
    return rows.filter(x => x.document).map(x => {
      const o = {}, f = x.document.fields || {};
      for (const k in f) o[k] = dec(f[k]);
      return o;
    });
  }

  window.HA_DB = { simpan, ambil };
})();
