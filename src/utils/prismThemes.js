// Prism themes aligned with the site's light/dark surface and text tokens.
// Used by docusaurus.config.js (Node) so code blocks belong to the same palette
// as the rest of the interface instead of falling back to Palenight in light mode.

const lightTheme = {
  plain: {
    color: '#2b2350',
    backgroundColor: '#f8f4ff',
  },
  styles: [
    {
      types: ['comment', 'prolog', 'doctype', 'cdata'],
      style: {color: '#6b6190', fontStyle: 'italic'},
    },
    {
      types: ['punctuation', 'operator', 'entity'],
      style: {color: '#5a5178'},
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
    color: '#f4efff',
    backgroundColor: '#191430',
  },
  styles: [
    {
      types: ['comment', 'prolog', 'doctype', 'cdata'],
      style: {color: '#a79fce', fontStyle: 'italic'},
    },
    {
      types: ['punctuation', 'operator', 'entity'],
      style: {color: '#b0a6d8'},
    },
    {
      types: ['property', 'tag', 'constant', 'symbol', 'deleted'],
      style: {color: '#ff9ecf'},
    },
    {
      types: ['boolean', 'number'],
      style: {color: '#ffd08a'},
    },
    {
      types: ['selector', 'attr-name', 'string', 'char', 'builtin', 'inserted'],
      style: {color: '#8ef0c4'},
    },
    {
      types: ['atrule', 'attr-value', 'keyword'],
      style: {color: '#c8b3ff'},
    },
    {
      types: ['function', 'class-name'],
      style: {color: '#8fd3ff'},
    },
    {
      types: ['regex', 'important', 'variable'],
      style: {color: '#ffd08a'},
    },
  ],
};

module.exports = {lightTheme, darkTheme};
