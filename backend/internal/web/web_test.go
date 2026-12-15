package web

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/bariqpriyadi/aksaradesa-tulungsigkip-kmitera-2026/backend/internal/content"
)

func newApp(t *testing.T, base string) http.Handler {
	t.Helper()
	a, err := New(Options{FrontendDir: "../../../frontend", DataDir: "../../data", BasePath: base, SiteURL: "https://example.test" + base, Version: "test"})
	if err != nil {
		t.Fatal(err)
	}
	return a.Handler()
}

func get(h http.Handler, path string) *httptest.ResponseRecorder {
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, path, nil))
	return rec
}

func TestEveryPageRenders(t *testing.T) {
	a, err := New(Options{FrontendDir: "../../../frontend", DataDir: "../../data", SiteURL: "https://example.test", Version: "test"})
	if err != nil {
		t.Fatal(err)
	}
	h := a.Handler()
	for _, p := range a.Paths() {
		rec := get(h, p)
		if rec.Code != http.StatusOK {
			t.Errorf("%s: HTTP %d", p, rec.Code)
			continue
		}
		body := rec.Body.String()
		for _, want := range []string{"<main", "<h1", `rel="canonical" href="https://example.test` + p + `"`, "application/ld+json"} {
			if !strings.Contains(body, want) {
				t.Errorf("%s: missing %q", p, want)
			}
		}
		if strings.Count(body, "<h1") != 1 {
			t.Errorf("%s: expected exactly one <h1>", p)
		}
		if strings.ContainsAny(body, "\u2014\u2013") {
			t.Errorf("%s: contains an em or en dash", p)
		}
	}
}

func TestRouting(t *testing.T) {
	h := newApp(t, "")
	cases := []struct {
		path string
		code int
		loc  string
	}{
		{"/", http.StatusFound, "/2026/"},
		{"/2026/tentang", http.StatusMovedPermanently, "/2026/tentang/"},
		{"/1999/", http.StatusNotFound, ""},
		{"/2026/tentang/tidak-ada/", http.StatusNotFound, ""},
		{"/2026/berita/tidak-ada/", http.StatusNotFound, ""},
		{"/2026/belanja/", http.StatusOK, ""},
		{"/2026/belanja/abon-lele/", http.StatusOK, ""},
		{"/2026/belanja/tidak-ada/", http.StatusNotFound, ""},
		{"/sitemap.xml", http.StatusOK, ""},
		{"/api/2026", http.StatusOK, ""},
		{"/static/css/main.css", http.StatusOK, ""},
	}
	for _, c := range cases {
		rec := get(h, c.path)
		if rec.Code != c.code {
			t.Errorf("%s: HTTP %d, want %d", c.path, rec.Code, c.code)
		}
		if c.loc != "" && rec.Header().Get("Location") != c.loc {
			t.Errorf("%s: Location %q, want %q", c.path, rec.Header().Get("Location"), c.loc)
		}
	}
}

func TestBasePath(t *testing.T) {
	h := newApp(t, "/repo")
	rec := get(h, "/repo/2026/")
	if rec.Code != http.StatusOK {
		t.Fatalf("HTTP %d", rec.Code)
	}
	body := rec.Body.String()
	for _, want := range []string{`href="/repo/2026/tentang/"`, `/repo/static/css/main.css`} {
		if !strings.Contains(body, want) {
			t.Errorf("missing %q", want)
		}
	}
}

func TestShowcaseDocs(t *testing.T) {
	photo := func(title string) content.DocItem {
		return content.DocItem{Title: title, Image: content.Image{Src: "img/" + title + ".webp"}}
	}
	ph := content.DocItem{Title: "ph"}
	groups := []content.DocGroup{
		{DocCategory: content.DocCategory{Slug: "a", Name: "A"}, Items: []content.DocItem{photo("a1"), ph, photo("a2")}},
		{DocCategory: content.DocCategory{Slug: "b", Name: "B"}, Items: []content.DocItem{ph, ph}},
		{DocCategory: content.DocCategory{Slug: "c", Name: "C"}, Items: []content.DocItem{photo("c1")}},
	}
	var got []string
	for _, d := range showcaseDocs(groups, 10) {
		got = append(got, d.Title+"/"+d.CategoryName)
	}
	if want := "a1/A c1/C a2/A"; strings.Join(got, " ") != want {
		t.Errorf("showcaseDocs = %v, want %s (photos only, one category at a time)", got, want)
	}
	only := showcaseDocs(groups[1:2], 10)
	if len(only) != 2 {
		t.Errorf("without photos showcaseDocs gave %d items, want the 2 placeholders", len(only))
	}
}

func TestRupiah(t *testing.T) {
	cases := map[string]int{"Rp 35.000": 35000, "Rp10.000": 10000}
	for in, want := range cases {
		if got, ok := rupiah(in); !ok || got != want {
			t.Errorf("rupiah(%q) = %d, %v; want %d", in, got, ok, want)
		}
	}
	for _, in := range []string{"", "35.000", "Rp"} {
		if _, ok := rupiah(in); ok {
			t.Errorf("rupiah(%q) should fail", in)
		}
	}
}

// The shelf carries what its search, sort and filter need, and the link block of the
// Aksara Peduli section opens BIMA.
func TestShopToolsAndLinkBlock(t *testing.T) {
	h := newApp(t, "")
	shop := get(h, "/2026/belanja/").Body.String()
	for _, want := range []string{`data-shop-q`, `data-shop-sort`, `data-filter="olahan-lele"`, `data-price="35000"`, `data-price="0"`, `data-name="Abon lele"`} {
		if !strings.Contains(shop, want) {
			t.Errorf("belanja page lacks %s", want)
		}
	}
	about := get(h, "/2026/tentang/aksara-peduli/").Body.String()
	if !strings.Contains(about, `href="https://bima.kemdiktisaintek.go.id/"`) {
		t.Error("Aksara Peduli page lacks the BIMA link")
	}
}

func TestInitialsSkipHonorifics(t *testing.T) {
	for name, want := range map[string]string{"Dr. Eng. Feerzet Achmad": "FA", "Ir. M. Bobby Rahman": "BR", "Dean Corio": "DC"} {
		if got := initials(name); got != want {
			t.Errorf("initials(%q) = %q, want %q", name, got, want)
		}
	}
	// Lecturers have photos now; their cards show the picture, not the initials.
	body := get(newApp(t, ""), "/2026/tentang/personalia/").Body.String()
	for _, want := range []string{"img/2026/dosen/feerzet-achmad.webp", "img/2026/dosen/dean-corio.webp", "img/2026/dosen/bobby-rahman.webp"} {
		if !strings.Contains(body, want) {
			t.Errorf("personalia tidak memuat %s", want)
		}
	}
	// Jabatan fungsional dan struktural dosen tidak ditampilkan.
	for _, gone := range []string{"Lektor", "Wakil Rektor"} {
		if strings.Contains(body, gone) {
			t.Errorf("personalia masih memuat %q", gone)
		}
	}
}

// Tombol Pesan membuka WhatsApp. Nomornya tidak ada di repo: tanpa nomor, wa.me membiarkan
// pembeli memilih chat; nomor dari luar repo (AKSARA_WA) dipakai kalau diberikan.
func TestOrderWhatsApp(t *testing.T) {
	body := get(newApp(t, ""), "/2026/belanja/").Body.String()
	if !strings.Contains(body, "https://wa.me/?text=") || strings.Contains(body, "ig.me/m/") {
		t.Error("tombol Pesan belum mengarah ke wa.me tanpa nomor")
	}
	a, err := New(Options{FrontendDir: "../../../frontend", DataDir: "../../data", SiteURL: "https://example.test", Version: "test", OrderWhatsApp: "0800-000-000"})
	if err != nil {
		t.Fatal(err)
	}
	body = get(a.Handler(), "/2026/belanja/").Body.String()
	if !strings.Contains(body, "https://wa.me/62800000000?text=") {
		t.Error("nomor dari AKSARA_WA tidak dipakai")
	}
}

// The home page has a short game band between the pond photo and the products, linking to the game.
func TestHomeGameBand(t *testing.T) {
	h := newApp(t, "/repo")
	body := get(h, "/repo/2026/").Body.String()
	band := strings.Index(body, `class="band band-ink game-band`)
	photo := strings.Index(body, `img/2026/foto/kolam-bioflok.webp`)
	products := strings.Index(body, `id="produk-title"`)
	if band < 0 {
		t.Fatal("home page has no game band")
	}
	if !(photo < band && band < products) {
		t.Errorf("game band should sit between the pond photo and the products (photo %d, band %d, products %d)", photo, band, products)
	}
	section := body[band:products]
	for _, want := range []string{`href="/repo/2026/program/jelajah-desa/"`, "Main sekarang", "Main Jelajah Desa",
		`<source src="/repo/static/video/jelajah-desa.webm" type="video/webm">`, `poster="/repo/static/video/jelajah-desa-poster.webp"`,
		`data-loop-toggle`, `<strong>16</strong>`} {
		if !strings.Contains(section, want) {
			t.Errorf("game band missing %q", want)
		}
	}
	if strings.Count(body, "<h1") != 1 {
		t.Error("home page should keep a single h1")
	}
}

// The hero plays the team's video from the site itself: the light file first, the sharper one for
// the script to swap in, a poster from the video, and a link to the full video with sound on
// YouTube. The YouTube player is not loaded when the site has its own file.
func TestHomeHeroVideo(t *testing.T) {
	h := newApp(t, "/repo")
	body := get(h, "/repo/2026/").Body.String()
	hero := strings.Index(body, `<section class="hero"`)
	end := strings.Index(body, `id="latar-title"`)
	if hero < 0 || end < hero {
		t.Fatal("home page has no hero section")
	}
	section := body[hero:end]
	for _, want := range []string{`<video class="hero-media" autoplay muted loop playsinline`, `data-hero-video`,
		`<source src="/repo/static/video/profil-360p.mp4" type="video/mp4">`, `data-src-high="/repo/static/video/profil-480p.mp4"`,
		`poster="/repo/static/video/profil-youtube-poster.webp"`, `data-video-toggle`,
		`href="https://www.youtube.com/watch?v=rjVrhvGNbLA"`, "Tonton dengan suara"} {
		if !strings.Contains(section, want) {
			t.Errorf("hero missing %q", want)
		}
	}
	if strings.Contains(section, "data-hero-yt") {
		t.Error("hero should not load the YouTube player when the site has its own video file")
	}
}

// The game page carries only the game: the 3D screen, its own scripts and links that stay on the
// site (base path included), and none of the design notes from the minigame prototype.
func TestGamePage(t *testing.T) {
	h := newApp(t, "/repo")
	rec := get(h, "/repo/2026/program/jelajah-desa/")
	if rec.Code != http.StatusOK {
		t.Fatalf("HTTP %d", rec.Code)
	}
	body := rec.Body.String()
	for _, want := range []string{
		`id="screen"`, `id="ov"`, `/repo/static/game/three.min.js`, `/repo/static/game/jelajah.js`,
		`/repo/static/game/jelajah.css`, `data-site="/repo/2026/"`, `data-shop="/repo/2026/belanja/"`,
		"Game ini karya ilustrasi", "Perangkat yang disarankan: iPhone XR",
	} {
		if !strings.Contains(body, want) {
			t.Errorf("missing %q", want)
		}
	}
	// Penjaga layar muat harus dimuat sebelum mesin 3D dan skrip game, supaya tetap jalan kalau keduanya gagal
	if g, th := strings.Index(body, "/repo/static/game/jaga.js"), strings.Index(body, "/repo/static/game/three.min.js"); g < 0 || g > th {
		t.Errorf("jaga.js must load before three.min.js (jaga at %d, three at %d)", g, th)
	}
	for _, notWant := range []string{"Perlu dicek", "Tujuh alat", "fonts.googleapis.com", "cdnjs.cloudflare.com"} {
		if strings.Contains(body, notWant) {
			t.Errorf("game page should not contain %q", notWant)
		}
	}
	prog := get(h, "/repo/2026/program/").Body.String()
	if !strings.Contains(prog, `href="/repo/2026/program/jelajah-desa/"`) || strings.Contains(prog, "Segera hadir") {
		t.Error("program page should link to the game instead of saying it is coming soon")
	}
}

// Coverage by other media shows on the news page and on the home page as a card that opens the
// original in a new tab.
func TestNewsCoverage(t *testing.T) {
	h := newApp(t, "/repo")
	for _, path := range []string{"/repo/2026/berita/", "/repo/2026/"} {
		body := get(h, path).Body.String()
		for _, want := range []string{
			`href="https://rri.co.id/regional/2978192/mahasiswa-kembangkan-pertanian-terpadu-berbasis-plts-di-lampung-utara" target="_blank" rel="noopener"`,
			"Mahasiswa Kembangkan Pertanian Terpadu Berbasis PLTS di Lampung Utara", "<span>RRI</span>",
		} {
			if !strings.Contains(body, want) {
				t.Errorf("%s missing %q", path, want)
			}
		}
	}
}

func TestSameTitle(t *testing.T) {
	c := "Mahasiswa Kembangkan Pertanian Terpadu Berbasis PLTS di Lampung Utara"
	for _, s := range []string{c, "mahasiswa kembangkan  pertanian terpadu berbasis PLTS di Lampung Utara", c + " - RRI"} {
		if !sameTitle(s, c) {
			t.Errorf("sameTitle(%q) = false", s)
		}
	}
	if sameTitle("Mahasiswa Kembangkan Pertanian Terpadu", c) {
		t.Error("a shorter headline is not the same story")
	}
}

func TestPola(t *testing.T) {
	for _, c := range []struct{ name, in, want string }{
		{"two white bands in a row are patterned together",
			`<div class="band band-white"></div><div class="band band-white"></div><div class="band band-green"></div>`,
			`<div class="band band-white pola"></div><div class="band band-white pola"></div><div class="band band-green"></div>`},
		{"white and paper are different colours: never both patterned, the earlier one wins a tie",
			`<section class="image-band"></section><div class="band band-white"></div><div class="band band-paper"></div><div class="band band-green"></div>`,
			`<section class="image-band"></section><div class="band band-white pola"></div><div class="band band-paper"></div><div class="band band-green pola"></div>`},
		{"a single band below a page hero stays plain",
			`<header class="page-hero"></header><div class="band band-white"></div><div class="band-head"></div><nav class="band band-ink"></nav>`,
			`<header class="page-hero"></header><div class="band band-white"></div><div class="band-head"></div><nav class="band band-ink pola"></nav>`},
		{"a group of several bands goes before the single bands around it",
			`<div class="band band-green"></div><div class="band band-white"></div><div class="band band-white"></div><div class="band band-ink"></div>`,
			`<div class="band band-green"></div><div class="band band-white pola"></div><div class="band band-white pola"></div><div class="band band-ink"></div>`},
	} {
		if got := string(pola([]byte(c.in))); got != c.want {
			t.Errorf("%s:\n got %s\nwant %s", c.name, got, c.want)
		}
	}

	// On every page: neighbouring blocks of different colours (white and paper included) are
	// never both patterned, neighbouring bands of the same colour are patterned alike, and some
	// bands carry the batik.
	a, err := New(Options{FrontendDir: "../../../frontend", DataDir: "../../data", SiteURL: "https://example.test", Version: "test"})
	if err != nil {
		t.Fatal(err)
	}
	h := a.Handler()
	total := 0
	for _, p := range a.Paths() {
		body := get(h, p).Body.String()
		prevPatterned, prevTone := false, ""
		for _, m := range classAttr.FindAllStringSubmatch(body, -1) {
			classes := strings.Fields(m[1])
			kind := blockKind(classes)
			if kind == notBlock {
				continue
			}
			marked := hasClass(classes, "pola")
			if marked {
				total++
			}
			tone := ""
			if kind == bandBlock {
				tone = bandTone(classes)
			}
			patterned := kind == headBlock || marked
			switch {
			case tone != "" && tone == prevTone && patterned != prevPatterned:
				t.Errorf("%s: %q is patterned unlike the band of the same colour above it", p, m[1])
			case tone != prevTone && patterned && prevPatterned:
				t.Errorf("%s: %q is patterned right after another patterned block", p, m[1])
			}
			prevPatterned, prevTone = patterned, tone
		}
	}
	if total == 0 {
		t.Error("no band carries the batik")
	}
	body := get(h, "/2026/tentang/").Body.String()
	for _, want := range []string{`band band-white about-split pola`, `band band-paper pola`} {
		if !strings.Contains(body, want) {
			t.Errorf("tentang: missing %q", want)
		}
	}
}
