/* Permainan Kelompok 5W1H – data & pembagian (sama di HP murid dan layar guru) */
window.GAME = (function(){
  const WORDS = [["sedang","正在"],["lagi","正在（口语）"],["produksi","生产"],["perusahaan","公司"],["PT","有限公司（PT）"],
   ["selai","果酱"],["ganti produksi","换产"],["nanas","菠萝"],["stroberi","草莓"],["coklat","巧克力"],["santan","椰浆"],
   ["roti lembut","软面包"],["angkat","搬；抬"],["kotor","脏"],["baru","新的"],["bersih","干净"],["cuci","洗"],["kue","糕点；蛋糕"],
   ["biskuit","饼干"],["matcha","抹茶"],["keripik kentang BBQ","烧烤味薯片"],["tidak ada","没有"],["ada","有"],["hari ini","今天"],
   ["besok","明天"],["salah","错"],["lembur","加班"],["sudah","已经"],["bagus","好；很好"]];
  const W1H = [["Siapa","谁"],["Apa","什么"],["Di mana","在哪里"],["Kapan","什么时候"],["Mengapa","为什么"],["Bagaimana","怎么样／怎么"]];
  // anggota ke-1..5 dalam kelompok bertanggung jawab atas kata tanya ini
  const ROLE = [[0],[1],[2],[3],[4,5]];
  const GROUPS = 5, SIZE = 5, N = GROUPS * SIZE;
  const COLORS = ["#e4572e","#2f8aa3","#2a9d5c","#8e5bd6","#e3a018"];
  function rng(seed){ let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function seedOf(code){ let h = 2166136261; for (const c of String(code).trim()) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function shuffle(arr, r){ const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  /* hasil: susunan[absen] = {group, member, word, roles} */
  function deal(code){
    const r = rng(seedOf(code));
    const seat = shuffle([...Array(N)].map((_, i) => i + 1), r);   // absen yang menempati posisi 0..24
    const words = shuffle(WORDS, r).slice(0, N);
    const out = {}, groups = [...Array(GROUPS)].map(() => []);
    seat.forEach((absen, p) => {
      const g = Math.floor(p / SIZE), m = p % SIZE;
      const it = { absen, group: g + 1, member: m + 1, word: words[p], roles: ROLE[m].map(k => W1H[k]) };
      out[absen] = it; groups[g].push(it);
    });
    return { byAbsen: out, groups };
  }
  return { WORDS, W1H, GROUPS, SIZE, N, COLORS, deal };
})();
