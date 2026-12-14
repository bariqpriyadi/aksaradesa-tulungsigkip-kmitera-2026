package news

import (
	"context"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

const sample = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Google News</title>
<item><title>Mahasiswa ITERA pasang kolam bioflok - Media Lampung</title><link>https://example.com/a</link>
<pubDate>Mon, 02 Nov 2026 07:00:00 GMT</pubDate><source url="https://example.com">Media Lampung</source></item>
<item><title>Panen perdana hidroponik - Kabar Desa</title><link>https://example.com/b</link>
<pubDate>Sat, 05 Dec 2026 09:30:00 GMT</pubDate><source url="https://example.org">Kabar Desa</source></item>
</channel></rss>`

func TestParse(t *testing.T) {
	items, err := parse(strings.NewReader(sample))
	if err != nil {
		t.Fatal(err)
	}
	if len(items) != 2 {
		t.Fatalf("got %d items", len(items))
	}
	if items[0].Title != "Panen perdana hidroponik" || items[0].Source != "Kabar Desa" {
		t.Errorf("newest first and source stripped from title, got %+v", items[0])
	}
	if items[1].Date.Day() != 2 {
		t.Errorf("date not parsed: %v", items[1].Date)
	}
}

func TestSearchCaches(t *testing.T) {
	calls := 0
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		calls++
		if r.URL.Query().Get("q") != "aksara peduli" {
			t.Errorf("query %q", r.URL.Query().Get("q"))
		}
		w.Write([]byte(sample))
	}))
	defer srv.Close()
	c := NewClient()
	c.Endpoint = srv.URL
	for i := 0; i < 2; i++ {
		if _, err := c.Search(context.Background(), "aksara peduli"); err != nil {
			t.Fatal(err)
		}
	}
	if calls != 1 {
		t.Errorf("expected 1 request, got %d", calls)
	}
}
