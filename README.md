# Silver State Notary Co.

Static HTML, CSS and JavaScript on Cloudflare Pages. No build step. `main` is the live site.

- `index.html`: the whole site, including the legal text in `<dialog>` elements
- `script.js`: menu, fee estimate, appointment form
- `functions/api/appointment.js`: receives requests. Never commit secret values.
- Fees appear in the table in `index.html` and in `calc()` in `script.js`. Change both together.
- Palette: navy `#1A3154` and `#122641`, silver `#B0B2B5` and `#D8DADD`, steel `#747A82`, white
- Photos: `PHOTO-CREDITS.md`
