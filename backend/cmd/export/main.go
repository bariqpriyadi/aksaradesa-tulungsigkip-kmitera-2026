// Command export renders every page to static HTML, for hosting without a Go server
// (GitHub Pages). Google News is fetched once at export time.
//
//	go run ./cmd/export -out ../dist -base /aksaradesa-tulungsigkip-kmitera-2026 \
//	   -site-url https://bariqpriyadi.github.io/aksaradesa-tulungsigkip-kmitera-2026
package main

import (
	"flag"
	"fmt"
	"io"
	"io/fs"
	"log"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"

	"github.com/bariqpriyadi/aksaradesa-tulungsigkip-kmitera-2026/backend/internal/news"
	"github.com/bariqpriyadi/aksaradesa-tulungsigkip-kmitera-2026/backend/internal/web"
)

func main() {
	out := flag.String("out", "../dist", "output folder")
	frontend := flag.String("frontend", "../frontend", "frontend folder")
	data := flag.String("data", "./data", "content folder")
	base := flag.String("base", "", "base path, e.g. /aksaradesa-tulungsigkip-kmitera-2026")
	siteURL := flag.String("site-url", "", "public URL including the base path")
	noNews := flag.Bool("no-news", false, "do not query Google News")
	flag.Parse()
	if *siteURL == "" {
		*siteURL = "http://localhost:8080" + *base
	}

	opt := web.Options{FrontendDir: *frontend, DataDir: *data, BasePath: *base, SiteURL: *siteURL, Version: web.ReadVersion(".."), OrderWhatsApp: os.Getenv("AKSARA_WA")}
	if !*noNews {
		opt.News = news.NewClient()
	}
	app, err := web.New(opt)
	if err != nil {
		log.Fatal(err)
	}
	h := app.Handler()
	must(os.RemoveAll(*out))

	get := func(path string) (int, []byte) {
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, *base+path, nil))
		return rec.Code, rec.Body.Bytes()
	}
	write := func(rel string, b []byte) {
		dst := filepath.Join(*out, filepath.FromSlash(rel))
		must(os.MkdirAll(filepath.Dir(dst), 0o755))
		must(os.WriteFile(dst, b, 0o644))
	}

	for _, p := range app.Paths() {
		code, body := get(p)
		if code != http.StatusOK {
			log.Fatalf("%s: HTTP %d", p, code)
		}
		write(strings.TrimPrefix(p, "/")+"index.html", body)
	}
	_, nf := get("/halaman-yang-tidak-ada/")
	write("404.html", nf)
	_, b := get("/sitemap.xml")
	write("sitemap.xml", b)
	_, b = get("/robots.txt")
	write("robots.txt", b)

	// The root forwards to the newest year.
	latest := app.Paths()[0]
	write("index.html", []byte(fmt.Sprintf(`<!doctype html><html lang="id"><head><meta charset="utf-8">
<title>Aksara Peduli Kemdiktisaintek ITERA</title>
<meta http-equiv="refresh" content="0; url=%[1]s%[2]s">
<link rel="canonical" href="%[3]s%[2]s"></head>
<body><a href="%[1]s%[2]s">Buka situs</a></body></html>
`, *base, latest, *siteURL)))
	write(".nojekyll", nil)

	must(copyDir(filepath.Join(*frontend, "static"), filepath.Join(*out, "static")))
	log.Printf("Ekspor %d halaman ke %s (v%s)", len(app.Paths()), *out, opt.Version)
}

func copyDir(src, dst string) error {
	return filepath.WalkDir(src, func(p string, d fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		rel, _ := filepath.Rel(src, p)
		target := filepath.Join(dst, rel)
		if d.IsDir() {
			return os.MkdirAll(target, 0o755)
		}
		in, err := os.Open(p)
		if err != nil {
			return err
		}
		defer in.Close()
		o, err := os.Create(target)
		if err != nil {
			return err
		}
		defer o.Close()
		_, err = io.Copy(o, in)
		return err
	})
}

func must(err error) {
	if err != nil {
		log.Fatal(err)
	}
}
