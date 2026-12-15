// Package content holds the site's content model and loads it from JSON files.
//
// Layout of the data directory:
//
//	data/site.json            identity, logos, address, social links
//	data/<year>/beranda.json  landing page
//	data/<year>/tentang.json  about overview and its detail pages
//	data/<year>/program.json  programs, shop highlight, game
//	data/<year>/panduan.json  guide documents, tutorial videos, FAQ
//	data/<year>/berita.json   news keyword and in-house articles
//	data/<year>/dokumentasi.json  photo and video documentation
//	data/<year>/belanja.json  village store page (optional; products live in beranda.json)
//
// In a year's files the text {tahun} stands for that year, so a copy of last year's folder
// keeps links such as "/{tahun}/program/" pointing at its own year. A year folder that holds
// a file named DRAF is a draft: it is loaded only when drafts are asked for (the local
// server in -dev mode), so it never reaches the published site before it is ready.
package content

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"net/url"
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
)

// Image is a picture. An empty Src renders a coloured placeholder labelled with Alt.
type Image struct {
	Src     string `json:"src,omitempty"`
	Alt     string `json:"alt"`
	Caption string `json:"caption,omitempty"`
	// Tone of the placeholder: green, ink, paper, sand, leaf. Default: paper.
	Tone string `json:"tone,omitempty"`
	// Fit "contain" shows the whole picture (drawings, product shots); default is cover.
	Fit    string `json:"fit,omitempty"`
	Width  int    `json:"width,omitempty"`
	Height int    `json:"height,omitempty"`
}

type Link struct {
	Label string `json:"label"`
	URL   string `json:"url"`
	Icon  string `json:"icon,omitempty"`
}

type Logo struct {
	Src string `json:"src"`
	// WhiteSrc is an optional all-white version for the header over a hero.
	// Without it the header whitens the logo with a CSS filter.
	WhiteSrc string `json:"whiteSrc,omitempty"`
	Alt      string `json:"alt"`
	Width    int    `json:"width"`
	Height   int    `json:"height"`
}

// Block is one piece of rich text in a detail page.
// Type: p, h2, h3, ul, ol, table, figure, quote.
type Block struct {
	Type  string     `json:"type"`
	Text  string     `json:"text,omitempty"`
	Items []string   `json:"items,omitempty"`
	Head  []string   `json:"head,omitempty"`
	Rows  [][]string `json:"rows,omitempty"`
	Image *Image     `json:"image,omitempty"`
	// URL is the target of a "link" block, shown as a button that opens a new tab.
	URL string `json:"url,omitempty"`
}

type SocialGroup struct {
	Name  string `json:"name"`
	Links []Link `json:"links"`
}

// Live is the links that go somewhere: an empty or "#" URL is a placeholder still
// waiting for the real address, and is left out of the page.
func (g SocialGroup) Live() []Link {
	var out []Link
	for _, l := range g.Links {
		if l.URL != "" && l.URL != "#" {
			out = append(out, l)
		}
	}
	return out
}

type Site struct {
	Name        string        `json:"name"`
	ShortName   string        `json:"shortName"`
	Description string        `json:"description"`
	Village     string        `json:"village"`
	Address     []string      `json:"address"`
	MapsURL     string        `json:"mapsUrl"`
	Copyright   string        `json:"copyright"`
	NavLogos    []NavLogo     `json:"navLogos"`
	FooterLogos []NavLogo     `json:"footerLogos"`
	Socials     []SocialGroup `json:"socials"`
	// Years with content, newest first. Filled by Load.
	Years []int `json:"-"`
}

// NavLogo has an optional compact version for narrow screens.
type NavLogo struct {
	Logo
	Compact *Logo `json:"compact,omitempty"`
	// Tier groups footer logos into rows on small screens, e.g. 1 ministry, 2 ITERA,
	// 3 student organisations. Wide screens show every tier on one row.
	Tier int `json:"tier,omitempty"`
}

// FooterTier is one row of footer logos on small screens.
type FooterTier struct {
	Logos []NavLogo
	Last  bool // the Bina Desa lockup closes the last tier
}

// FooterTiers splits FooterLogos where the tier number changes, keeping their order.
func (s Site) FooterTiers() []FooterTier {
	var out []FooterTier
	for i, l := range s.FooterLogos {
		if i == 0 || l.Tier != s.FooterLogos[i-1].Tier {
			out = append(out, FooterTier{})
		}
		out[len(out)-1].Logos = append(out[len(out)-1].Logos, l)
	}
	if len(out) > 0 {
		out[len(out)-1].Last = true
	}
	return out
}

// ---- Beranda ----

type Hero struct {
	Title string `json:"title"`
	Lead  string `json:"lead"`
	// Video is an MP4 (H.264) stored on the site, played muted and looping behind the title.
	// VideoHigh is the same video in a sharper size, with the same frames; it replaces Video
	// once playback is steady on a strong enough device and connection.
	Video     string `json:"video,omitempty"`
	VideoHigh string `json:"videoHigh,omitempty"`
	VideoWebM string `json:"videoWebm,omitempty"` // optional WebM, tried first
	// YouTube is a video ID. It gives the "watch with sound" link and, when Video is empty, the
	// hero plays it from YouTube instead. Poster shows until the video really plays.
	YouTube string `json:"youtube,omitempty"`
	Poster  string `json:"poster"`
	CTA     Link   `json:"cta"`
}

type Product struct {
	// Slug gives the product its own page at /{year}/belanja/{slug}/.
	Slug     string `json:"slug,omitempty"`
	Name     string `json:"name"`
	Source   string `json:"source"`
	Category string `json:"category,omitempty"` // slug of a category in belanja.json
	Summary  string `json:"summary,omitempty"`  // short description shown when the card opens
	// Description is the longer text on the product page, one paragraph per entry.
	Description []string `json:"description,omitempty"`
	Price       string   `json:"price,omitempty"`
	Unit        string   `json:"unit,omitempty"`   // what the price buys, e.g. "per kg"
	Status      string   `json:"status,omitempty"` // e.g. "Tersedia", "Pesan dulu", "Habis"
	Facts       []Fact   `json:"facts,omitempty"`  // label and value pairs on the product page
	URL         string   `json:"url,omitempty"`    // external store page, used when no order channel is set
	Image       Image    `json:"image"`
	Images      []Image  `json:"images,omitempty"` // more photos, rotated after Image when the card opens
}

type Fact struct {
	Label string `json:"label"`
	Value string `json:"value"`
}

// Photos is the main image followed by the extra ones.
func (p Product) Photos() []Image {
	return append([]Image{p.Image}, p.Images...)
}

type Home struct {
	Hero       Hero `json:"hero"`
	Background struct {
		Title string   `json:"title"`
		Text  []string `json:"text"`
		// Short replaces Text on phones when set.
		Short string `json:"short,omitempty"`
		Image Image  `json:"image"`
	} `json:"background"`
	// Game is the dark band that invites visitors to the browser game. Empty title hides it.
	// Video is a short muted loop of gameplay (VideoWebM is tried first); Poster shows before
	// it plays and for visitors who prefer less motion. Without a video the band shows Image.
	Game struct {
		Title     string      `json:"title"`
		Text      string      `json:"text"`
		Image     Image       `json:"image"`
		Video     string      `json:"video,omitempty"`
		VideoWebM string      `json:"videoWebm,omitempty"`
		Poster    string      `json:"poster,omitempty"`
		Points    []GamePoint `json:"points,omitempty"`
	} `json:"game"`
	Products struct {
		Title string    `json:"title"`
		Text  string    `json:"text"`
		Items []Product `json:"items"`
	} `json:"products"`
}

// GamePoint is one highlight under the game band's text: a big number and what it counts.
type GamePoint struct {
	Num   string `json:"num"`
	Label string `json:"label"`
}

// ---- Belanja ----

// Shop is the village store page (belanja.json). Its products are the landing page's
// (beranda.json), so the two never drift apart.
type Shop struct {
	Title      string     `json:"title"`
	Lead       string     `json:"lead"`
	Hero       Image      `json:"hero"`
	Categories []Category `json:"categories"`
	Order      struct {
		Title string `json:"title"`
		Steps []Step `json:"steps"`
		// WhatsApp is the order number (628... or 08...). The repository is public, so the
		// number is better left empty here and given at build time (web.Options.OrderWhatsApp,
		// from the AKSARA_WA environment variable). When it is empty and Via is "whatsapp",
		// the button still opens WhatsApp with the message and lets the buyer pick the chat.
		// Without either, Instagram (a username) is used, then the product's own URL.
		WhatsApp  string `json:"whatsapp,omitempty"`
		Via       string `json:"via,omitempty"`
		Instagram string `json:"instagram,omitempty"`
		// Message prefills the WhatsApp chat; {produk} becomes the product name.
		Message string `json:"message,omitempty"`
	} `json:"order"`
	Origin struct {
		Title string   `json:"title"`
		Text  []string `json:"text"`
		Image Image    `json:"image"`
	} `json:"origin"`
	Notes []string `json:"notes,omitempty"`
}

type Category struct {
	Slug string `json:"slug"`
	Name string `json:"name"`
}

type Step struct {
	Title string `json:"title"`
	Text  string `json:"text"`
}

// CategoryName returns the display name of a category slug, or "" when unknown.
func (s Shop) CategoryName(slug string) string {
	for _, c := range s.Categories {
		if c.Slug == slug {
			return c.Name
		}
	}
	return ""
}

// OrderLink is where the order button of a product goes: a WhatsApp chat with a
// prefilled message, the Instagram inbox, or the product's own store page. It is empty
// when none of these is set.
func (s Shop) OrderLink(p Product) Link {
	switch {
	case s.Order.WhatsApp != "" || s.Order.Via == "whatsapp":
		msg := s.Order.Message
		if msg == "" {
			msg = "Halo, saya ingin memesan {produk}."
		}
		msg = strings.ReplaceAll(msg, "{produk}", p.Name)
		return Link{Label: "Pesan lewat WhatsApp", URL: "https://wa.me/" + WhatsAppNumber(s.Order.WhatsApp) + "?text=" + strings.ReplaceAll(url.QueryEscape(msg), "+", "%20"), Icon: "whatsapp"}
	case s.Order.Instagram != "":
		return Link{Label: "Pesan lewat Instagram", URL: "https://ig.me/m/" + s.Order.Instagram, Icon: "instagram"}
	case p.URL != "" && p.URL != "#":
		return Link{Label: "Beli di toko desa", URL: p.URL, Icon: "bag"}
	}
	return Link{}
}

// WhatsAppNumber keeps the digits of a phone number and turns a local 08... number into
// the international 628... form that wa.me expects.
func WhatsAppNumber(s string) string {
	var b strings.Builder
	for _, r := range s {
		if r >= '0' && r <= '9' {
			b.WriteRune(r)
		}
	}
	n := b.String()
	if strings.HasPrefix(n, "0") {
		n = "62" + n[1:]
	}
	return n
}

// ContactLink is the general order button of the store page.
func (s Shop) ContactLink() Link {
	return s.OrderLink(Product{Name: "produk desa"})
}

// Product finds a product of the year by slug.
func (y *Year) Product(slug string) (Product, bool) {
	for _, p := range y.Home.Products.Items {
		if p.Slug != "" && p.Slug == slug {
			return p, true
		}
	}
	return Product{}, false
}

// ---- Tentang ----

type Person struct {
	Name  string `json:"name"`
	Title string `json:"title"` // gelar, e.g. "S.T., M.T."
	Role  string `json:"role"`
	// Position is the jabatan fungsional or struktural, e.g. "Lektor Kepala".
	Position string `json:"position,omitempty"`
	Unit     string `json:"unit,omitempty"`
	Group    string `json:"group,omitempty"` // kelompok di halaman personalia, e.g. "Dosen", "Mahasiswa"
	// Lead marks the head of a group (ketua, koordinator): placed in the middle of a row of
	// three, otherwise on a row of its own above the others.
	Lead  bool  `json:"lead,omitempty"`
	Photo Image `json:"photo"`
}

// PeopleGroup is one block of the personalia page.
type PeopleGroup struct {
	Title  string
	People []Person
}

type Partner struct {
	Name    string `json:"name"`
	Kind    string `json:"kind"`
	Summary string `json:"summary"`
	Image   Image  `json:"image"`
}

type AboutSection struct {
	Slug    string `json:"slug"`
	Title   string `json:"title"`
	Summary string `json:"summary"`
	// Band style on the overview page: split (image beside text), color (green band),
	// ink (dark band), image (full-bleed image band).
	Style    string    `json:"style"`
	Image    Image     `json:"image"`
	Body     []Block   `json:"body"`
	People   []Person  `json:"people,omitempty"`
	Partners []Partner `json:"partners,omitempty"`
}

type About struct {
	Hero     Image          `json:"hero"`
	Sections []AboutSection `json:"sections"`
}

// Band is one coloured stretch of a detail page. Tone is a band class suffix
// (white, green, paper). Photo is a figure lifted out of Blocks to stand beside
// the text; Flip puts it on the left.
type Band struct {
	Tone   string
	Photo  *Image
	Flip   bool
	Blocks []Block
}

// bandTones colours bands in order, so neighbours never share a background.
var bandTones = []string{"white", "green", "paper"}

// Bands splits Body into a few coloured bands so a long page does not read as one
// document. The text before the first h2 is the opening band; the h2 parts after it
// are shared evenly over at most three more bands (two parts per band at most when
// that is enough), so a page gets two to four bands and never one per heading.
// The first figure of a band without a table becomes its side photo.
func (s AboutSection) Bands() []Band {
	var intro []Block
	var parts [][]Block
	for _, b := range s.Body {
		if b.Type == "h2" {
			parts = append(parts, []Block{b})
			continue
		}
		if len(parts) == 0 {
			intro = append(intro, b)
		} else {
			parts[len(parts)-1] = append(parts[len(parts)-1], b)
		}
	}
	var groups [][]Block
	if len(intro) > 0 {
		groups = append(groups, intro)
	}
	if n := len(parts); n > 0 {
		k := min((n+1)/2, 3)
		at := 0
		for g := range k {
			size := n / k
			if g < n%k {
				size++
			}
			var blocks []Block
			for _, p := range parts[at : at+size] {
				blocks = append(blocks, p...)
			}
			groups = append(groups, blocks)
			at += size
		}
	}
	bands := make([]Band, 0, len(groups))
	for i, blocks := range groups {
		b := Band{Tone: bandTones[i%len(bandTones)], Blocks: blocks}
		photo, table := -1, false
		for j, bl := range blocks {
			switch {
			case bl.Type == "table":
				table = true
			case bl.Type == "figure" && bl.Image != nil && photo < 0:
				photo = j
			}
		}
		if photo >= 0 && !table {
			b.Photo = blocks[photo].Image
			b.Flip = len(bands)%2 == 1
			b.Blocks = append(append([]Block{}, blocks[:photo]...), blocks[photo+1:]...)
		}
		bands = append(bands, b)
	}
	return bands
}

// PeopleGroups splits People by Group, in the order each group first appears.
// People without a group form one untitled block.
func (s AboutSection) PeopleGroups() []PeopleGroup {
	var out []PeopleGroup
	at := map[string]int{}
	for _, p := range s.People {
		i, ok := at[p.Group]
		if !ok {
			i = len(out)
			at[p.Group] = i
			out = append(out, PeopleGroup{Title: p.Group})
		}
		out[i].People = append(out[i].People, p)
	}
	return out
}

// Layout says where the group's lead goes: "lead-mid" (middle of a row of three),
// "lead-top" (a row of its own above the others) or "" when there is no lead to place.
func (g PeopleGroup) Layout() string {
	lead := -1
	for i, p := range g.People {
		if p.Lead {
			lead = i
			break
		}
	}
	switch {
	case lead < 0 || len(g.People) < 2:
		return ""
	case len(g.People) == 3:
		return "lead-mid"
	default:
		return "lead-top"
	}
}

// Arranged returns the people in display order: with "lead-mid" the lead stands between
// the other two, with "lead-top" it comes first. Everyone else keeps their order.
func (g PeopleGroup) Arranged() []Person {
	layout := g.Layout()
	if layout == "" {
		return g.People
	}
	var lead Person
	rest := make([]Person, 0, len(g.People)-1)
	found := false
	for _, p := range g.People {
		if p.Lead && !found {
			lead, found = p, true
			continue
		}
		rest = append(rest, p)
	}
	if layout == "lead-mid" {
		return []Person{rest[0], lead, rest[1]}
	}
	return append([]Person{lead}, rest...)
}

func (a About) Section(slug string) (AboutSection, bool) {
	for _, s := range a.Sections {
		if s.Slug == slug {
			return s, true
		}
	}
	return AboutSection{}, false
}

// ---- Program ----

type Program struct {
	Slug    string   `json:"slug"`
	Title   string   `json:"title"`
	Summary string   `json:"summary"`
	Points  []string `json:"points"`
	Image   Image    `json:"image"`
}

type ProgramPage struct {
	Hero     Image     `json:"hero"`
	Programs []Program `json:"programs"`
	// Shop shows the landing page's products (beranda.json) with a link to the village store.
	Shop struct {
		Title string `json:"title"`
		Text  string `json:"text"`
		URL   string `json:"url"`
	} `json:"shop"`
	Game struct {
		Title string `json:"title"`
		Text  string `json:"text"`
	} `json:"game"`
}

// ---- Panduan ----

type GuideDoc struct {
	Title   string `json:"title"`
	Device  string `json:"device"`
	Summary string `json:"summary"`
	Format  string `json:"format"`
	Size    string `json:"size"`
	URL     string `json:"url"`
}

type Video struct {
	Title    string `json:"title"`
	Duration string `json:"duration"`
	URL      string `json:"url"`
	Image    Image  `json:"image"`
}

type FAQ struct {
	Q string `json:"q"`
	A string `json:"a"`
}

type Guide struct {
	Docs   []GuideDoc `json:"docs"`
	Videos []Video    `json:"videos"`
	FAQ    []FAQ      `json:"faq"`
	Apps   []Link     `json:"apps"`
}

// ---- Berita ----

type Article struct {
	Slug    string  `json:"slug"`
	Title   string  `json:"title"`
	Date    string  `json:"date"` // YYYY-MM-DD
	Author  string  `json:"author"`
	Summary string  `json:"summary"`
	Image   Image   `json:"image"`
	Body    []Block `json:"body"`
}

type News struct {
	// Keyword for the Google News search shown on the news page.
	Keyword  string    `json:"keyword"`
	Articles []Article `json:"articles"`
	// Coverage lists stories about the program published by other media, shown next to the
	// team's own articles and linking out to the original.
	Coverage []Coverage `json:"coverage,omitempty"`
}

type Coverage struct {
	Title   string `json:"title"`
	URL     string `json:"url"`
	Source  string `json:"source"`
	Date    string `json:"date"` // YYYY-MM-DD
	Summary string `json:"summary,omitempty"`
}

func (n News) Article(slug string) (Article, bool) {
	for _, a := range n.Articles {
		if a.Slug == slug {
			return a, true
		}
	}
	return Article{}, false
}

// ---- Dokumentasi ----

type DocCategory struct {
	Slug string `json:"slug"`
	Name string `json:"name"`
}

type DocItem struct {
	Kind     string `json:"kind"` // foto | video
	Title    string `json:"title"`
	Category string `json:"category"`
	Date     string `json:"date"`
	URL      string `json:"url,omitempty"`
	// Image is what the grid shows: a small cropped thumbnail when Full is set.
	Image Image `json:"image"`
	// Full is the whole photo, for the lightbox and the landing showcase.
	Full string `json:"full,omitempty"`
}

// Large is the photo at full size when there is one, otherwise the grid image.
func (it DocItem) Large() Image {
	if it.Full == "" {
		return it.Image
	}
	return Image{Src: it.Full, Alt: it.Image.Alt}
}

type Docs struct {
	Categories []DocCategory `json:"categories"`
	Items      []DocItem     `json:"items"`
}

// DocGroup is a category with its items, for rendering.
type DocGroup struct {
	DocCategory
	Items []DocItem
}

func (d Docs) Groups() []DocGroup {
	var out []DocGroup
	for _, c := range d.Categories {
		g := DocGroup{DocCategory: c}
		for _, it := range d.Items {
			if it.Category == c.Slug {
				g.Items = append(g.Items, it)
			}
		}
		if len(g.Items) > 0 {
			out = append(out, g)
		}
	}
	return out
}

// ---- Tahun ----

type Year struct {
	Year    int         `json:"year"`
	Home    Home        `json:"beranda"`
	About   About       `json:"tentang"`
	Program ProgramPage `json:"program"`
	Guide   Guide       `json:"panduan"`
	News    News        `json:"berita"`
	Docs    Docs        `json:"dokumentasi"`
	Shop    Shop        `json:"belanja"`
}

// Store is all loaded content.
type Store struct {
	Site  Site
	Years map[int]*Year
}

func (s *Store) Latest() int {
	if len(s.Site.Years) == 0 {
		return 0
	}
	return s.Site.Years[0]
}

// DraftFile marks a year folder as a draft.
const DraftFile = "DRAF"

// Load reads site.json and every year directory under dir; draft years only if drafts is set.
func Load(dir string, drafts bool) (*Store, error) {
	st := &Store{Years: map[int]*Year{}}
	if err := readJSON(filepath.Join(dir, "site.json"), &st.Site); err != nil {
		return nil, err
	}
	entries, err := os.ReadDir(dir)
	if err != nil {
		return nil, err
	}
	for _, e := range entries {
		y, err := strconv.Atoi(e.Name())
		if !e.IsDir() || err != nil {
			continue
		}
		if _, err := os.Stat(filepath.Join(dir, e.Name(), DraftFile)); err == nil && !drafts {
			continue
		}
		yr := &Year{Year: y}
		files := []struct {
			name string
			v    any
		}{
			{"beranda.json", &yr.Home},
			{"tentang.json", &yr.About},
			{"program.json", &yr.Program},
			{"panduan.json", &yr.Guide},
			{"berita.json", &yr.News},
			{"dokumentasi.json", &yr.Docs},
		}
		for _, f := range files {
			if err := readYearJSON(filepath.Join(dir, e.Name(), f.name), y, f.v); err != nil {
				return nil, err
			}
		}
		// The store page is optional: a year without belanja.json has no /belanja/.
		if err := readYearJSON(filepath.Join(dir, e.Name(), "belanja.json"), y, &yr.Shop); err != nil && !errors.Is(err, fs.ErrNotExist) {
			return nil, err
		}
		sort.SliceStable(yr.News.Articles, func(i, j int) bool {
			return yr.News.Articles[i].Date > yr.News.Articles[j].Date
		})
		st.Years[y] = yr
		st.Site.Years = append(st.Site.Years, y)
	}
	sort.Sort(sort.Reverse(sort.IntSlice(st.Site.Years)))
	if len(st.Years) == 0 {
		return nil, fmt.Errorf("no year directories in %s", dir)
	}
	return st, nil
}

// YearMark is replaced by the year in that year's data files.
const YearMark = "{tahun}"

func readJSON(path string, v any) error {
	return readYearJSON(path, 0, v)
}

// readYearJSON reads a data file; for a year's file (year > 0) {tahun} becomes the year.
func readYearJSON(path string, year int, v any) error {
	b, err := os.ReadFile(path)
	if err != nil {
		return err
	}
	if year > 0 {
		b = bytes.ReplaceAll(b, []byte(YearMark), []byte(strconv.Itoa(year)))
	}
	if err := json.Unmarshal(b, v); err != nil {
		return fmt.Errorf("%s: %w", path, err)
	}
	return nil
}
