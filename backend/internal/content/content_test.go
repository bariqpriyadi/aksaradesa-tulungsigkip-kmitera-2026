package content

import "testing"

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
