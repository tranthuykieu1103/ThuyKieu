#!/usr/bin/env bash
# Tạo SFX "ting" nhẹ dùng khi hiện CTA (video gốc có 1 tiếng chime nhỏ lúc hiện "Comment ...")
ffmpeg -v error -y -f lavfi -i "sine=f=1318:d=1.2" -f lavfi -i "sine=f=1975:d=1.2" \
  -filter_complex "[0][1]amix=inputs=2,afade=t=out:st=0.05:d=1.15,volume=0.6" -ar 44100 "${1:-public/chime.wav}"
echo "saved ${1:-public/chime.wav}"
