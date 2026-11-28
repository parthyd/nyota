# Wedding Invitation Builder

A template for selling personalised digital wedding invitations. One shared engine builds a separate invitation page for each couple, at their own link (e.g. `yoursite/ananya-parth/`).

## Folder layout

```
docs/                  ← the public website (served by GitHub Pages from /docs)
  core/engine.js       shared engine that draws every invitation
  core/base.css        shared layout
  core/themes/*.css    one file per theme (colours + fonts)
  demo/                the demo invitation, for showing to buyers
  <slug>/              one folder per customer, created by the build script
orders/                ← PRIVATE customer details; git-ignored (except the demo)
  <slug>/order.json
  <slug>/photos/*.jpg  optional gallery photos
  <slug>/music.mp3     optional background music
tools/
  new-invite.mjs       build script
  site.json            your brand name + site URL
```

## Fulfilling an order

1. Copy `orders/demo/` to `orders/<couple>/`, for example `orders/ananya-parth/`.
2. Edit `order.json` with the customer's details. Add their photos to `photos/`, and their music as `music.mp3`.
3. Run:
   ```
   node tools/new-invite.mjs orders/ananya-parth
   ```
   The script checks the order. If anything is missing or in the wrong format, it lists every problem.
4. Open `docs/ananya-parth/index.html` to preview the invitation.
5. Publish it with git commit and push, then send the couple their link.

## Links the couple can share

| Link | What the guest sees |
|---|---|
| `…/ananya-parth/` | the standard invitation |
| `…/ananya-parth/?to=Rahul%20Mehta` | "Dear Rahul Mehta" on the cover, and their name already filled in the RSVP form |
| `…/ananya-parth/?side=bride` | only the bride-side and shared events |
| `…/ananya-parth/?side=groom&to=Amit` | both of the above |

## order.json fields

| Field | Notes |
|---|---|
| `slug` | the URL name. If left out, it's made from the bride's and groom's names |
| `theme` | the name of a file in `docs/core/themes/` (currently: `maharani`) |
| `bride` / `groom` | `name` is required. `fullName`, `parents`, `grandparents` and `relation` are optional |
| `wedding` | `date` as `YYYY-MM-DD`, `time` as `HH:MM` in 24-hour format |
| `venue` | `name` and `address` are required. `city` is optional |
| `events[]` | `name`, `date` and `time` are required. Also: `type` (one of haldi, mehndi, sangeet, wedding, reception, other), `venue`, `address`, `note`, `side` (both, bride or groom), and `hours` (event length, used for the calendar) |
| `rsvp` | `whatsapp` is the number with country code, digits only. `deadline` is `YYYY-MM-DD` |
| `blessing`, `tagline`, `storyLine`, `closing`, `hashtag` | optional text. Set `blessing` to `""` to hide it |

## Adding a theme

Copy `docs/core/themes/maharani.css` to a new file, for example `gulabi.css`, and change the colours and fonts. Then set `"theme": "gulabi"` in the order.

## Going live

Set `siteUrl` in `tools/site.json`, for example `https://yourbrand.in`. The build script uses it for WhatsApp link previews.
