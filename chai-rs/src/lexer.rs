use crate::tokens::{lookup_keyword, Token, TokenKind};

#[derive(Debug)]
pub struct LexError {
    pub message: String,
    pub line: usize,
    pub col: usize,
}

impl std::fmt::Display for LexError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "Line {}, Col {}: {}", self.line, self.col, self.message)
    }
}

pub fn tokenize(source: &str) -> Result<Vec<Token>, LexError> {
    let chars: Vec<char> = source.chars().collect();
    let mut tokens: Vec<Token> = Vec::new();
    let mut i = 0;
    let mut line = 1usize;
    let mut col = 1usize;
    let mut interp_stack: Vec<usize> = Vec::new();

    let peek = |chars: &[char], idx: usize, offset: usize| -> Option<char> {
        chars.get(idx + offset).copied()
    };

    let advance = |i: &mut usize, line: &mut usize, col: &mut usize| -> char {
        let ch = chars[*i];
        *i += 1;
        if ch == '\n' {
            *line += 1;
            *col = 1;
        } else {
            *col += 1;
        }
        ch
    };

    let read_string = |is_cont: bool,
                       i: &mut usize,
                       line: &mut usize,
                       col: &mut usize,
                       tokens: &mut Vec<Token>,
                       interp_stack: &mut Vec<usize>|
     -> Result<(), LexError> {
        let start_line = *line;
        let start_col = *col;
        let mut s = String::new();
        while *i < chars.len() {
            let ch = chars[*i];
            if ch == '"' {
                advance(i, line, col);
                let kind = if is_cont {
                    TokenKind::InterpEnd(s)
                } else {
                    TokenKind::Str(s)
                };
                tokens.push(Token {
                    kind,
                    line: start_line,
                    col: start_col,
                });
                return Ok(());
            }
            if ch == '\\' {
                advance(i, line, col);
                if *i >= chars.len() {
                    return Err(LexError {
                        message: "Unterminated escape sequence".into(),
                        line: *line,
                        col: *col,
                    });
                }
                let next = chars[*i];
                if next == '(' {
                    advance(i, line, col);
                    let kind = if is_cont {
                        TokenKind::InterpMid(s)
                    } else {
                        TokenKind::InterpStart(s)
                    };
                    tokens.push(Token {
                        kind,
                        line: start_line,
                        col: start_col,
                    });
                    interp_stack.push(0);
                    return Ok(());
                }
                let esc = advance(i, line, col);
                match esc {
                    'n' => s.push('\n'),
                    't' => s.push('\t'),
                    'r' => s.push('\r'),
                    '"' => s.push('"'),
                    '\\' => s.push('\\'),
                    '$' => s.push('$'),
                    other => s.push(other),
                }
                continue;
            }
            if ch == '\n' {
                return Err(LexError {
                    message: "Unterminated string literal".into(),
                    line: *line,
                    col: *col,
                });
            }
            s.push(advance(i, line, col));
        }
        Err(LexError {
            message: "Unterminated string literal".into(),
            line: start_line,
            col: start_col,
        })
    };

    while i < chars.len() {
        let ch = chars[i];
        let sl = line;
        let sc = col;

        if ch == ' ' || ch == '\t' || ch == '\r' {
            advance(&mut i, &mut line, &mut col);
            continue;
        }
        if ch == '\n' {
            advance(&mut i, &mut line, &mut col);
            if tokens
                .last()
                .map(|t| !matches!(t.kind, TokenKind::Newline))
                .unwrap_or(false)
            {
                tokens.push(Token {
                    kind: TokenKind::Newline,
                    line: sl,
                    col: sc,
                });
            }
            continue;
        }
        if ch == '/' && peek(&chars, i, 1) == Some('/') {
            while i < chars.len() && chars[i] != '\n' {
                advance(&mut i, &mut line, &mut col);
            }
            continue;
        }
        if ch == '/' && peek(&chars, i, 1) == Some('*') {
            advance(&mut i, &mut line, &mut col);
            advance(&mut i, &mut line, &mut col);
            while i < chars.len() && !(chars[i] == '*' && peek(&chars, i, 1) == Some('/')) {
                advance(&mut i, &mut line, &mut col);
            }
            if i >= chars.len() {
                return Err(LexError {
                    message: "Unterminated block comment".into(),
                    line: sl,
                    col: sc,
                });
            }
            advance(&mut i, &mut line, &mut col);
            advance(&mut i, &mut line, &mut col);
            continue;
        }
        if ch == '"' {
            advance(&mut i, &mut line, &mut col);
            read_string(false, &mut i, &mut line, &mut col, &mut tokens, &mut interp_stack)?;
            continue;
        }
        if ch.is_ascii_digit() {
            let mut num = String::new();
            while i < chars.len() && (chars[i].is_ascii_digit() || chars[i] == '_') {
                let c = advance(&mut i, &mut line, &mut col);
                if c != '_' {
                    num.push(c);
                }
            }
            if i < chars.len()
                && chars[i] == '.'
                && peek(&chars, i, 1).map(|c| c.is_ascii_digit()).unwrap_or(false)
            {
                num.push(advance(&mut i, &mut line, &mut col));
                while i < chars.len() && (chars[i].is_ascii_digit() || chars[i] == '_') {
                    let c = advance(&mut i, &mut line, &mut col);
                    if c != '_' {
                        num.push(c);
                    }
                }
            }
            tokens.push(Token {
                kind: TokenKind::Number(num),
                line: sl,
                col: sc,
            });
            continue;
        }
        if ch.is_ascii_alphabetic() || ch == '_' {
            let mut word = String::new();
            while i < chars.len() && (chars[i].is_ascii_alphanumeric() || chars[i] == '_') {
                word.push(advance(&mut i, &mut line, &mut col));
            }
            let kind = lookup_keyword(&word).unwrap_or(TokenKind::Ident(word));
            tokens.push(Token {
                kind,
                line: sl,
                col: sc,
            });
            continue;
        }

        let n1 = peek(&chars, i, 1);
        let n2 = peek(&chars, i, 2);
        let two = match (ch, n1) {
            ('-', Some('>')) => Some(TokenKind::Arrow),
            ('-', Some('=')) => Some(TokenKind::MinusEq),
            ('+', Some('=')) => Some(TokenKind::PlusEq),
            ('=', Some('=')) => Some(TokenKind::EqEq),
            ('!', Some('=')) => Some(TokenKind::Neq),
            ('<', Some('=')) => Some(TokenKind::Lte),
            ('>', Some('=')) => Some(TokenKind::Gte),
            ('?', Some('?')) => Some(TokenKind::DoubleQuestion),
            ('&', Some('&')) => Some(TokenKind::Aur),
            ('|', Some('|')) => Some(TokenKind::Ya),
            _ => None,
        };
        if ch == '.' && n1 == Some('.') && n2 == Some('.') {
            advance(&mut i, &mut line, &mut col);
            advance(&mut i, &mut line, &mut col);
            advance(&mut i, &mut line, &mut col);
            tokens.push(Token {
                kind: TokenKind::DotDotDot,
                line: sl,
                col: sc,
            });
            continue;
        }
        if ch == '.' && n1 == Some('.') {
            advance(&mut i, &mut line, &mut col);
            advance(&mut i, &mut line, &mut col);
            tokens.push(Token {
                kind: TokenKind::DotDot,
                line: sl,
                col: sc,
            });
            continue;
        }
        if let Some(kind) = two {
            advance(&mut i, &mut line, &mut col);
            advance(&mut i, &mut line, &mut col);
            tokens.push(Token {
                kind,
                line: sl,
                col: sc,
            });
            continue;
        }

        if ch == '(' {
            advance(&mut i, &mut line, &mut col);
            if let Some(top) = interp_stack.last_mut() {
                *top += 1;
            }
            tokens.push(Token {
                kind: TokenKind::LParen,
                line: sl,
                col: sc,
            });
            continue;
        }
        if ch == ')' {
            advance(&mut i, &mut line, &mut col);
            if let Some(top) = interp_stack.last_mut() {
                if *top == 0 {
                    interp_stack.pop();
                    read_string(true, &mut i, &mut line, &mut col, &mut tokens, &mut interp_stack)?;
                    continue;
                }
                *top -= 1;
            }
            tokens.push(Token {
                kind: TokenKind::RParen,
                line: sl,
                col: sc,
            });
            continue;
        }

        let single = match ch {
            '{' => TokenKind::LBrace,
            '}' => TokenKind::RBrace,
            '[' => TokenKind::LBracket,
            ']' => TokenKind::RBracket,
            ',' => TokenKind::Comma,
            ':' => TokenKind::Colon,
            ';' => TokenKind::Semi,
            '.' => TokenKind::Dot,
            '?' => TokenKind::Question,
            '!' => TokenKind::Bang,
            '+' => TokenKind::Plus,
            '-' => TokenKind::Minus,
            '*' => TokenKind::Star,
            '/' => TokenKind::Slash,
            '%' => TokenKind::Percent,
            '=' => TokenKind::Eq,
            '<' => TokenKind::Lt,
            '>' => TokenKind::Gt,
            other => {
                return Err(LexError {
                    message: format!("Unexpected character '{other}'"),
                    line: sl,
                    col: sc,
                });
            }
        };
        advance(&mut i, &mut line, &mut col);
        tokens.push(Token {
            kind: single,
            line: sl,
            col: sc,
        });
    }

    tokens.push(Token {
        kind: TokenKind::Eof,
        line,
        col,
    });
    Ok(tokens)
}
