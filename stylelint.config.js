import postcssHtml from 'postcss-html';

/** @type {import('stylelint').Config} */
export default {
  extends: ['stylelint-config-standard-scss'],
  overrides: [{ files: ['**/*.astro'], customSyntax: postcssHtml }],
  rules: {
    // Sass module system only: @use/@forward, never @import.
    'at-rule-disallowed-list': ['import'],
    'scss/no-global-function-names': true,
    'color-function-notation': 'modern',
    'color-function-alias-notation': 'without-alpha',
    'alpha-value-notation': 'percentage',
    'media-feature-range-notation': 'context',
    'selector-not-notation': 'complex',
    'declaration-property-value-no-unknown': true,
    // Astro scoped styles: :global() reaches into child components.
    'selector-pseudo-class-no-unknown': [
      true,
      { ignorePseudoClasses: ['global'] },
    ],
    // BEM: block__element--modifier
    'selector-class-pattern': [
      '^[a-z][a-z0-9]*(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$',
      { message: 'Use kebab-case BEM.' },
    ],
    'property-disallowed-list': [
      [
        'margin-left',
        'margin-right',
        'padding-left',
        'padding-right',
        'left',
        'right',
        'width',
        'height',
      ],
      {
        message:
          'Use logical properties (margin-inline, inset-inline, inline-size, block-size).',
      },
    ],
  },
};
