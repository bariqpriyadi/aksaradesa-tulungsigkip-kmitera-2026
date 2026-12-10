// Package news searches Google News through its public RSS feed.
// No API key is needed. Results are cached in memory.
package news

import (
	"context"
	"encoding/xml"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"sort"
	"strings"
	"sync"
	"time"
)

type Item struct {
	Title  string    `json:"title"`
	URL    string    `json:"url"`
	Source string    `json:"source"`
	Date   time.Time `json:"date"`
}

type Client struct {
	HTTP *http.Client
	TTL  time.Duration
	// Endpoint is the RSS search URL; the query is appended as q=.
	Endpoint string

	mu    sync.Mutex
	cache map[string]entry
}

type entry struct {
	items []Item
	at    time.Time
}

func NewClient() *Client {
	return &Client{
		HTTP:     &http.Client{Timeout: 10 * time.Second},
		TTL:      30 * time.Minute,
		Endpoint: "https://news.google.com/rss/search",
		cache:    map[string]entry{},
	}
}

// SearchURL is the Google Search page for the keyword, for a "search on Google" link.
func SearchURL(keyword string) string {
	return "https://www.google.com/search?tbm=nws&q=" + url.QueryEscape(keyword)
}

// Search returns news items for the keyword, newest first.
// On a fetch error it returns the last cached result, if any, with the error.
func (c *Client) Search(ctx context.Context, keyword string) ([]Item, error) {
	c.mu.Lock()
	e, ok := c.cache[keyword]
	c.mu.Unlock()
	if ok && time.Since(e.at) < c.TTL {
		return e.items, nil
	}
	items, err := c.fetch(ctx, keyword)
	if err != nil {
		return e.items, err
	}
	c.mu.Lock()
	c.cache[keyword] = entry{items: items, at: time.Now()}
	c.mu.Unlock()
	return items, nil
}

type rss struct {
	Items []struct {
		Title   string `xml:"title"`
		Link    string `xml:"link"`
		PubDate string `xml:"pubDate"`
		Source  string `xml:"source"`
	} `xml:"channel>item"`
}

func (c *Client) fetch(ctx context.Context, keyword string) ([]Item, error) {
	q := url.Values{"q": {keyword}, "hl": {"id"}, "gl": {"ID"}, "ceid": {"ID:id"}}
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, c.Endpoint+"?"+q.Encode(), nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("User-Agent", "binadesa-site/1.0")
	res, err := c.HTTP.Do(req)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("google news: HTTP %d", res.StatusCode)
	}
	return parse(io.LimitReader(res.Body, 4<<20))
}

func parse(r io.Reader) ([]Item, error) {
	var feed rss
	if err := xml.NewDecoder(r).Decode(&feed); err != nil {
		return nil, err
	}
	items := make([]Item, 0, len(feed.Items))
	for _, it := range feed.Items {
		title := strings.TrimSpace(it.Title)
		src := strings.TrimSpace(it.Source)
		// Google appends " - Source" to titles.
		if src != "" {
			title = strings.TrimSuffix(title, " - "+src)
		}
		d, _ := time.Parse(time.RFC1123, it.PubDate)
		if d.IsZero() {
			d, _ = time.Parse(time.RFC1123Z, it.PubDate)
		}
		items = append(items, Item{Title: title, URL: it.Link, Source: src, Date: d})
	}
	sort.SliceStable(items, func(i, j int) bool { return items[i].Date.After(items[j].Date) })
	return items, nil
}
