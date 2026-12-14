package web

import (
	"os"
	"path/filepath"
	"strings"
)

// ReadVersion reads the VERSION file at the repository root.
func ReadVersion(root string) string {
	b, err := os.ReadFile(filepath.Join(root, "VERSION"))
	if err != nil {
		return "dev"
	}
	return strings.TrimSpace(string(b))
}
