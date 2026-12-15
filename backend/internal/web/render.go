package web

import (
	"bytes"
	"fmt"
	"html/template"
	"os"
	"path/filepath"
	"strings"
	"time"
)

var months = [...]string{"Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli",
	"Agustus", "September", "Oktober", "November", "Desember"}

// longDate formats a date the Indonesian way: 10 Desember 2026.
func longDate(t time.Time) string {
	if t.IsZero() {
		return ""
	}
	return fmt.Sprintf("%d %s %d", t.Day(), months[t.Month()-1], t.Year())
}

func parseDate(s string) time.Time {
	t, _ := time.Parse("2006-01-02", s)
	return t
}

func (a *App) funcs() template.FuncMap {
	return template.FuncMap{
		// url prefixes a site path with the base path (GitHub Pages sub-folder).
		"url": func(p string) string {
			if strings.HasPrefix(p, "http") || strings.HasPrefix(p, "#") || strings.HasPrefix(p, "mailto:") {
				return p
			}
			return a.opt.BasePath + p
		},
		"asset": func(p string) string {
			return a.opt.BasePath + "/static/" + strings.TrimPrefix(p, "/") + "?v=" + a.opt.Version
		},
		// src resolves an image path from the data files (relative to /static/).
		"src": func(p string) string {
			if strings.HasPrefix(p, "http") {
				return p
			}
			return a.opt.BasePath + "/static/" + strings.TrimPrefix(p, "/")
		},
		"abs": func(p string) string { return a.opt.SiteURL + p },
		"icon": func(name string) template.HTML {
			return a.icons[name]
		},
		"date":     func(s string) string { return longDate(parseDate(s)) },
		"datetime": longDate,
		"iso":      func(t time.Time) string { return t.Format("2006-01-02") },
		"pad2":     func(i int) string { return fmt.Sprintf("%02d", i) },
		// priceNum turns "Rp 35.000" into 35000 for sorting; 0 means no price yet.
		"priceNum": func(s string) int { n, _ := rupiah(s); return n },
		"odd":      func(i int) bool { return i%2 == 1 },
		"add":      func(a, b int) int { return a + b },
		"external": func(u string) bool { return strings.HasPrefix(u, "http") },
		"initials": initials,
		"dict": func(kv ...any) map[string]any {
			m := map[string]any{}
			for i := 0; i+1 < len(kv); i += 2 {
				m[kv[i].(string)] = kv[i+1]
			}
			return m
		},
		"first": func(n int, v any) any {
			switch s := v.(type) {
			case []NewsCard:
				if len(s) > n {
					return s[:n]
				}
			}
			return v
		},
	}
}

// loadTemplates parses base.html and the partials once per page template.
func (a *App) loadTemplates() error {
	dir := filepath.Join(a.opt.FrontendDir, "templates")
	partials, err := filepath.Glob(filepath.Join(dir, "partials", "*.html"))
	if err != nil {
		return err
	}
	pages, err := filepath.Glob(filepath.Join(dir, "pages", "*.html"))
	if err != nil {
		return err
	}
	a.tmpl = map[string]*template.Template{}
	for _, p := range pages {
		files := append([]string{filepath.Join(dir, "base.html")}, partials...)
		files = append(files, p)
		t, err := template.New("base.html").Funcs(a.funcs()).ParseFiles(files...)
		if err != nil {
			return err
		}
		a.tmpl[strings.TrimSuffix(filepath.Base(p), ".html")] = t
	}
	return nil
}

// loadIcons reads frontend/icons/*.svg to inline them.
func (a *App) loadIcons() error {
	files, err := filepath.Glob(filepath.Join(a.opt.FrontendDir, "icons", "*.svg"))
	if err != nil {
		return err
	}
	a.icons = map[string]template.HTML{}
	for _, f := range files {
		b, err := os.ReadFile(f)
		if err != nil {
			return err
		}
		svg := strings.TrimSpace(string(b))
		svg = strings.Replace(svg, "<svg ", `<svg aria-hidden="true" focusable="false" class="icon" `, 1)
		a.icons[strings.TrimSuffix(filepath.Base(f), ".svg")] = template.HTML(svg)
	}
	return nil
}

func (a *App) render(name string, p *Page) ([]byte, error) {
	t, ok := a.tmpl[name]
	if !ok {
		return nil, fmt.Errorf("template %q not found", name)
	}
	var buf bytes.Buffer
	if err := t.ExecuteTemplate(&buf, "base.html", p); err != nil {
		return nil, err
	}
	return pola(buf.Bytes()), nil
}

// initials gives the two letters shown on a portrait placeholder.
func initials(name string) string {
	// Gelar depan dan singkatan bertitik (Dr., Eng., Ir., M.) dilewati,
	// supaya "Dr. Eng. Feerzet Achmad" menjadi FA, bukan DE.
	words := strings.Fields(name)
	var plain []string
	for _, w := range words {
		if !strings.HasSuffix(w, ".") {
			plain = append(plain, w)
		}
	}
	if len(plain) > 0 {
		words = plain
	}
	var out []rune
	for _, w := range words {
		r := []rune(w)
		if len(r) > 0 && len(out) < 2 {
			out = append(out, r[0])
		}
	}
	return strings.ToUpper(string(out))
}
