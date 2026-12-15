package web

import (
	"bytes"
	"regexp"
	"strings"
)

// classAttr finds every class attribute in a rendered page, in document order.
var classAttr = regexp.MustCompile(`class="([^"]*)"`)

// Block kinds, from the classes of the full-width blocks a page is made of.
const (
	notBlock   = iota
	headBlock  // page head or page hero: already patterned by its pita (and medallion)
	photoBlock // hero, photo band, showcase, full-width figure: plain
	bandBlock  // a coloured band that may carry the batik
)

func blockKind(classes []string) int {
	has := func(names ...string) bool {
		for _, c := range classes {
			for _, n := range names {
				if c == n {
					return true
				}
			}
		}
		return false
	}
	switch {
	case has("page-head", "page-hero"):
		return headBlock
	case has("hero", "showcase", "image-band", "bleed"):
		return photoBlock
	case has("band") && has("band-white", "band-paper", "band-green", "band-ink"):
		return bandBlock
	}
	return notBlock
}

// pola marks the bands that carry the faint batik with the class "pola": a band gets it only
// when the block just above it is not patterned, so two neighbouring blocks are never both
// patterned. Blocks are taken in document order, so a band that closes an article and the
// band after the article count as neighbours, as they appear on screen.
func pola(page []byte) []byte {
	prev := false
	return classAttr.ReplaceAllFunc(page, func(m []byte) []byte {
		classes := strings.Fields(string(m[len(`class="`) : len(m)-1]))
		switch blockKind(classes) {
		case headBlock:
			prev = true
		case photoBlock:
			prev = false
		case bandBlock:
			if prev {
				prev = false
				return m
			}
			prev = true
			var b bytes.Buffer
			b.WriteString(`class="`)
			b.WriteString(strings.Join(append(classes, "pola"), " "))
			b.WriteString(`"`)
			return b.Bytes()
		}
		return m
	})
}
