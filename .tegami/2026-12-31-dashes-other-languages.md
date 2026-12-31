---
packages:
  "@renga/cli": minor
---

### ✨ Allow dashes with `AGENT_DASHES`

Set `AGENT_DASHES=allow` in `renga.conf` to turn off every dash check while the other writing checks stay on. It suits languages such as German, French and Spanish, where dashes are normal punctuation.

### 🎨 Dashes pass in Russian, Chinese and other non-Latin scripts

Replies and files keep their dashes on any line mostly written in a non-Latin script, with nothing to set up.
