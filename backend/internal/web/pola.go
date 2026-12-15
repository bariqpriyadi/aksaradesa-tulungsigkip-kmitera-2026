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

// bandTone groups band colours as they look side by side: white and paper read as one.
func bandTone(classes []string) string {
	switch {
	case hasClass(classes, "band-green"):
		return "green"
	case hasClass(classes, "band-ink"):
		return "ink"
	}
	return "light"
}

// pola marks the bands that carry the faint batik with the class "pola".
//
// Neighbouring bands of the same tone form one group and are patterned together, so the
// batik runs through them as one surface (main.js lines the pattern up across them). Two
// neighbouring blocks of different tones are never both patterned; a page head counts as
// patterned (its pita) and a photo block as plain. The one exception is a group of several
// bands right below a page head: the pita already parts it from the head, and leaving a run
// that long plain empties most of the page, so it may carry the batik. Within those rules as
// many bands as possible are patterned, and a group of several bands goes before a single
// band. Blocks are taken in document order, so a band that closes an article and the band
// after the article count as neighbours, as they appear on screen.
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

	// mayTouch reports whether two neighbouring units may both be patterned.
	mayTouch := func(a, b unit) bool {
		return (a.fixed == 1 && len(b.bands) > 1) || (b.fixed == 1 && len(a.bands) > 1)
	}

	// Best total weight up to unit i, with unit i plain (0) or patterned (1); -1 if impossible.
	n := len(units)
	best := make([][2]int, n)
	from := make([][2]int, n)
	for i, u := range units {
		for s := 0; s < 2; s++ {
			best[i][s] = -1
			if (u.fixed == 1 && s == 0) || (u.fixed == -1 && s == 1) {
				continue
			}
			gain := 0
			if s == 1 {
				gain = u.weight
			}
			if i == 0 {
				best[i][s] = gain
				continue
			}
			for p := 0; p < 2; p++ {
				if best[i-1][p] < 0 || (p == 1 && s == 1 && !mayTouch(units[i-1], u)) {
					continue
				}
				if v := best[i-1][p] + gain; v > best[i][s] {
					best[i][s], from[i][s] = v, p
				}
			}
		}
	}
	if best[n-1][0] < 0 && best[n-1][1] < 0 {
		return page // two page heads in a row: nothing sensible to do
	}
	state := make([]int, n)
	if best[n-1][1] > best[n-1][0] {
		state[n-1] = 1
	}
	for i := n - 1; i > 0; i-- {
		state[i-1] = from[i][state[i]]
	}

	marked := map[int]bool{}
	for i, u := range units {
		if state[i] == 1 {
			for _, b := range u.bands {
				marked[b] = true
			}
		}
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
