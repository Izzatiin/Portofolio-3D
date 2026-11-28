# Credits

## 3D characters (CC0, by Quaternius)

All four are rigged and animated, published by Quaternius under CC0 1.0 (public domain, commercial use allowed, no attribution required). Each page below states author "Quaternius" and license "CC0 1.0"; quaternius.com states "CC0" for its whole library (https://quaternius.com/license.html).

| Site name | Model | Source | License | Clips kept |
|---|---|---|---|---|
| Hoodie | Hoodie Character | https://poly.pizza/m/gKLBoRsyKe | CC0 1.0 | Idle_Neutral, Wave, Interact |
| Casual | Casual Character | https://poly.pizza/m/kZ3DmIoGip | CC0 1.0 | Idle_Neutral, Wave, Interact |
| Woman | Woman Casual | https://poly.pizza/m/jpKRgGDxhk | CC0 1.0 | Female_Idle, Female_Clapping |
| Business | Business Man | https://poly.pizza/m/JFrLIKqvCH | CC0 1.0 | Idle_Neutral, Wave, Interact |

Author page: https://poly.pizza/u/Quaternius, https://quaternius.com

Modifications (`npm run models`, see `scripts/optimize-models.mjs`): unused animation clips removed, keyframes resampled, textures converted to WebP (max 1024 px), geometry quantized and meshopt-compressed with gltf-transform. Source GLBs are not committed (`tools-src/` is git-ignored).

Note: the original Quaternius pack downloads are Google Drive folders that were rate-limited when this was built, so the GLBs were fetched from the poly.pizza mirror and the license was checked against the model pages there.

## Other assets

- Tech icons in `public/icons`: devicon, MIT, https://github.com/devicons/devicon
- Fonts: Bricolage Grotesque and JetBrains Mono (SIL OFL 1.1) via `@fontsource-variable`
- Portrait and project screenshots: from the original portfolio (owner's own images)
