/* Penjaga layar muat game Jelajah Tulung Singkip.
   Sengaja ditulis dengan JavaScript lama (ES5) dan terpisah dari skrip game, supaya tetap jalan di browser
   yang tidak sanggup menjalankan game. Tanpa penjaga ini, layar muat diam di "Mengunduh mesin 3D".
   Skrip game memberi tanda di #screen: data-boot="1" saat mulai jalan, "siap" saat selesai memuat. */
(function () {
  var scr = document.getElementById('screen'), ov = document.getElementById('ov'), msg = document.getElementById('lmsg');
  if (!scr || !ov || !msg) return;
  var KEY = 'jts-muat', galat = '', gagal = false, ss = null, sudah = false;
  var SARAN = 'Disarankan iPhone XR atau yang lebih baru, atau HP Android dengan RAM 3 GB ke atas, memakai Safari atau Chrome versi terbaru.';
  try { ss = window.sessionStorage; ss.getItem(KEY); } catch (e) { ss = null; }
  window.addEventListener('error', function (e) { if (!galat && e && e.message) galat = String(e.message).slice(0, 160); });
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function masihMuat() { var m = document.getElementById('lmsg'); return !!m && ov.contains(m); }
  function catat(text) { if (!gagal && masihMuat()) ov.appendChild(el('p', 'note', text)); }
  function lepas() { if (ss) try { ss.removeItem(KEY); } catch (e) {} }
  function fail(head, text) {
    if (gagal || !masihMuat()) return;
    gagal = true; lepas();
    var bar = document.getElementById('lbar'); if (bar) bar.style.display = 'none';
    msg.textContent = head;
    var lama = ov.querySelectorAll('.note'); for (var i = 0; i < lama.length; i++) ov.removeChild(lama[i]);
    ov.appendChild(el('p', 'note', text));
    if (galat) ov.appendChild(el('p', 'note', 'Keterangan teknis: ' + galat));
    var b = el('button', '', 'Muat ulang'); b.type = 'button';
    b.addEventListener('click', function () { location.reload(); });
    ov.appendChild(b);
  }
  /* Browser yang tidak mengenal sintaks game (misalnya iOS di bawah 13.4) langsung diberi pesan */
  var modern = true;
  try { modern = new Function('var a={b:[1]};return (a?.b?.[0]??0)===1&&(()=>true)()')(); } catch (e) { modern = false; }
  if (!modern) { fail('Browser ini terlalu lama untuk game 3D', 'Perbarui sistem HP, lalu buka halaman ini lagi. ' + SARAN); return; }
  /* Tanda di sessionStorage hidup selama halaman game terbuka. Tab yang mogok (biasanya karena memori HP habis)
     tidak sempat menghapusnya; pindah halaman atau muat ulang biasa menghapusnya lewat pagehide, jadi tidak salah tuduh. */
  if (ss) try {
    if (ss.getItem(KEY)) catat('Game sebelumnya berhenti mendadak. Kalau halaman terus memuat ulang sendiri, memori HP ini kemungkinan tidak cukup. Tutup aplikasi lain, lalu coba lagi.');
    ss.setItem(KEY, '1');
  } catch (e) {}
  window.addEventListener('pagehide', lepas);
  window.addEventListener('pageshow', function (e) { if (e.persisted && ss) try { ss.setItem(KEY, '1'); } catch (er) {} });
  function cek() {
    if (sudah) return; sudah = true;
    setTimeout(function () {
      if (!scr.getAttribute('data-boot')) { fail('Game gagal dimuat', 'Periksa sinyal internet, lalu muat ulang halaman. Kalau tetap begini, perbarui sistem HP atau coba di perangkat lain.'); return; }
      setTimeout(function () {
        if (scr.getAttribute('data-boot') !== 'siap') catat('Masih memuat. Kalau lama tidak berubah, HP ini mungkin terlalu berat untuk game 3D. Tutup aplikasi lain, lalu muat ulang.');
      }, 25000);
    }, 1000);
  }
  /* Skrip game (defer atau biasa) selalu selesai dijalankan sebelum DOMContentLoaded */
  if (document.readyState === 'complete') cek();
  else { document.addEventListener('DOMContentLoaded', cek); window.addEventListener('load', cek); }
})();
