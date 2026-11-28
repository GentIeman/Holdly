import { defineConfig } from "stylelint-define-config"

const propertiesOrder = [
  {
    properties: [
      "display",
      "flex",
      "flex-direction",
      "flex-shrink",
      "grid-template-columns",
      "grid-template-rows",
      "align-content",
      "align-items",
      "align-self",
      "justify-content",
      "justify-items",
      "justify-self",
      "place-content",
      "place-items",
      "gap"
    ]
  },
  {
    properties: ["position", "top", "right", "bottom", "inset-inline-start"]
  },
  {
    properties: [
      "margin",
      "margin-top",
      "margin-right",
      "margin-bottom",
      "margin-left",
      "margin-block",
      "padding",
      "padding-top",
      "padding-right",
      "padding-bottom",
      "padding-left",
      "padding-block"
    ]
  },
  {
    properties: [
      "box-sizing",
      "width",
      "height",
      "min-width",
      "min-height",
      "max-width",
      "max-height",
      "aspect-ratio"
    ]
  },
  {
    properties: [
      "font",
      "font-family",
      "font-size",
      "font-weight",
      "line-height",
      "color",
      "text-align",
      "text-decoration",
      "text-decoration-color",
      "text-rendering",
      "text-wrap",
      "white-space",
      "list-style"
    ]
  },
  {
    properties: [
      "border",
      "border-color",
      "border-top",
      "border-left",
      "border-radius",
      "outline",
      "outline-offset",
      "color-scheme",
      "background",
      "background-color",
      "box-shadow"
    ]
  },
  {
    properties: [
      "opacity",
      "object-fit",
      "backdrop-filter",
      "transform",
      "transition",
      "animation",
      "animation-duration",
      "animation-play-state"
    ]
  },
  {
    properties: ["content", "cursor", "user-select"]
  },
  {
    properties: ["overflow"]
  }
]

export default defineConfig({
  extends: ["stylelint-config-recommended-vue"],
  plugins: ["stylelint-order", "@stylistic/stylelint-plugin"],
  rules: {
    "order/properties-order": [
      propertiesOrder,
      {
        severity: "warning",
        unspecified: "bottomAlphabetical"
      }
    ]
  }
})