import { defineConfig } from "lint-staged/config"

export default defineConfig({
  "*.ts": ["oxfmt --write", "oxlint"],
  "*.vue": ["oxfmt --write", "oxlint", "stylelint --fix"],
  "*.css": ["oxfmt --write", "stylelint --fix"],
  "*.{json,html}": "oxfmt --write"
})