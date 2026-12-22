// Prism themes aligned with the site's light/dark surface and text tokens.
// Used by docusaurus.config.js (Node) so code blocks belong to the same palette
// as the rest of the interface instead of falling back to Palenight in light mode.

const lightTheme = {
  plain: {
    color: '#1f2430',
    backgroundColor: '#f6f8fb',
  },
  styles: [
    {
      types: ['comment', 'prolog', 'doctype', 'cdata'],
      style: {color: '#667085', fontStyle: 'italic'},
    },
    {
      types: ['punctuation', 'operator', 'entity'],
      style: {color: '#535b6b'},
    },
    {
      types: ['property', 'tag', 'constant', 'symbol', 'deleted'],
      style: {color: '#b42318'},
    },
    {
      types: ['boolean', 'number'],
      style: {color: '#b54708'},
    },
    {
      types: ['selector', 'attr-name', 'string', 'char', 'builtin', 'inserted'],
      style: {color: '#0a7a43'},
    },
    {
      types: ['atrule', 'attr-value', 'keyword'],
      style: {color: '#4d4af0'},
    },
    {
      types: ['function', 'class-name'],
      style: {color: '#1a5fb4'},
    },
    {
      types: ['regex', 'important', 'variable'],
      style: {color: '#b54708'},
    },
  ],
};

const darkTheme = {
  plain: {
    color: '#e6eaf2',
    backgroundColor: '#12151c',
  },
  styles: [
    {
      types: ['comment', 'prolog', 'doctype', 'cdata'],
      style: {color: '#8a94a6', fontStyle: 'italic'},
    },
    {
      types: ['punctuation', 'operator', 'entity'],
      style: {color: '#9aa4b6'},
    },
    {
      types: ['property', 'tag', 'constant', 'symbol', 'deleted'],
      style: {color: '#ff9b8f'},
    },
    {
      types: ['boolean', 'number'],
      style: {color: '#f2b26b'},
    },
    {
      types: ['selector', 'attr-name', 'string', 'char', 'builtin', 'inserted'],
      style: {color: '#7bdca2'},
    },
    {
      types: ['atrule', 'attr-value', 'keyword'],
      style: {color: '#a5a2ff'},
    },
    {
      types: ['function', 'class-name'],
      style: {color: '#8cc8ff'},
    },
    {
      types: ['regex', 'important', 'variable'],
      style: {color: '#f2b26b'},
    },
  ],
};

module.exports = {lightTheme, darkTheme};
