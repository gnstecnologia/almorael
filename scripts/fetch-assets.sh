#!/bin/bash
# Baixa a mídia real do Google Drive (links públicos) e otimiza para web.
# Uso: bash scripts/fetch-assets.sh
set -euo pipefail
cd "$(dirname "$0")/.."

FFMPEG="${FFMPEG:-ffmpeg}"
ROOT="$(pwd)"

dl() { # dl <id> <dest>  (endpoint público que já resolve o virus-scan warning)
  local id="$1" dest="$2"
  if [ -s "$dest" ] && ! head -c 200 "$dest" | grep -qi '<html'; then
    echo "· $dest (já existe)"
    return 0
  fi
  echo "↓ $dest"
  curl -sL --max-time 180 -o "$dest" \
    "https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t"
}

optimg() { # optimg <src> <dst.jpg>
  "$FFMPEG" -y -loglevel error -i "$1" -vf "scale='min(1600,iw)':-2" -q:v 3 "$2"
}

# ---------- Fotos reais ----------
dl 1D_iiF-jzbQRcrlmquNpiVX5TZfiunBvi "$ROOT/assets/images/residencial/home-cinema.jpg"
dl 1tpqiWoWp5hd8cXBisI8VoF662nhNztRn "$ROOT/assets/images/residencial/outdoor-mastercasa.jpg"
dl 14-Om6iEsxz-f8xn6izoBBhZm3tRYIfiq "$ROOT/assets/images/comercial/natuzzi.jpg"
dl 1B1gUxa13hO5zlUuROmguCASFDOIsPoqe "$ROOT/assets/images/comercial/farmacia-chanfrada.jpg"
dl 1W4B7P67_Zk1RB1aF9tM6JGc3yucXrfli "$ROOT/assets/images/projetos-especiais/museu-tunel.jpg"
dl 1gX_w7Pjqkh2aoNLh1hGVuZR8jaXmcSks "$ROOT/assets/images/projetos-especiais/museu-quadros.jpg"
dl 1EuUrcGzOhuS8h3P2D2REGE-3sxdqdAP3 "$ROOT/assets/images/projetos-especiais/museu-luminarias.jpg"
dl 1wJ9jz8cPrG4MAtXqYVGFpZRHewXyZDe5 "$ROOT/assets/images/diferenciais/instalacao.jpg"

# ---------- Frames extraídos de vídeos dedicados ----------
frame() { # frame <id> <dest.jpg> [timestamp]
  local id="$1" dest="$2" ts="${3:-2}"
  local tmp="$ROOT/.tmp-frame"
  dl "$id" "$tmp"
  "$FFMPEG" -y -loglevel error -ss "$ts" -i "$tmp" -frames:v 1 -q:v 3 "$dest"
  rm -f "$tmp"
}

frame 1B8-ivux1XJ9uynRt_DNs3dnfEZwJGKdA "$ROOT/assets/images/projetos-especiais/chanfrada.jpg" 1
frame 1DvPH8nmjRxLwQ98PkP1QI4FxYiY29H8n "$ROOT/assets/images/projetos-especiais/carro.jpg" 1
frame 1CnRDDeCeWjStlJDUaN1q7uhPLSAX35P_ "$ROOT/assets/images/comercial/totem.jpg" 1
frame 1GxEq1koaRb0-4JqGHflKVzhHpgL6ap_y "$ROOT/assets/images/diferenciais/solda.jpg" 1
frame 1qX8eQ8FaxdqdtotVQRxDnz9a9H6rt_ju "$ROOT/assets/images/diferenciais/config.jpg" 1
frame 1ccpE29TBlnPdJqpEjcg5WxiMsHT28cUK "$ROOT/assets/images/diferenciais/componentes.jpg" 1
frame 1K7jAQTMa_jDax9cILZ4PK-x6Jm8XGKlK "$ROOT/assets/images/diferenciais/fabrica.jpg" 1
frame 15H09xVPHzijwH4QFgpQlgDuH398W-DG2 "$ROOT/assets/images/cases/puket.jpg" 1

# ---------- Hero: baixa o vídeo editado original, depois comprime ----------
HERO_SRC="$ROOT/assets/videos/hero/hero-src.mp4"
dl 1AY6nBPGgKDYLR7NZYMhXd0Ipb_VS_nJy "$HERO_SRC"

# Frames candidatos de cubo/globo (o vídeo editado mostra cubo e bola).
mkdir -p "$ROOT/.tmp-hero"
DUR=$("$FFMPEG" -i "$HERO_SRC" 2>&1 | grep -oE 'Duration: [0-9:.]+' | cut -d' ' -f2 | head -1)
echo "hero duração: $DUR"
for frac in 0.1 0.2 0.3 0.4 0.5 0.6 0.7 0.8; do
  "$FFMPEG" -y -loglevel error -ss "$frac" -i "$HERO_SRC" -frames:v 1 -q:v 3 "$ROOT/.tmp-hero/f$frac.jpg"
done

# Comprime o hero para web (720p, H.264, ~6-8MB).
"$FFMPEG" -y -loglevel error -i "$HERO_SRC" \
  -vf "scale='min(1280,iw)':-2" -c:v libx264 -crf 28 -preset veryslow \
  -movflags +faststart -an "$ROOT/assets/videos/hero/hero.mp4"

# Poster do hero.
"$FFMPEG" -y -loglevel error -ss 0.5 -i "$HERO_SRC" -frames:v 1 -q:v 3 "$ROOT/assets/videos/hero/poster.jpg"

echo "OK. Hero: $(du -h "$ROOT/assets/videos/hero/hero.mp4" | cut -f1)"
echo "Candidatos cubo/globo em .tmp-hero/ — escolher e copiar."
