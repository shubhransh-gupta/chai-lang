// Token types and everyday Hinglish keyword mappings for Chai (.chai)

export const TokenType = {
  // Literals & identifiers
  NUMBER: 'NUMBER',
  STRING: 'STRING',
  INTERP_START: 'INTERP_START',
  INTERP_MID: 'INTERP_MID',
  INTERP_END: 'INTERP_END',
  IDENT: 'IDENT',
  EOF: 'EOF',
  NEWLINE: 'NEWLINE',

  // Keywords (modern everyday Hinglish)
  PAKKA: 'PAKKA',           // let (immutable)
  BADLO: 'BADLO',           // var (mutable)
  KAMZOR: 'KAMZOR',         // weak (ARC)
  BINAMALIK: 'BINAMALIK',   // unowned (ARC)
  KAAM: 'KAAM',             // func
  SAATH: 'SAATH',           // async
  INTEZAR: 'INTEZAR',       // await
  WAPAS: 'WAPAS',           // return
  AAKHIR: 'AAKHIR',         // defer (scope cleanup)
  PAKKADEKH: 'PAKKADEKH',   // guard (early exit)
  AGAR: 'AGAR',             // if
  WARNA: 'WARNA',           // else
  HAR: 'HAR',               // for
  MEIN: 'MEIN',             // in
  JABTAK: 'JABTAK',         // while
  ROKO: 'ROKO',             // break
  AAGE: 'AAGE',             // continue
  DEKH: 'DEKH',             // switch
  JAB: 'JAB',               // case
  BAAKI: 'BAAKI',           // default
  SAHI: 'SAHI',             // true
  GALAT: 'GALAT',           // false
  KHALI: 'KHALI',           // nil / null
  AUR: 'AUR',               // &&
  YA: 'YA',                 // ||
  NAHI: 'NAHI',             // !
  MODEL: 'MODEL',           // struct (value type)
  CLASS: 'CLASS',           // class (ARC reference type)
  CHUNAAV: 'CHUNAAV',       // enum
  NIYAM: 'NIYAM',           // protocol / interface
  KHUD: 'KHUD',             // self / this
  SHURU: 'SHURU',           // init
  KOSHISH: 'KOSHISH',       // try / do
  PAKDO: 'PAKDO',           // catch
  PHEKO: 'PHEKO',           // throw
  PARDA: 'PARDA',           // declarative UI screen / view
  DIKHAO: 'DIKHAO',         // view body
  RASTA: 'RASTA',           // backend HTTP route
  SERVER: 'SERVER',         // backend server block

  // Punctuation
  LPAREN: 'LPAREN',
  RPAREN: 'RPAREN',
  LBRACE: 'LBRACE',
  RBRACE: 'RBRACE',
  LBRACKET: 'LBRACKET',
  RBRACKET: 'RBRACKET',
  COMMA: 'COMMA',
  COLON: 'COLON',
  SEMI: 'SEMI',
  DOT: 'DOT',
  DOTDOT: 'DOTDOT',
  DOTDOTDOT: 'DOTDOTDOT',
  QUESTION: 'QUESTION',
  DOUBLE_QUESTION: 'DOUBLE_QUESTION',
  BANG: 'BANG',
  ARROW: 'ARROW',

  // Operators
  PLUS: 'PLUS',
  MINUS: 'MINUS',
  STAR: 'STAR',
  SLASH: 'SLASH',
  PERCENT: 'PERCENT',
  EQ: 'EQ',
  EQEQ: 'EQEQ',
  NEQ: 'NEQ',
  LT: 'LT',
  LTE: 'LTE',
  GT: 'GT',
  GTE: 'GTE',
  PLUS_EQ: 'PLUS_EQ',
  MINUS_EQ: 'MINUS_EQ',
};

export const KEYWORDS = {
  pakka: TokenType.PAKKA,
  badlo: TokenType.BADLO,
  kamzor: TokenType.KAMZOR,
  binaMalik: TokenType.BINAMALIK,
  kaam: TokenType.KAAM,
  saath: TokenType.SAATH,
  intezar: TokenType.INTEZAR,
  wapas: TokenType.WAPAS,
  aakhir: TokenType.AAKHIR,
  pakkaDekh: TokenType.PAKKADEKH,
  agar: TokenType.AGAR,
  warna: TokenType.WARNA,
  har: TokenType.HAR,
  mein: TokenType.MEIN,
  jabtak: TokenType.JABTAK,
  roko: TokenType.ROKO,
  aage: TokenType.AAGE,
  dekh: TokenType.DEKH,
  jab: TokenType.JAB,
  baaki: TokenType.BAAKI,
  sahi: TokenType.SAHI,
  galat: TokenType.GALAT,
  khali: TokenType.KHALI,
  aur: TokenType.AUR,
  ya: TokenType.YA,
  nahi: TokenType.NAHI,
  model: TokenType.MODEL,
  class: TokenType.CLASS,
  chunaav: TokenType.CHUNAAV,
  niyam: TokenType.NIYAM,
  khud: TokenType.KHUD,
  shuru: TokenType.SHURU,
  koshish: TokenType.KOSHISH,
  pakdo: TokenType.PAKDO,
  pheko: TokenType.PHEKO,
  parda: TokenType.PARDA,
  dikhao: TokenType.DIKHAO,
  rasta: TokenType.RASTA,
  server: TokenType.SERVER,
};

// Map Chai types to target-language types
export const TYPE_MAP = {
  swift: {
    Int: 'Int',
    Ginti: 'Int',
    Float: 'Double',
    Double: 'Double',
    Text: 'String',
    Shabd: 'String',
    Bool: 'Bool',
    HaNa: 'Bool',
    Any: 'Any',
    Void: 'Void',
  },
  kotlin: {
    Int: 'Int',
    Ginti: 'Int',
    Float: 'Double',
    Double: 'Double',
    Text: 'String',
    Shabd: 'String',
    Bool: 'Boolean',
    HaNa: 'Boolean',
    Any: 'Any',
    Void: 'Unit',
  },
};
