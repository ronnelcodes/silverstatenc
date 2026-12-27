# Silver State Notary Co.

Static HTML, CSS and JavaScript on Cloudflare Pages. No build step. `main` is the live site.

- `index.html`: the whole site, including the legal text in `<dialog>` elements
- `script.js`: menu, fee estimate, appointment form
- `functions/api/appointment.js`: receives requests. Never commit secret values.
- Fees appear in the table in `index.html` and in `calc()` in `script.js`. Change both together.
- Palette: Authority Blue `#164B7A` (signature), Steel Blue `#4E88B7`, Nevada Silver `#A8B2BD`, Graphite `#343C44`, Document Gray `#F1F4F7`, white. Set at the top of `styles.css`.
- Photos: `PHOTO-CREDITS.md`
