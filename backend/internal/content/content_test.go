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
	if l := s.OrderLink(p); l.URL != "https://wa.me/6281234?text=Pesan+Abon+lele" {
		t.Errorf("whatsapp: got %q", l.URL)
	}
}
