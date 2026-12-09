import githubDark from "@shikijs/themes/github-dark";
import githubLight from "@shikijs/themes/github-light";
import shiki from "@comark/plugin-shiki";
import type { ShikiOptions } from "@comark/plugin-shiki";
import './index.css'


export default function highlightPlugin(options?: ShikiOptions) {
  return shiki({
    themes: {
      light: githubLight,
      dark: githubDark,
    },
    ...options,
  })
}
