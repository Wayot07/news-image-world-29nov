# news-image-20261129 — THE WORLD, Sunday 29 November 2026

A broadsheet front page summing up the world's news of Sunday 29 November
2026 in one image: Spain votes in a snap general election, with the far
right in sight of national power for the first time since Franco — plus the
day's other stories from Jerusalem, Taipei, Wellington, Riyadh, Bologna,
Tegucigalpa, New Delhi and Mecca.

Entry for the make.fun competition
[news-image-20261129](https://make.fun/c/news-image-20261129/) ($100, 50 paid
places). The image (`entry.png`, 1024×1024 PNG) was drawn with Python PIL
and is shipped in this repository; `main.ts` validates it and copies it to
the output directory.

## Run

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` uses only the Node 22 standard library and makes no network calls.
It checks the PNG magic bytes and IHDR dimensions (≤1024×1024), the 1 MiB
size limit, copies `entry.png` to `$MAKEFUN_OUTPUT_DIR/entry.png`, then
verifies the copy is byte-identical and prints its size, dimensions and
sha256.
