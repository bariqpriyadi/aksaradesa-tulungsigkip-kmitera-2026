package content

import (
	"strings"
	"testing"
)

func TestPeopleGroups(t *testing.T) {
	s := AboutSection{People: []Person{
		{Name: "A", Group: "Dosen"},
		{Name: "B", Group: "Mahasiswa"},
		{Name: "C", Group: "Dosen"},
		{Name: "D", Group: "Mahasiswa"},
	}}
	got := s.PeopleGroups()
	if len(got) != 2 || got[0].Title != "Dosen" || got[1].Title != "Mahasiswa" {
		t.Fatalf("groups = %+v", got)
	}
	if n := len(got[0].People); n != 2 || got[0].People[1].Name != "C" {
		t.Errorf("Dosen = %+v", got[0].People)
	}
	if n := len(got[1].People); n != 2 || got[1].People[0].Name != "B" {
		t.Errorf("Mahasiswa = %+v", got[1].People)
	}
	if g := (AboutSection{}).PeopleGroups(); len(g) != 0 {
		t.Errorf("empty section gave %d groups", len(g))
	}
}

func TestDocItemLarge(t *testing.T) {
	thumb := Image{Src: "img/d/thumb/a.webp", Alt: "Kolam", Width: 800, Height: 450}
	it := DocItem{Image: thumb, Full: "img/d/a.webp"}
	if got := it.Large(); got.Src != "img/d/a.webp" || got.Alt != "Kolam" || got.Width != 0 {
		t.Errorf("Large() = %+v, want the full photo with the same alt and no thumbnail size", got)
	}
	if got := (DocItem{Image: thumb}).Large(); got != thumb {
		t.Errorf("Large() without Full = %+v, want the grid image", got)
	}
}

func TestSocialGroupLive(t *testing.T) {
	g := SocialGroup{Name: "KM-ITERA", Links: []Link{
		{Label: "Instagram", URL: "https://www.instagram.com/km_itera/"},
		{Label: "TikTok", URL: "#"},
		{Label: "Email", URL: ""},
	}}
	if got := g.Live(); len(got) != 1 || got[0].Label != "Instagram" {
		t.Errorf("Live() = %+v, want only the Instagram link", got)
	}
	if got := (SocialGroup{Links: []Link{{URL: "#"}}}).Live(); len(got) != 0 {
		t.Errorf("Live() with only placeholders = %+v, want none", got)
	}
}

func TestPeopleGroupArranged(t *testing.T) {
	names := func(ps []Person) string {
		var s []string
		for _, p := range ps {
			s = append(s, p.Name)
		}
		return strings.Join(s, ",")
	}
	three := PeopleGroup{People: []Person{{Name: "K", Lead: true}, {Name: "A"}, {Name: "B"}}}
	if got := three.Layout(); got != "lead-mid" {
		t.Errorf("three: layout %q, want lead-mid", got)
	}
	if got := names(three.Arranged()); got != "A,K,B" {
		t.Errorf("three: order %s, want A,K,B", got)
	}
	five := PeopleGroup{People: []Person{{Name: "A"}, {Name: "K", Lead: true}, {Name: "B"}, {Name: "C"}, {Name: "D"}}}
	if got := five.Layout(); got != "lead-top" {
		t.Errorf("five: layout %q, want lead-top", got)
	}
	if got := names(five.Arranged()); got != "K,A,B,C,D" {
		t.Errorf("five: order %s, want K,A,B,C,D", got)
	}
	none := PeopleGroup{People: []Person{{Name: "A"}, {Name: "B"}, {Name: "C"}}}
	if none.Layout() != "" || names(none.Arranged()) != "A,B,C" {
		t.Errorf("no lead: layout %q order %s", none.Layout(), names(none.Arranged()))
	}
}

func TestShopOrderLink(t *testing.T) {
	p := Product{Name: "Abon lele", URL: "#"}
	var s Shop
	if l := s.OrderLink(p); l.URL != "" {
		t.Errorf("no channel: got %q, want empty", l.URL)
	}
	p.URL = "https://toko.example/abon"
	if l := s.OrderLink(p); l.URL != p.URL {
		t.Errorf("product URL: got %q", l.URL)
	}
	s.Order.Instagram = "desa"
	if l := s.OrderLink(p); l.URL != "https://ig.me/m/desa" {
		t.Errorf("instagram: got %q", l.URL)
	}
	s.Order.WhatsApp = "6281234"
	s.Order.Message = "Pesan {produk}"
	if l := s.OrderLink(p); l.URL != "https://wa.me/6281234?text=Pesan%20Abon%20lele" {
		t.Errorf("whatsapp: got %q", l.URL)
	}
	// WhatsApp chosen but no number yet: wa.me without a number lets the buyer pick the chat.
	s.Order.WhatsApp = ""
	s.Order.Via = "whatsapp"
	if l := s.OrderLink(p); l.URL != "https://wa.me/?text=Pesan%20Abon%20lele" || l.Icon != "whatsapp" {
		t.Errorf("whatsapp tanpa nomor: got %q (%s)", l.URL, l.Icon)
	}
}

func TestWhatsAppNumber(t *testing.T) {
	for in, want := range map[string]string{"0812-3456-789": "628123456789", "+62 812 3456": "628123456", "6281234": "6281234", "": ""} {
		if got := WhatsAppNumber(in); got != want {
			t.Errorf("WhatsAppNumber(%q) = %q, want %q", in, got, want)
		}
	}
}

func TestAboutBands(t *testing.T) {
	fig := func(src string) Block { return Block{Type: "figure", Image: &Image{Src: src}} }
	h := func(s string) Block { return Block{Type: "h2", Text: s} }
	p := Block{Type: "p", Text: "x"}

	s := AboutSection{Body: []Block{p, fig("a"), h("1"), p, h("2"), p, fig("b"), h("3"), p}}
	got := s.Bands()
	if len(got) != 3 {
		t.Fatalf("bands = %d, want 3 (intro + 3 parts in 2 bands)", len(got))
	}
	if got[0].Tone == got[1].Tone || got[1].Tone == got[2].Tone {
		t.Errorf("neighbouring bands share a tone: %s %s %s", got[0].Tone, got[1].Tone, got[2].Tone)
	}
	if got[0].Photo == nil || got[0].Photo.Src != "a" || len(got[0].Blocks) != 1 || got[0].Flip {
		t.Errorf("intro band = %+v", got[0])
	}
	if got[1].Photo == nil || got[1].Photo.Src != "b" || !got[1].Flip || len(got[1].Blocks) != 4 {
		t.Errorf("second band = %+v", got[1])
	}
	if got[2].Photo != nil || got[2].Blocks[0].Text != "3" {
		t.Errorf("third band = %+v", got[2])
	}
	if len(s.Body) != 9 || s.Body[1].Type != "figure" {
		t.Errorf("Bands changed Body: %+v", s.Body)
	}

	var many []Block
	for i := range 9 {
		many = append(many, h(string(rune('a'+i))), p)
	}
	many = append(many, Block{Type: "table"}, fig("t"))
	bands := AboutSection{Body: many}.Bands()
	if len(bands) != 3 {
		t.Fatalf("nine headings gave %d bands, want 3", len(bands))
	}
	if bands[2].Photo != nil {
		t.Errorf("a band with a table kept its figure inline, got photo %+v", bands[2].Photo)
	}
	if one := (AboutSection{Body: []Block{p}}).Bands(); len(one) != 1 || one[0].Tone != "white" {
		t.Errorf("single band = %+v", one)
	}
}
