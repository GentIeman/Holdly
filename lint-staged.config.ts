import { defineConfig } from "lint-staged/config"

export default defineConfig({
  "*.ts": ["oxfmt --write", "oxlint"],
  "*.vue": ["oxfmt --write", "stylelint --fix"],
  "*.css": ["oxfmt --write", "stylelint --fix"],
  "*.{json,html}": "oxfmt --write"
})