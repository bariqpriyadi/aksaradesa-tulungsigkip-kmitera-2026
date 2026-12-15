// Package web renders the site on the server (html/template) and serves a small JSON API.
// The same handler is used by cmd/server (live) and cmd/export (static files for GitHub Pages).
package web

import (
	"context"
	"encoding/json"
	"fmt"
	"html/template"
	"log"
	"net/http"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/bariqpriyadi/aksaradesa-tulungsigkip-kmitera-2026/backend/internal/content"
	"github.com/bariqpriyadi/aksaradesa-tulungsigkip-kmitera-2026/backend/internal/news"
)

type Options struct {
	FrontendDir string // folder with templates/, icons/ and static/
	DataDir     string // folder with site.json and <year>/
	Drafts      bool   // also load year folders marked as drafts (local preview only)
	BasePath    string // "" at a domain root, "/repo-name" on GitHub Pages
	SiteURL     string // absolute URL including BasePath, for canonical links and sitemap
	Version     string
	News        *news.Client // nil disables Google News
	Dev         bool         // reload templates and data on every request
	// OrderWhatsApp is the shop's WhatsApp order number, given from outside the public
	// repository (the AKSARA_WA environment variable). It overrides belanja.json.
	OrderWhatsApp string
}

type App struct {
	opt   Options
	store *content.Store
	tmpl  map[string]*template.Template
	icons map[string]template.HTML
}

func New(opt Options) (*App, error) {
	opt.BasePath = strings.TrimRight(opt.BasePath, "/")
	opt.SiteURL = strings.TrimRight(opt.SiteURL, "/")
	a := &App{opt: opt}
	return a, a.reload()
}

func (a *App) reload() error {
	st, err := content.Load(a.opt.DataDir, a.opt.Drafts)
	if err != nil {
		return err
	}
	if a.opt.OrderWhatsApp != "" {
		for _, y := range st.Years {
			y.Shop.Order.WhatsApp = a.opt.OrderWhatsApp
		}
	}
	a.store = st
	if err := a.loadIcons(); err != nil {
		return err
	}
	return a.loadTemplates()
}

// Page is what every template receives.
type Page struct {
	Site        *content.Site
	Y           *content.Year
	Year        int
	Title       string // document title without the site name
	Description string
	Path        string // canonical path, e.g. /2026/tentang/
	Nav         string // active navigation key
	Overlay     bool   // header starts transparent over a full-bleed hero
	Crumbs      []Crumb
	Image       string // Open Graph image path (relative to /static/)
	LD          []any  // JSON-LD objects
	Version     string
	Data        any
}

// Latest is the newest year with content. Pages of older years are an archive: their
// header says so and links to the newest year.
func (p *Page) Latest() int { return p.Site.Years[0] }

type Crumb struct {
	Name string
	Path string
}

// NewsCard is an in-house article or a Google News result.
type NewsCard struct {
	Title    string
	Summary  string
	URL      string // site path for in-house, absolute for external
	Source   string
	Date     time.Time
	External bool
	Image    content.Image
}

var navItems = []struct{ Key, Label, Path string }{
	{"beranda", "Beranda", ""},
	{"tentang", "Tentang", "tentang/"},
	{"program", "Program", "program/"},
	{"belanja", "Belanja", "belanja/"},
	{"panduan", "Panduan", "panduan/"},
	{"berita", "Berita", "berita/"},
	{"dokumentasi", "Dokumentasi", "dokumentasi/"},
}

// NavItem is used by the header template. Children fill the dropdown on wide screens.
type NavItem struct {
	Key, Label, Path string
	Children         []NavLink
}

// NavLink is one entry of a dropdown.
type NavLink struct{ Label, Path string }

func (p *Page) NavItems() []NavItem {
	out := make([]NavItem, len(navItems))
	for i, n := range navItems {
		path := fmt.Sprintf("/%d/%s", p.Year, n.Path)
		out[i] = NavItem{Key: n.Key, Label: n.Label, Path: path}
		if p.Y != nil {
			out[i].Children = navChildren(n.Key, path, p.Y)
		}
	}
	return out
}

// navChildren lists the pages and sections a top-level item opens onto.
func navChildren(key, path string, y *content.Year) []NavLink {
	var out []NavLink
	switch key {
	case "tentang":
		for _, s := range y.About.Sections {
			out = append(out, NavLink{s.Title, path + s.Slug + "/"})
		}
	case "program":
		for _, pr := range y.Program.Programs {
			out = append(out, NavLink{pr.Title, path + "#" + pr.Slug})
		}
		if y.Program.Shop.Title != "" {
			out = append(out, NavLink{y.Program.Shop.Title, path + "#belanja"})
		}
		if y.Program.Game.Title != "" {
			out = append(out, NavLink{y.Program.Game.Title, path + "jelajah-desa/"})
		}
	case "dokumentasi":
		for _, g := range y.Docs.Groups() {
			out = append(out, NavLink{g.Name, path + "#" + g.Slug})
		}
	}
	return out
}

func (a *App) page(y *content.Year, path, nav, title, desc string) *Page {
	p := &Page{
		Site: &a.store.Site, Y: y, Path: path, Nav: nav, Title: title,
		Description: desc, Version: a.opt.Version, Image: "video/profil-poster.webp",
	}
	if y != nil {
		p.Year = y.Year
	} else {
		p.Year = a.store.Latest()
	}
	if p.Description == "" {
		p.Description = a.store.Site.Description
	}
	p.LD = append(p.LD, map[string]any{
		"@context": "https://schema.org",
		"@type":    "Organization",
		"name":     a.store.Site.Name,
		"url":      a.opt.SiteURL + "/",
		"logo":     a.opt.SiteURL + "/static/img/logo/bina-desa.webp",
		"address":  strings.Join(a.store.Site.Address, ", "),
		"parentOrganization": map[string]any{
			"@type": "CollegeOrUniversity", "name": "Institut Teknologi Sumatera", "url": "https://www.itera.ac.id",
		},
	})
	return p
}

func (p *Page) addCrumbs(siteURL string, c ...Crumb) {
	p.Crumbs = append([]Crumb{{"Beranda", fmt.Sprintf("/%d/", p.Year)}}, c...)
	items := make([]any, len(p.Crumbs))
	for i, c := range p.Crumbs {
		items[i] = map[string]any{"@type": "ListItem", "position": i + 1, "name": c.Name, "item": siteURL + c.Path}
	}
	p.LD = append(p.LD, map[string]any{"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": items})
}

// ---- Routing ----

func (a *App) Handler() http.Handler {
	mux := http.NewServeMux()
	static := http.StripPrefix("/static/", http.FileServer(http.Dir(filepath.Join(a.opt.FrontendDir, "static"))))
	mux.Handle("GET /static/", cacheFor(static, a.opt.Dev))

	mux.HandleFunc("GET /{$}", func(w http.ResponseWriter, r *http.Request) {
		http.Redirect(w, r, fmt.Sprintf("%s/%d/", a.opt.BasePath, a.store.Latest()), http.StatusFound)
	})
	mux.HandleFunc("GET /robots.txt", a.robots)
	mux.HandleFunc("GET /sitemap.xml", a.sitemap)

	mux.HandleFunc("GET /api/site", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, map[string]any{"site": a.store.Site, "years": a.store.Site.Years, "version": a.opt.Version})
	})
	mux.HandleFunc("GET /api/{year}", a.apiYear)
	mux.HandleFunc("GET /api/{year}/berita", a.apiNews)

	// Year pages live in their own mux so /{year}/ does not clash with /static/ and /api/.
	pages := http.NewServeMux()
	pages.HandleFunc("GET /{year}/{$}", a.year(a.home))
	pages.HandleFunc("GET /{year}/tentang/{$}", a.year(a.about))
	pages.HandleFunc("GET /{year}/tentang/{slug}/{$}", a.year(a.aboutDetail))
	pages.HandleFunc("GET /{year}/program/{$}", a.year(a.program))
	pages.HandleFunc("GET /{year}/program/jelajah-desa/{$}", a.year(a.game))
	pages.HandleFunc("GET /{year}/belanja/{$}", a.year(a.shop))
	pages.HandleFunc("GET /{year}/belanja/{slug}/{$}", a.year(a.product))
	pages.HandleFunc("GET /{year}/panduan/{$}", a.year(a.guide))
	pages.HandleFunc("GET /{year}/berita/{$}", a.year(a.newsList))
	pages.HandleFunc("GET /{year}/berita/{slug}/{$}", a.year(a.article))
	pages.HandleFunc("GET /{year}/dokumentasi/{$}", a.year(a.docs))

	pages.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) { a.NotFound(w) })
	mux.Handle("/", pages)

	var h http.Handler = trailingSlash(mux, a.opt.BasePath)
	if a.opt.Dev {
		h = a.devReload(h)
	}
	if a.opt.BasePath != "" {
		h = http.StripPrefix(a.opt.BasePath, h)
	}
	return h
}

type yearHandler func(w http.ResponseWriter, r *http.Request, y *content.Year) (string, *Page, error)

func (a *App) year(h yearHandler) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		n, err := strconv.Atoi(r.PathValue("year"))
		y, ok := a.store.Years[n]
		if err != nil || !ok {
			a.NotFound(w)
			return
		}
		name, p, err := h(w, r, y)
		if err != nil {
			log.Printf("%s: %v", r.URL.Path, err)
			http.Error(w, "Terjadi kesalahan", http.StatusInternalServerError)
			return
		}
		if p == nil {
			a.NotFound(w)
			return
		}
		a.write(w, http.StatusOK, name, p)
	}
}

func (a *App) write(w http.ResponseWriter, status int, name string, p *Page) {
	b, err := a.render(name, p)
	if err != nil {
		log.Printf("render %s: %v", name, err)
		http.Error(w, "Terjadi kesalahan", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.WriteHeader(status)
	w.Write(b)
}

func (a *App) NotFound(w http.ResponseWriter) {
	p := a.page(a.store.Years[a.store.Latest()], "/404/", "", "Halaman tidak ditemukan", "")
	a.write(w, http.StatusNotFound, "notfound", p)
}

// ---- Pages ----

type homeData struct {
	News []NewsCard
	Docs []DocCard
}

// DocCard is a documentation item with its category name, for the landing showcase.
type DocCard struct {
	content.DocItem
	CategoryName string
}

// showcaseDocs picks up to n items, taking one from each category in turn so the
// landing showcase shows every activity instead of only the first one. Once any
// category has real photos, placeholders are left out.
func showcaseDocs(groups []content.DocGroup, n int) []DocCard {
	var withPhotos []content.DocGroup
	for _, g := range groups {
		var items []content.DocItem
		for _, it := range g.Items {
			if it.Image.Src != "" {
				items = append(items, it)
			}
		}
		if len(items) > 0 {
			g.Items = items
			withPhotos = append(withPhotos, g)
		}
	}
	if len(withPhotos) > 0 {
		groups = withPhotos
	}
	var out []DocCard
	for i := 0; len(out) < n; i++ {
		added := false
		for _, g := range groups {
			if i < len(g.Items) && len(out) < n {
				out = append(out, DocCard{DocItem: g.Items[i], CategoryName: g.Name})
				added = true
			}
		}
		if !added {
			break
		}
	}
	return out
}

func (a *App) home(w http.ResponseWriter, r *http.Request, y *content.Year) (string, *Page, error) {
	p := a.page(y, fmt.Sprintf("/%d/", y.Year), "beranda", "", "")
	p.Overlay = true
	cards := a.newsCards(r.Context(), y)
	if len(cards) > 3 {
		cards = cards[:3]
	}
	p.Data = homeData{News: cards, Docs: showcaseDocs(y.Docs.Groups(), 10)}
	return "home", p, nil
}

func (a *App) about(w http.ResponseWriter, r *http.Request, y *content.Year) (string, *Page, error) {
	p := a.page(y, fmt.Sprintf("/%d/tentang/", y.Year), "tentang", "Tentang", "")
	p.Overlay = true
	p.addCrumbs(a.opt.SiteURL, Crumb{"Tentang", p.Path})
	return "about", p, nil
}

func (a *App) aboutDetail(w http.ResponseWriter, r *http.Request, y *content.Year) (string, *Page, error) {
	s, ok := y.About.Section(r.PathValue("slug"))
	if !ok {
		return "", nil, nil
	}
	p := a.page(y, fmt.Sprintf("/%d/tentang/%s/", y.Year, s.Slug), "tentang", s.Title, s.Summary)
	p.Overlay = s.Image.Src != "" || s.Image.Alt != ""
	if s.Image.Src != "" {
		p.Image = s.Image.Src
	}
	p.addCrumbs(a.opt.SiteURL, Crumb{"Tentang", fmt.Sprintf("/%d/tentang/", y.Year)}, Crumb{s.Title, p.Path})
	p.Data = s
	return "about_detail", p, nil
}

func (a *App) program(w http.ResponseWriter, r *http.Request, y *content.Year) (string, *Page, error) {
	p := a.page(y, fmt.Sprintf("/%d/program/", y.Year), "program", "Program", "")
	p.Overlay = true
	p.addCrumbs(a.opt.SiteURL, Crumb{"Program", p.Path})
	return "program", p, nil
}

// game is the village walk game: the 3D game screen only, without the design notes.
func (a *App) game(w http.ResponseWriter, r *http.Request, y *content.Year) (string, *Page, error) {
	g := y.Program.Game
	if g.Title == "" {
		return "", nil, nil
	}
	p := a.page(y, fmt.Sprintf("/%d/program/jelajah-desa/", y.Year), "program", g.Title, g.Text)
	p.addCrumbs(a.opt.SiteURL, Crumb{"Program", fmt.Sprintf("/%d/program/", y.Year)}, Crumb{g.Title, p.Path})
	return "game", p, nil
}

func (a *App) shop(w http.ResponseWriter, r *http.Request, y *content.Year) (string, *Page, error) {
	if y.Shop.Title == "" {
		return "", nil, nil
	}
	p := a.page(y, fmt.Sprintf("/%d/belanja/", y.Year), "belanja", y.Shop.Title, y.Shop.Lead)
	p.Overlay = true
	if y.Shop.Hero.Src != "" {
		p.Image = y.Shop.Hero.Src
	}
	p.addCrumbs(a.opt.SiteURL, Crumb{"Belanja", p.Path})
	return "shop", p, nil
}

// ProductView is the data of a product page.
type ProductView struct {
	Product  content.Product
	Category string
	Order    content.Link
	Others   []content.Product
}

func (a *App) product(w http.ResponseWriter, r *http.Request, y *content.Year) (string, *Page, error) {
	pr, ok := y.Product(r.PathValue("slug"))
	if !ok || y.Shop.Title == "" {
		return "", nil, nil
	}
	shop := fmt.Sprintf("/%d/belanja/", y.Year)
	p := a.page(y, shop+pr.Slug+"/", "belanja", pr.Name, pr.Summary)
	if pr.Image.Src != "" {
		p.Image = pr.Image.Src
	}
	p.addCrumbs(a.opt.SiteURL, Crumb{"Belanja", shop}, Crumb{pr.Name, p.Path})
	ld := map[string]any{
		"@context": "https://schema.org",
		"@type":    "Product",
		"name":     pr.Name,
		"url":      a.opt.SiteURL + p.Path,
	}
	if pr.Summary != "" {
		ld["description"] = pr.Summary
	}
	if pr.Image.Src != "" {
		ld["image"] = a.opt.SiteURL + "/static/" + pr.Image.Src
	}
	if price, ok := rupiah(pr.Price); ok {
		ld["offers"] = map[string]any{"@type": "Offer", "priceCurrency": "IDR", "price": price, "url": a.opt.SiteURL + p.Path}
	}
	p.LD = append(p.LD, ld)
	v := ProductView{Product: pr, Category: y.Shop.CategoryName(pr.Category), Order: y.Shop.OrderLink(pr)}
	for _, o := range y.Home.Products.Items {
		if o.Slug != "" && o.Slug != pr.Slug {
			v.Others = append(v.Others, o)
		}
	}
	p.Data = v
	return "product", p, nil
}

// rupiah reads a price such as "Rp 35.000" as 35000.
func rupiah(s string) (int, bool) {
	if !strings.HasPrefix(strings.TrimSpace(s), "Rp") {
		return 0, false
	}
	n, digits := 0, 0
	for _, c := range s {
		if c >= '0' && c <= '9' {
			n = n*10 + int(c-'0')
			digits++
		}
	}
	return n, digits > 0
}

func (a *App) guide(w http.ResponseWriter, r *http.Request, y *content.Year) (string, *Page, error) {
	p := a.page(y, fmt.Sprintf("/%d/panduan/", y.Year), "panduan", "Panduan & FAQ", "")
	p.addCrumbs(a.opt.SiteURL, Crumb{"Panduan & FAQ", p.Path})
	faq := make([]any, len(y.Guide.FAQ))
	for i, f := range y.Guide.FAQ {
		faq[i] = map[string]any{"@type": "Question", "name": f.Q,
			"acceptedAnswer": map[string]any{"@type": "Answer", "text": f.A}}
	}
	p.LD = append(p.LD, map[string]any{"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": faq})
	return "guide", p, nil
}

type newsListData struct {
	Cards     []NewsCard
	SearchURL string
}

func (a *App) newsList(w http.ResponseWriter, r *http.Request, y *content.Year) (string, *Page, error) {
	p := a.page(y, fmt.Sprintf("/%d/berita/", y.Year), "berita", "Berita", "")
	p.addCrumbs(a.opt.SiteURL, Crumb{"Berita", p.Path})
	p.Data = newsListData{Cards: a.newsCards(r.Context(), y), SearchURL: news.SearchURL(y.News.Keyword)}
	return "news", p, nil
}

func (a *App) article(w http.ResponseWriter, r *http.Request, y *content.Year) (string, *Page, error) {
	art, ok := y.News.Article(r.PathValue("slug"))
	if !ok {
		return "", nil, nil
	}
	p := a.page(y, fmt.Sprintf("/%d/berita/%s/", y.Year, art.Slug), "berita", art.Title, art.Summary)
	p.addCrumbs(a.opt.SiteURL, Crumb{"Berita", fmt.Sprintf("/%d/berita/", y.Year)}, Crumb{art.Title, p.Path})
	ld := map[string]any{
		"@context": "https://schema.org", "@type": "NewsArticle", "headline": art.Title,
		"datePublished": art.Date, "author": map[string]any{"@type": "Organization", "name": art.Author},
		"publisher": map[string]any{"@type": "Organization", "name": a.store.Site.Name},
	}
	if art.Image.Src != "" {
		ld["image"] = a.opt.SiteURL + "/static/" + art.Image.Src
		p.Image = art.Image.Src
	}
	p.LD = append(p.LD, ld)
	p.Data = art
	return "article", p, nil
}

func (a *App) docs(w http.ResponseWriter, r *http.Request, y *content.Year) (string, *Page, error) {
	p := a.page(y, fmt.Sprintf("/%d/dokumentasi/", y.Year), "dokumentasi", "Dokumentasi", "")
	p.addCrumbs(a.opt.SiteURL, Crumb{"Dokumentasi", p.Path})
	p.Data = y.Docs.Groups()
	return "docs", p, nil
}

// newsCards merges in-house articles, media coverage listed in the data and Google News results,
// newest first. A Google News result for a story already listed as coverage is left out.
func (a *App) newsCards(ctx context.Context, y *content.Year) []NewsCard {
	var cards []NewsCard
	for _, art := range y.News.Articles {
		cards = append(cards, NewsCard{
			Title: art.Title, Summary: art.Summary, Source: art.Author, Image: art.Image,
			URL: fmt.Sprintf("/%d/berita/%s/", y.Year, art.Slug), Date: parseDate(art.Date),
		})
	}
	for _, c := range y.News.Coverage {
		cards = append(cards, NewsCard{
			Title: c.Title, Summary: c.Summary, Source: c.Source, URL: c.URL, Date: parseDate(c.Date), External: true,
		})
	}
	if a.opt.News != nil && y.News.Keyword != "" {
		ctx, cancel := context.WithTimeout(ctx, 8*time.Second)
		defer cancel()
		items, err := a.opt.News.Search(ctx, y.News.Keyword)
		if err != nil {
			log.Printf("google news: %v", err)
		}
	items:
		for _, it := range items {
			for _, c := range y.News.Coverage {
				if it.URL == c.URL || sameTitle(it.Title, c.Title) {
					continue items
				}
			}
			cards = append(cards, NewsCard{Title: it.Title, URL: it.URL, Source: it.Source, Date: it.Date, External: true})
		}
	}
	sort.SliceStable(cards, func(i, j int) bool { return cards[i].Date.After(cards[j].Date) })
	return cards
}

// sameTitle reports whether two headlines are the same story: Google News adds " - Source" to the
// end, and case and spacing may differ.
func sameTitle(a, b string) bool {
	norm := func(s string) string { return strings.ToLower(strings.Join(strings.Fields(s), " ")) }
	a, b = norm(a), norm(b)
	return a == b || strings.HasPrefix(a, b+" - ") || strings.HasPrefix(b, a+" - ")
}

// ---- API ----

func (a *App) apiYear(w http.ResponseWriter, r *http.Request) {
	n, _ := strconv.Atoi(r.PathValue("year"))
	y, ok := a.store.Years[n]
	if !ok {
		http.Error(w, `{"error":"tahun tidak ditemukan"}`, http.StatusNotFound)
		return
	}
	writeJSON(w, y)
}

func (a *App) apiNews(w http.ResponseWriter, r *http.Request) {
	n, _ := strconv.Atoi(r.PathValue("year"))
	y, ok := a.store.Years[n]
	if !ok {
		http.Error(w, `{"error":"tahun tidak ditemukan"}`, http.StatusNotFound)
		return
	}
	writeJSON(w, a.newsCards(r.Context(), y))
}

func writeJSON(w http.ResponseWriter, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	enc := json.NewEncoder(w)
	enc.SetIndent("", "  ")
	enc.Encode(v)
}

// ---- SEO files ----

// Paths lists every page, for the sitemap and the static export.
func (a *App) Paths() []string {
	var out []string
	for _, n := range a.store.Site.Years {
		y := a.store.Years[n]
		base := fmt.Sprintf("/%d/", n)
		out = append(out, base, base+"tentang/")
		for _, s := range y.About.Sections {
			out = append(out, base+"tentang/"+s.Slug+"/")
		}
		out = append(out, base+"program/")
		if y.Program.Game.Title != "" {
			out = append(out, base+"program/jelajah-desa/")
		}
		if y.Shop.Title != "" {
			out = append(out, base+"belanja/")
			for _, pr := range y.Home.Products.Items {
				if pr.Slug != "" {
					out = append(out, base+"belanja/"+pr.Slug+"/")
				}
			}
		}
		out = append(out, base+"panduan/", base+"berita/")
		for _, art := range y.News.Articles {
			out = append(out, base+"berita/"+art.Slug+"/")
		}
		out = append(out, base+"dokumentasi/")
	}
	return out
}

func (a *App) robots(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "text/plain; charset=utf-8")
	fmt.Fprintf(w, "User-agent: *\nAllow: /\n\nSitemap: %s/sitemap.xml\n", a.opt.SiteURL)
}

func (a *App) sitemap(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/xml; charset=utf-8")
	fmt.Fprint(w, `<?xml version="1.0" encoding="UTF-8"?>`+"\n"+`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`+"\n")
	for _, p := range a.Paths() {
		fmt.Fprintf(w, "  <url><loc>%s%s</loc></url>\n", a.opt.SiteURL, p)
	}
	fmt.Fprint(w, "</urlset>\n")
}

// ---- Middleware ----

// trailingSlash redirects /2026/tentang to /2026/tentang/ (pages are folders).
func trailingSlash(next http.Handler, base string) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		p := r.URL.Path
		last := p[strings.LastIndex(p, "/")+1:]
		if p != "/" && !strings.HasSuffix(p, "/") && !strings.Contains(last, ".") &&
			!strings.HasPrefix(p, "/api/") && !strings.HasPrefix(p, "/static/") {
			http.Redirect(w, r, base+p+"/", http.StatusMovedPermanently)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func cacheFor(next http.Handler, dev bool) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if dev {
			w.Header().Set("Cache-Control", "no-cache")
		} else {
			w.Header().Set("Cache-Control", "public, max-age=604800")
		}
		next.ServeHTTP(w, r)
	})
}

func (a *App) devReload(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if !strings.HasPrefix(r.URL.Path, "/static/") {
			if err := a.reload(); err != nil {
				http.Error(w, err.Error(), http.StatusInternalServerError)
				return
			}
		}
		next.ServeHTTP(w, r)
	})
}
