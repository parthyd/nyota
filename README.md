# Nyota: Digital Invitations

Customers pick a template, fill in their details and get **one link** to send to all their guests.

## How it works

The whole site is static, so GitHub Pages can host it for free. Everything lives in `docs/`:

| Page | Path | What it does |
|---|---|---|
| Home | `docs/index.html` | Gallery of invitation templates |
| Builder | `docs/create/?type=wedding` | A form with a live phone preview. "Get my invitation link" creates the link |
| Invitation | `docs/i/#…` | Shows the invitation. All the details are packed into the link after `#` |
| Premium | `docs/<slug>/` | Hand-built invitation with a short link, photos and custom music (see below) |

Links from the builder carry all the details inside them, so no database or server is needed and the links keep working.

## Invite types and themes

Defined in [`docs/core/types.js`](docs/core/types.js). Adding a new type means adding one entry there.

- **Types:** Wedding (functions can be added and renamed, plus a bride/groom side filter), Engagement, Reception, Anniversary, Birthday Party, First Birthday, Griha Pravesh, New Home Party, Godh Bharai, Naamkaran, Mundan, Puja / Jagran, Retirement / Farewell, Festive Party (Diwali, Holi, Eid…)
- **Themes:** `docs/core/themes/`. Each theme is one CSS file of colours and fonts:
  - Maharani
  - Gulabi
  - Mangal
  - Confetti
  - Bubbles
  - Modern
  - Neelam (navy florals, ivory arch, hanging diyas)
  - Gulmahal (blush palace arch, hanging vines, lotuses)

  Neelam and Gulmahal use original SVG artwork stored in `docs/core/themes/<theme>/`.

Every invitation has:
- a countdown
- Add to calendar, on the main event and on every function
- Google Maps and directions
- WhatsApp RSVP
- background music from the library
- a "Crafted with love by Nyota" credit

## Music library

`docs/core/music/library.js` lists 8 tracks. Every one is free for commercial use, and each entry records its licence and source:

| Track | Mood | Licence |
|---|---|---|
| Shehnai & Veena | Indian wedding | CC BY 3.0: credit shown on the invite |
| Indore | Indian, festive | CC BY 3.0: credit shown on the invite |
| Veena Devotional | Sacred: puja, Griha Pravesh | CC0 |
| Canon in D | Classic wedding | Public domain |
| Here Comes the Bride | Classic wedding | CC BY 3.0: credit shown on the invite |
| Air on the G String | Elegant strings | Public domain |
| Clair de Lune | Dreamy piano | Public domain |
| Gymnopédie No. 1 | Calm piano | CC0 |

To add a track:
1. Use only public domain, CC0 or CC BY music. CC BY tracks need a `credit`, which the invitation footer shows automatically.
2. Compress it with `afconvert -f m4af -d aac -b 80000 in.mp3 out.m4a`.
3. Put the file in `docs/core/music/` and add an entry to `library.js`.

## Premium invitations (photos, short link)

**Customer order form = the builder.** After paying, the customer fills in the builder and sends you their invitation link, plus their photos (on WhatsApp or Drive).

1. Turn their link into an order:
   ```
   node tools/link-to-order.mjs "<their link>" <slug>
   ```
   This writes `orders/<slug>/order.json`. The slug becomes the short link: `yoursite/<slug>/`.
2. Put their photos in `orders/<slug>/photos/` and, optionally, `music.mp3`.
3. Build the page:
   ```
   node tools/new-invite.mjs orders/<slug>
   ```
   This builds `docs/<slug>/`. Commit and push it to publish.

You can also write `order.json` by hand: copy `orders/demo/` as a starting point.

`orders/` is git-ignored because it holds customers' private details.

## Preview locally

```
cd docs && python3 -m http.server 8000
```

Then open http://localhost:8000.
