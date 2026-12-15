package web

import (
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

func hasClass(classes []string, names ...string) bool {
	for _, c := range classes {
		for _, n := range names {
			if c == n {
				return true
			}
		}
	}
	return false
}

func blockKind(classes []string) int {
	switch {
	case hasClass(classes, "page-head", "page-hero"):
		return headBlock
	case hasClass(classes, "hero", "showcase", "image-band", "bleed"):
		return photoBlock
	case hasClass(classes, "band") && hasClass(classes, "band-white", "band-paper", "band-green", "band-ink"):
		return bandBlock
	}
	return notBlock
}

// bandTone is the background colour of a band: white, paper, green or ink.
func bandTone(classes []string) string {
	for _, t := range []string{"white", "paper", "green", "ink"} {
		if hasClass(classes, "band-"+t) {
			return t
		}
	}
	return ""
}

// pola marks the bands that carry the faint batik with the class "pola".
//
// Neighbouring bands of the same colour form one group and are patterned together, so the
// batik runs through them as one surface (main.js lines the pattern up across them). Two
// neighbouring blocks of different colours are never both patterned, white and paper
// included; a page head counts as patterned (its pita) and a photo block as plain. Within
// those rules as many bands as possible are patterned, a group of several bands goes before
// a single band, and on a tie the earlier block is patterned. Blocks are taken in document
// order, so a band that closes an article and the band after the article count as
// neighbours, as they appear on screen.
func pola(page []byte) []byte {
	type unit struct {
		fixed  int   // 0 free, 1 always patterned, -1 never
		weight int   // for a group of bands
		bands  []int // indexes into marks
	}
	marks := classAttr.FindAllSubmatchIndex(page, -1)
	var units []unit
	lastTone := ""
	for i, m := range marks {
		classes := strings.Fields(string(page[m[2]:m[3]]))
		switch blockKind(classes) {
		case headBlock:
			units = append(units, unit{fixed: 1})
			lastTone = ""
		case photoBlock:
			units = append(units, unit{fixed: -1})
			lastTone = ""
		case bandBlock:
			tone := bandTone(classes)
			if tone == lastTone {
				units[len(units)-1].bands = append(units[len(units)-1].bands, i)
			} else {
				units = append(units, unit{bands: []int{i}})
			}
			lastTone = tone
		}
	}
	if len(units) == 0 {
		return page
	}
	for i := range units {
		if n := len(units[i].bands); n > 0 {
			units[i].weight = 2 * n
			if n > 1 {
				units[i].weight++
			}
		}
	}

	// best[i][p] is the most weight units i.. can still add when unit i-1 is plain (p = 0)
	// or patterned (p = 1); -1 if no choice is allowed. Filled from the end, so the choices
	// can then be made from the top, patterning a unit whenever that loses nothing.
	n := len(units)
	best := make([][2]int, n+1)
	allowed := func(i, p, s int) bool {
		u := units[i]
		return !(u.fixed == 1 && s == 0) && !(u.fixed == -1 && s == 1) && !(p == 1 && s == 1) && best[i+1][s] >= 0
	}
	for i := n - 1; i >= 0; i-- {
		for p := 0; p < 2; p++ {
			best[i][p] = -1
			for s := 0; s < 2; s++ {
				if allowed(i, p, s) {
					if v := best[i+1][s] + s*units[i].weight; v > best[i][p] {
						best[i][p] = v
					}
				}
			}
		}
	}
	if best[0][0] < 0 {
		return page // two page heads in a row: nothing sensible to do
	}
	marked := map[int]bool{}
	prev := 0
	for i, u := range units {
		s := 0
		if allowed(i, prev, 1) && best[i+1][1]+u.weight == best[i][prev] {
			s = 1
			for _, b := range u.bands {
				marked[b] = true
			}
		}
		prev = s
	}

	var out []byte
	last := 0
	for i, m := range marks {
		if !marked[i] {
			continue
		}
		out = append(out, page[last:m[3]]...)
		out = append(out, " pola"...)
		last = m[3]
	}
	return append(out, page[last:]...)
}
