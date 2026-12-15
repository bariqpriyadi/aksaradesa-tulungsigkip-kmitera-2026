// Command server runs the website with server-side rendering.
//
//	go run ./cmd/server -dev            # http://localhost:8080, reloads templates and data
//	go run ./cmd/server -addr :80 -site-url https://binadesa.itera.ac.id
package main

import (
	"flag"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/bariqpriyadi/aksaradesa-tulungsigkip-kmitera-2026/backend/internal/news"
	"github.com/bariqpriyadi/aksaradesa-tulungsigkip-kmitera-2026/backend/internal/web"
)

func main() {
	addr := flag.String("addr", ":8080", "listen address")
	frontend := flag.String("frontend", "../frontend", "frontend folder (templates, icons, static)")
	data := flag.String("data", "./data", "content folder")
	base := flag.String("base", "", "base path when served from a sub-folder, e.g. /bina-desa")
	siteURL := flag.String("site-url", "http://localhost:8080", "public URL of the site, including the base path")
	noNews := flag.Bool("no-news", false, "do not query Google News")
	dev := flag.Bool("dev", false, "reload templates and data on every request; also shows draft years")
	drafts := flag.Bool("draf", false, "show year folders marked with a DRAF file (always on with -dev)")
	flag.Parse()

	opt := web.Options{
		FrontendDir: *frontend, DataDir: *data, BasePath: *base, SiteURL: *siteURL,
		Version: web.ReadVersion(".."), Dev: *dev, Drafts: *dev || *drafts,
		// Nomor WhatsApp pesanan tidak disimpan di repo publik: berikan lewat AKSARA_WA.
		OrderWhatsApp: os.Getenv("AKSARA_WA"),
	}
	if !*noNews {
		opt.News = news.NewClient()
	}
	app, err := web.New(opt)
	if err != nil {
		log.Fatal(err)
	}
	srv := &http.Server{
		Addr: *addr, Handler: app.Handler(),
		ReadHeaderTimeout: 10 * time.Second, WriteTimeout: 30 * time.Second,
	}
	log.Printf("Aksara Peduli v%s di http://localhost%s%s/", opt.Version, *addr, *base)
	log.Fatal(srv.ListenAndServe())
}
