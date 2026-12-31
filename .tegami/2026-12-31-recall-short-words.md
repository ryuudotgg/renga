---
packages:
  "@renga/cli": patch
---

### 🐛 Recall finds two-character Chinese, Japanese and Korean words

`renga recall` finds a word of one or two characters inside a longer run of text, so `缓存` finds `清理缓存数据`. Thai, Lao, Khmer and Burmese work the same way, and short words in other scripts still match whole words only.
