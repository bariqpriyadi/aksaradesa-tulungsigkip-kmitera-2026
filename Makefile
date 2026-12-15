# Semua perintah dijalankan dari folder backend/.
.PHONY: dev test export pages build watermark tahun-baru

# Tahun terbaru yang punya folder data, misalnya 2026.
TERAKHIR := $(shell ls backend/data | grep -E '^[0-9]{4}$$' | sort | tail -n 1)
TAHUN ?= $(TERAKHIR)

dev:      ## server lokal http://localhost:8080, template dan data dimuat ulang tiap request, tahun draf ikut tampil
	cd backend && go run ./cmd/server -dev

test:     ## format, vet, dan tes
	cd backend && gofmt -l . && go vet ./... && go test ./...

export:   ## HTML statis ke dist/ untuk dibuka di root domain
	cd backend && go run ./cmd/export -out ../dist

pages:    ## HTML statis seperti di GitHub Pages
	cd backend && go run ./cmd/export -out ../dist -base /aksaradesa-tulungsigkip-kmitera-2026 \
		-site-url https://bariqpriyadi.github.io/aksaradesa-tulungsigkip-kmitera-2026

build:    ## binary server ke bin/server
	cd backend && go build -o ../bin/server ./cmd/server

IN ?= foto-asli
OUT ?= frontend/static/img/$(TAHUN)/dokumentasi
THUMB ?= 800x450
watermark: ## watermark foto dan thumbnail galeri: make watermark IN=foto-asli/pelatihan OUT=frontend/static/img/2026/dokumentasi/pelatihan
	python3 tools/watermark/watermark.py $(IN) -o $(OUT) --thumb $(THUMB)

tahun-baru: ## salin data tahun terbaru menjadi draf tahun baru: make tahun-baru TAHUN=2027
	sh scripts/tahun-baru.sh $(TERAKHIR) $(TAHUN)
