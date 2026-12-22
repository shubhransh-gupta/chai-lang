import { TokenType, KEYWORDS } from './tokens.js';

export class LexerError extends Error {
  constructor(message, line, col) {
    super(`Line ${line}, Col ${col}: ${message}`);
    this.name = 'LexerError';
    this.line = line;
    this.col = col;
  }
}

export function tokenize(source) {
  const tokens = [];
  let i = 0;
  let line = 1;
  let col = 1;

  // Stack to track nested \( ... ) string interpolations
  // Each entry is the current paren depth inside that interpolation
  const interpStack = [];

  const peek = (offset = 0) => source[i + offset] ?? '';
  const advance = () => {
    const ch = source[i++];
    if (ch === '\n') {
      line++;
      col = 1;
    } else {
      col++;
    }
    return ch;
  };

  const push = (type, value, startLine = line, startCol = col) => {
    tokens.push({ type, value, line: startLine, col: startCol });
  };

  function readStringSegment(isContinuation) {
    const startLine = line;
    const startCol = col;
    let str = '';
    while (i < source.length) {
      const ch = peek();
      if (ch === '"') {
        advance();
        push(isContinuation ? TokenType.INTERP_END : TokenType.STRING, str, startLine, startCol);
        return;
      }
      if (ch === '\\') {
        advance();
        const next = peek();
        if (next === '(') {
          advance();
          push(isContinuation ? TokenType.INTERP_MID : TokenType.INTERP_START, str, startLine, startCol);
          interpStack.push(0);
          return;
        }
        if (next === 'n') { advance(); str += '\n'; }
        else if (next === 't') { advance(); str += '\t'; }
        else if (next === 'r') { advance(); str += '\r'; }
        else if (next === '"') { advance(); str += '"'; }
        else if (next === '\\') { advance(); str += '\\'; }
        else if (next === '$') { advance(); str += '$'; }
        else { str += advance(); }
        continue;
      }
      if (ch === '\n') {
        throw new LexerError('Unterminated string literal', line, col);
      }
      str += advance();
    }
    throw new LexerError('Unterminated string literal', startLine, startCol);
  }

  while (i < source.length) {
    const ch = peek();
    const startLine = line;
    const startCol = col;

    // Horizontal whitespace
    if (ch === ' ' || ch === '\t' || ch === '\r') {
      advance();
      continue;
    }

    // Newline
    if (ch === '\n') {
      advance();
      if (tokens.length > 0 && tokens[tokens.length - 1].type !== TokenType.NEWLINE) {
        push(TokenType.NEWLINE, '\n', startLine, startCol);
      }
      continue;
    }

    // Comments
    if (ch === '/' && peek(1) === '/') {
      while (i < source.length && peek() !== '\n') advance();
      continue;
    }
    if (ch === '/' && peek(1) === '*') {
      advance(); advance();
      while (i < source.length && !(peek() === '*' && peek(1) === '/')) advance();
      if (i >= source.length) throw new LexerError('Unterminated block comment', startLine, startCol);
      advance(); advance();
      continue;
    }

    // Strings
    if (ch === '"') {
      advance();
      readStringSegment(false);
      continue;
    }

    // Numbers
    if (/[0-9]/.test(ch)) {
      let num = '';
      while (/[0-9_]/.test(peek())) {
        const c = advance();
        if (c !== '_') num += c;
      }
      if (peek() === '.' && /[0-9]/.test(peek(1))) {
        num += advance();
        while (/[0-9_]/.test(peek())) {
          const c = advance();
          if (c !== '_') num += c;
        }
      }
      push(TokenType.NUMBER, Number(num), startLine, startCol);
      continue;
    }

    // Identifiers & Keywords
    if (/[a-zA-Z_]/.test(ch)) {
      let word = '';
      while (/[a-zA-Z0-9_]/.test(peek())) word += advance();
      const kwType = KEYWORDS[word];
      if (kwType) {
        push(kwType, word, startLine, startCol);
      } else {
        push(TokenType.IDENT, word, startLine, startCol);
      }
      continue;
    }

    // Multi-char punctuation / operators
    if (ch === '-' && peek(1) === '>') { advance(); advance(); push(TokenType.ARROW, '->', startLine, startCol); continue; }
    if (ch === '-' && peek(1) === '=') { advance(); advance(); push(TokenType.MINUS_EQ, '-=', startLine, startCol); continue; }
    if (ch === '+' && peek(1) === '=') { advance(); advance(); push(TokenType.PLUS_EQ, '+=', startLine, startCol); continue; }
    if (ch === '=' && peek(1) === '=') { advance(); advance(); push(TokenType.EQEQ, '==', startLine, startCol); continue; }
    if (ch === '!' && peek(1) === '=') { advance(); advance(); push(TokenType.NEQ, '!=', startLine, startCol); continue; }
    if (ch === '<' && peek(1) === '=') { advance(); advance(); push(TokenType.LTE, '<=', startLine, startCol); continue; }
    if (ch === '>' && peek(1) === '=') { advance(); advance(); push(TokenType.GTE, '>=', startLine, startCol); continue; }
    if (ch === '?' && peek(1) === '?') { advance(); advance(); push(TokenType.DOUBLE_QUESTION, '??', startLine, startCol); continue; }
    if (ch === '.' && peek(1) === '.' && peek(2) === '.') { advance(); advance(); advance(); push(TokenType.DOTDOTDOT, '...', startLine, startCol); continue; }
    if (ch === '.' && peek(1) === '.') { advance(); advance(); push(TokenType.DOTDOT, '..', startLine, startCol); continue; }
    if (ch === '&' && peek(1) === '&') { advance(); advance(); push(TokenType.AUR, '&&', startLine, startCol); continue; }
    if (ch === '|' && peek(1) === '|') { advance(); advance(); push(TokenType.YA, '||', startLine, startCol); continue; }

    // Parentheses (track string interpolation exit)
    if (ch === '(') {
      advance();
      if (interpStack.length > 0) interpStack[interpStack.length - 1]++;
      push(TokenType.LPAREN, '(', startLine, startCol);
      continue;
    }
    if (ch === ')') {
      advance();
      if (interpStack.length > 0) {
        if (interpStack[interpStack.length - 1] === 0) {
          interpStack.pop();
          readStringSegment(true);
          continue;
        }
        interpStack[interpStack.length - 1]--;
      }
      push(TokenType.RPAREN, ')', startLine, startCol);
      continue;
    }

    // Single-char tokens
    const singles = {
      '{': TokenType.LBRACE,
      '}': TokenType.RBRACE,
      '[': TokenType.LBRACKET,
      ']': TokenType.RBRACKET,
      ',': TokenType.COMMA,
      ':': TokenType.COLON,
      ';': TokenType.SEMI,
      '.': TokenType.DOT,
      '?': TokenType.QUESTION,
      '!': TokenType.BANG,
      '+': TokenType.PLUS,
      '-': TokenType.MINUS,
      '*': TokenType.STAR,
      '/': TokenType.SLASH,
      '%': TokenType.PERCENT,
      '=': TokenType.EQ,
      '<': TokenType.LT,
      '>': TokenType.GT,
    };

    if (singles[ch]) {
      advance();
      push(singles[ch], ch, startLine, startCol);
      continue;
    }

    throw new LexerError(`Unexpected character '${ch}'`, startLine, startCol);
  }

  push(TokenType.EOF, null, line, col);
  return tokens;
}
