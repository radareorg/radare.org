Run `make` in pm with an initialized r2pm database (`r2pm -U`).
Deploy index.html and any optional artwork under img/.

- `img/iaito.jpg` replaces the category icon.
- `img/iaito_screenshots/01.jpg`, `02.jpg`, etc. appear in package details.

Use the exact package name and simple filenames (letters, digits, dot,
plus, dash or underscore). JPG, PNG, SVG and WebP files are supported.
Screenshots sort by filename. Run make again after adding images.

Edit ../star.json to assign editorial ratings from 1 to 5. Five-star packages
appear in Featured in file order. Omit a package to leave it unrated.

Artwork sources in the local project checkouts:

- radare.org/n/r2logo.png
- r2ghidra/dist/images/logo.png
- r2frida/r2frida.png
- iaito/dist/ios/Assets.xcassets/AppIcon.appiconset/iaito.png and screenshots/kde-*.png
- r2dec-js image branch, r2dec200.png
- r2ai/doc/images/r2ai-solid-white.png
- r2hermes/r2hermes500.png
- r2wars/csharp/resources/r2wars_logo_transparent.png
- r2dq/dqlogo.png
- r2flutter/doc/images/r2flutter500.png
- r2unity/r2unity.png
- ADI/App/ADI.png
- mai/mai-logo.png
- ipsw/www/static/img/logo/ipsw.svg
- r2renef/dist/images/r2renef.svg
- r2ai/doc/images/decai.svg
- radare2-r2pipe/r2pipe.png
- r2hexpat/hexpat.jpg
- r2mcp/r2mcp.png
- radius2/doc/images/radius2.png
- zword/docs/assets/zword-logo.png
- radare2-extras/r2doom/assets/r2doom-ailogo.jpg
- radare2/doc/images/r2emoji.png
- radare2-webui/src/assets/icons/png/128.png
- r4ghidra/doc/images/r4ghidra-logo2.png
- angr site header, https://angr.io/_astro/logo.Cq-2KGYG.svg
- YARA site header, https://virustotal.github.io/yara/images/logo.png
