# Inter Latin variable webfont

The unmodified Inter font is self-hosted to avoid a runtime dependency on Google
Fonts. Only the Latin WOFF2 subset is included. It supports normal styles with
variable weights from 100 to 900 and uses `font-display: swap` in the associated
CSS face declaration.

- Font family: Inter, by Rasmus Andersson and the Inter Project authors.
- CSS source: https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap
- Font source: https://fonts.gstatic.com/s/inter/v20/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa1ZL7.woff2
- License source: https://raw.githubusercontent.com/rsms/inter/master/LICENSE.txt
- License: SIL Open Font License 1.1, included in `OFL.txt`.
- File: `inter-latin.woff2` (48,256 bytes).
- SHA-256: `3100e775e8616cd2611beecfa23a4263d7037586789b43f035236a2e6fbd4c62`.

The font binary has not been subsetted, converted or otherwise modified locally.
The associated `src/components/brand/brand-fonts.css` declares the original Latin
Unicode range and has no global styles. Keep system and script-appropriate
fallback fonts in the application stack for Hindi, Malayalam and other glyphs
outside the included range.
