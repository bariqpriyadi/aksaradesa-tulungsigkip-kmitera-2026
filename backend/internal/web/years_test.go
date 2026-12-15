package web

import (
	"io/fs"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/bariqpriyadi/aksaradesa-tulungsigkip-kmitera-2026/backend/internal/content"
)

// copyData copies the real data folder into a temporary one, with year 2026 copied again
// as 2027, the way scripts/tahun-baru.sh starts a new year.
func copyData(t *testing.T) string {
	t.Helper()
	dst := t.TempDir()
	err := filepath.WalkDir("../../data", func(p string, d fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		rel, _ := filepath.Rel("../../data", p)
		if d.IsDir() {
			return os.MkdirAll(filepath.Join(dst, rel), 0o755)
		}
		b, err := os.ReadFile(p)
		if err != nil {
			return err
		}
		if err := os.WriteFile(filepath.Join(dst, rel), b, 0o644); err != nil {
			return err
		}
		if dir, name := filepath.Split(rel); filepath.Clean(dir) == "2026" {
			if err := os.MkdirAll(filepath.Join(dst, "2027"), 0o755); err != nil {
				return err
			}
			return os.WriteFile(filepath.Join(dst, "2027", name), b, 0o644)
		}
		return nil
	})
	if err != nil {
		t.Fatal(err)
	}
	return dst
}

func yearsApp(t *testing.T, data string, drafts bool) (*App, http.Handler) {
	t.Helper()
	a, err := New(Options{FrontendDir: "../../../frontend", DataDir: data, Drafts: drafts, SiteURL: "https://example.test", Version: "test"})
	if err != nil {
		t.Fatal(err)
	}
	return a, a.Handler()
}

func TestTwoYears(t *testing.T) {
	a, h := yearsApp(t, copyData(t), false)

	if loc := get(h, "/").Header().Get("Location"); loc != "/2027/" {
		t.Errorf("/ redirects to %q, want the newest year /2027/", loc)
	}
	for _, p := range a.Paths() {
		rec := get(h, p)
		if rec.Code != http.StatusOK {
			t.Errorf("%s: HTTP %d", p, rec.Code)
			continue
		}
		body := rec.Body.String()
		archive := strings.HasPrefix(p, "/2026/")
		if got := strings.Contains(body, `class="arsip-bar"`); got != archive {
			t.Errorf("%s: archive strip shown = %v, want %v", p, got, archive)
		}
		if archive && !strings.Contains(body, `<html lang="id" class="arsip">`) {
			t.Errorf("%s: an archive page needs the arsip class on <html> for the header height", p)
		}
		if !strings.Contains(body, `class="footer-years"`) || !strings.Contains(body, `href="/2026/"`) || !strings.Contains(body, `href="/2027/"`) {
			t.Errorf("%s: the footer should list both years", p)
		}
	}

	// {tahun} in the copied files becomes the copy's own year.
	home := get(h, "/2027/").Body.String()
	if !strings.Contains(home, `href="/2027/program/"`) {
		t.Error("2027 home: the hero button should lead to /2027/program/")
	}
	if strings.Contains(home, "/2026/program/") {
		t.Error("2027 home: a link still points to 2026")
	}
	if rec := get(h, "/2027/tentang/program-2027/"); rec.Code != http.StatusOK {
		t.Errorf("/2027/tentang/program-2027/: HTTP %d", rec.Code)
	}
	if rec := get(h, "/2026/tentang/program-2026/"); rec.Code != http.StatusOK {
		t.Errorf("/2026/tentang/program-2026/: HTTP %d", rec.Code)
	}
	old := get(h, "/2026/").Body.String()
	if !strings.Contains(old, `Ini arsip tahun 2026. <a href="/2027/">Lihat tahun 2027`) {
		t.Error("2026 home: the archive strip should link to 2027")
	}
	if !strings.Contains(old, `<a href="/2026/" aria-current="page">2026</a>`) {
		t.Error("2026 home: the footer should mark 2026 as the current year")
	}
}

func TestDraftYear(t *testing.T) {
	data := copyData(t)
	if err := os.WriteFile(filepath.Join(data, "2027", content.DraftFile), []byte("draf"), 0o644); err != nil {
		t.Fatal(err)
	}

	// Published site: the draft year does not exist yet and 2026 is still the newest.
	a, h := yearsApp(t, data, false)
	for _, p := range a.Paths() {
		if strings.HasPrefix(p, "/2027/") {
			t.Fatalf("draft year exported: %s", p)
		}
	}
	if loc := get(h, "/").Header().Get("Location"); loc != "/2026/" {
		t.Errorf("/ redirects to %q, want /2026/ while 2027 is a draft", loc)
	}
	if rec := get(h, "/2027/"); rec.Code != http.StatusNotFound {
		t.Errorf("/2027/ while a draft: HTTP %d, want 404", rec.Code)
	}
	body := get(h, "/2026/").Body.String()
	if strings.Contains(body, `class="arsip-bar"`) || strings.Contains(body, `class="footer-years"`) {
		t.Error("with one published year there is no archive strip and no year list")
	}

	// Local preview (make dev): the draft shows.
	_, h = yearsApp(t, data, true)
	if rec := get(h, "/2027/"); rec.Code != http.StatusOK {
		t.Errorf("/2027/ in preview: HTTP %d", rec.Code)
	}
}
