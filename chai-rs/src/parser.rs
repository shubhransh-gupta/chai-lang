use crate::ast::*;
use crate::tokens::{Token, TokenKind};

#[derive(Debug)]
pub struct ParseError {
    pub message: String,
    pub line: usize,
    pub col: usize,
}

impl std::fmt::Display for ParseError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "Line {}, Col {}: {}", self.line, self.col, self.message)
    }
}

pub fn parse(tokens: &[Token]) -> Result<Program, ParseError> {
    let mut p = Parser { tokens, pos: 0 };
    p.parse_program()
}

struct Parser<'a> {
    tokens: &'a [Token],
    pos: usize,
}

impl<'a> Parser<'a> {
    fn peek(&self, offset: usize) -> &'a Token {
        self.tokens
            .get(self.pos + offset)
            .unwrap_or_else(|| self.tokens.last().unwrap())
    }

    fn advance(&mut self) -> &'a Token {
        let tok = self.peek(0);
        if self.pos < self.tokens.len() - 1 {
            self.pos += 1;
        }
        tok
    }

    fn skip_newlines(&mut self) {
        while matches!(self.peek(0).kind, TokenKind::Newline | TokenKind::Semi) {
            self.advance();
        }
    }

    fn err(&self, msg: impl Into<String>) -> ParseError {
        let t = self.peek(0);
        ParseError {
            message: msg.into(),
            line: t.line,
            col: t.col,
        }
    }

    fn expect_ident(&mut self, msg: &str) -> Result<String, ParseError> {
        match &self.peek(0).kind {
            TokenKind::Ident(name) => {
                let n = name.clone();
                self.advance();
                Ok(n)
            }
            _ => Err(self.err(msg)),
        }
    }

    fn expect_kind(&mut self, expected: TokenKind, msg: &str) -> Result<(), ParseError> {
        if self.peek(0).kind == expected {
            self.advance();
            Ok(())
        } else {
            Err(self.err(msg))
        }
    }

    fn eat(&mut self, expected: &TokenKind) -> bool {
        if &self.peek(0).kind == expected {
            self.advance();
            true
        } else {
            false
        }
    }

    fn parse_type(&mut self) -> Result<String, ParseError> {
        let mut name = if self.eat(&TokenKind::LBracket) {
            let inner = self.parse_type()?;
            if self.eat(&TokenKind::Colon) {
                let val = self.parse_type()?;
                self.expect_kind(TokenKind::RBracket, "Expected ']' after map type")?;
                format!("[{inner}: {val}]")
            } else {
                self.expect_kind(TokenKind::RBracket, "Expected ']' after array type")?;
                format!("[{inner}]")
            }
        } else {
            let mut base = self.expect_ident("Expected type name")?;
            if self.eat(&TokenKind::Lt) {
                let mut args = vec![self.parse_type()?];
                while self.eat(&TokenKind::Comma) {
                    args.push(self.parse_type()?);
                }
                self.expect_kind(TokenKind::Gt, "Expected '>' after generic type")?;
                base = format!("{base}<{}>", args.join(", "));
            }
            base
        };
        if self.eat(&TokenKind::Question) {
            name.push('?');
        }
        Ok(name)
    }

    fn parse_program(&mut self) -> Result<Program, ParseError> {
        let mut body = Vec::new();
        self.skip_newlines();
        while !matches!(self.peek(0).kind, TokenKind::Eof) {
            body.push(self.parse_stmt()?);
            self.skip_newlines();
        }
        Ok(Program { body })
    }

    fn parse_block(&mut self) -> Result<Vec<Stmt>, ParseError> {
        self.expect_kind(TokenKind::LBrace, "Expected '{'")?;
        let mut stmts = Vec::new();
        self.skip_newlines();
        while !matches!(self.peek(0).kind, TokenKind::RBrace | TokenKind::Eof) {
            stmts.push(self.parse_stmt()?);
            self.skip_newlines();
        }
        self.expect_kind(TokenKind::RBrace, "Expected '}'")?;
        Ok(stmts)
    }

    fn parse_stmt(&mut self) -> Result<Stmt, ParseError> {
        self.skip_newlines();
        match self.peek(0).kind {
            TokenKind::Pakka => Ok(Stmt::Var(self.parse_var(false, None)?)),
            TokenKind::Badlo => Ok(Stmt::Var(self.parse_var(true, None)?)),
            TokenKind::Kamzor => {
                self.advance();
                let is_mut = matches!(self.peek(0).kind, TokenKind::Badlo);
                if !is_mut && !matches!(self.peek(0).kind, TokenKind::Pakka) {
                    return Err(self.err("Expected 'badlo' or 'pakka' after 'kamzor'"));
                }
                Ok(Stmt::Var(self.parse_var(is_mut, Some(Ownership::Weak))?))
            }
            TokenKind::BinaMalik => {
                self.advance();
                let is_mut = matches!(self.peek(0).kind, TokenKind::Badlo);
                if !is_mut && !matches!(self.peek(0).kind, TokenKind::Pakka) {
                    return Err(self.err("Expected 'badlo' or 'pakka' after 'binaMalik'"));
                }
                Ok(Stmt::Var(self.parse_var(is_mut, Some(Ownership::Unowned))?))
            }
            TokenKind::Saath => {
                self.advance();
                if !matches!(self.peek(0).kind, TokenKind::Kaam) {
                    return Err(self.err("Expected 'kaam' after 'saath'"));
                }
                Ok(Stmt::Func(self.parse_func(true)?))
            }
            TokenKind::Kaam => Ok(Stmt::Func(self.parse_func(false)?)),
            TokenKind::Model => self.parse_model(),
            TokenKind::Class => self.parse_class(),
            TokenKind::Chunaav => self.parse_enum(),
            TokenKind::Niyam => self.parse_protocol(),
            TokenKind::Parda => self.parse_parda(),
            TokenKind::Server => self.parse_server(),
            TokenKind::Agar => self.parse_if(),
            TokenKind::Dekh => self.parse_switch(),
            TokenKind::Har => self.parse_for_in(),
            TokenKind::Jabtak => {
                self.advance();
                let cond = self.parse_expr()?;
                let body = self.parse_block()?;
                Ok(Stmt::While { cond, body })
            }
            TokenKind::Aakhir => {
                self.advance();
                Ok(Stmt::Defer(self.parse_block()?))
            }
            TokenKind::PakkaDekh => {
                self.advance();
                let cond = self.parse_expr()?;
                self.expect_kind(TokenKind::Warna, "Expected 'warna' after 'pakkaDekh' condition")?;
                let else_block = self.parse_block()?;
                Ok(Stmt::Guard { cond, else_block })
            }
            TokenKind::Wapas => {
                self.advance();
                if matches!(
                    self.peek(0).kind,
                    TokenKind::Newline | TokenKind::RBrace | TokenKind::Eof | TokenKind::Semi
                ) {
                    Ok(Stmt::Return(None))
                } else {
                    Ok(Stmt::Return(Some(self.parse_expr()?)))
                }
            }
            TokenKind::Roko => {
                self.advance();
                Ok(Stmt::Break)
            }
            TokenKind::Aage => {
                self.advance();
                Ok(Stmt::Continue)
            }
            TokenKind::Koshish => self.parse_try_catch(),
            TokenKind::Pheko => {
                self.advance();
                Ok(Stmt::Throw(self.parse_expr()?))
            }
            _ => Ok(Stmt::Expr(self.parse_expr()?)),
        }
    }

    fn parse_var(
        &mut self,
        mutable: bool,
        ownership: Option<Ownership>,
    ) -> Result<VarDecl, ParseError> {
        self.advance(); // pakka / badlo
        let name = self.expect_ident("Expected variable name")?;
        let type_ann = if self.eat(&TokenKind::Colon) {
            Some(self.parse_type()?)
        } else {
            None
        };
        let init = if self.eat(&TokenKind::Eq) {
            self.skip_newlines();
            Some(self.parse_expr()?)
        } else {
            None
        };
        Ok(VarDecl {
            mutable,
            ownership,
            name,
            type_ann,
            init,
        })
    }

    fn parse_params(&mut self) -> Result<Vec<Param>, ParseError> {
        self.expect_kind(TokenKind::LParen, "Expected '('")?;
        let mut params = Vec::new();
        self.skip_newlines();
        while !matches!(self.peek(0).kind, TokenKind::RParen | TokenKind::Eof) {
            let name = self.expect_ident("Expected parameter name")?;
            let type_ann = if self.eat(&TokenKind::Colon) {
                Some(self.parse_type()?)
            } else {
                None
            };
            let default_val = if self.eat(&TokenKind::Eq) {
                Some(self.parse_expr()?)
            } else {
                None
            };
            params.push(Param {
                name,
                type_ann,
                default_val,
            });
            self.skip_newlines();
            if !self.eat(&TokenKind::Comma) {
                break;
            }
            self.skip_newlines();
        }
        self.expect_kind(TokenKind::RParen, "Expected ')'")?;
        Ok(params)
    }

    fn parse_func(&mut self, is_async: bool) -> Result<FuncDecl, ParseError> {
        self.advance(); // kaam
        let name = self.expect_ident("Expected function name")?;
        let params = self.parse_params()?;
        let return_type = if self.eat(&TokenKind::Arrow) {
            Some(self.parse_type()?)
        } else {
            None
        };
        let body = self.parse_block()?;
        Ok(FuncDecl {
            name,
            params,
            return_type,
            body,
            is_async,
        })
    }

    fn parse_members(&mut self) -> Result<(Vec<VarDecl>, Vec<FuncDecl>, Vec<InitDecl>), ParseError> {
        self.expect_kind(TokenKind::LBrace, "Expected '{'")?;
        let mut fields = Vec::new();
        let mut methods = Vec::new();
        let mut inits = Vec::new();
        self.skip_newlines();
        while !matches!(self.peek(0).kind, TokenKind::RBrace | TokenKind::Eof) {
            match self.peek(0).kind {
                TokenKind::Pakka => fields.push(self.parse_var(false, None)?),
                TokenKind::Badlo => fields.push(self.parse_var(true, None)?),
                TokenKind::Kamzor => {
                    self.advance();
                    let is_mut = matches!(self.peek(0).kind, TokenKind::Badlo);
                    fields.push(self.parse_var(is_mut, Some(Ownership::Weak))?);
                }
                TokenKind::BinaMalik => {
                    self.advance();
                    let is_mut = matches!(self.peek(0).kind, TokenKind::Badlo);
                    fields.push(self.parse_var(is_mut, Some(Ownership::Unowned))?);
                }
                TokenKind::Saath => {
                    self.advance();
                    methods.push(self.parse_func(true)?);
                }
                TokenKind::Kaam => methods.push(self.parse_func(false)?),
                TokenKind::Shuru => {
                    self.advance();
                    let params = self.parse_params()?;
                    let body = self.parse_block()?;
                    inits.push(InitDecl { params, body });
                }
                _ => return Err(self.err("Unexpected token in type body")),
            }
            self.skip_newlines();
        }
        self.expect_kind(TokenKind::RBrace, "Expected '}'")?;
        Ok((fields, methods, inits))
    }

    fn parse_model(&mut self) -> Result<Stmt, ParseError> {
        self.advance();
        let name = self.expect_ident("Expected model name")?;
        let mut conformances = Vec::new();
        if self.eat(&TokenKind::Colon) {
            conformances.push(self.expect_ident("Expected protocol name")?);
            while self.eat(&TokenKind::Comma) {
                conformances.push(self.expect_ident("Expected protocol name")?);
            }
        }
        let (fields, methods, inits) = self.parse_members()?;
        Ok(Stmt::Model {
            name,
            conformances,
            fields,
            methods,
            inits,
        })
    }

    fn parse_class(&mut self) -> Result<Stmt, ParseError> {
        self.advance();
        let name = self.expect_ident("Expected class name")?;
        let mut super_class = None;
        let mut conformances = Vec::new();
        if self.eat(&TokenKind::Colon) {
            super_class = Some(self.expect_ident("Expected superclass or protocol name")?);
            while self.eat(&TokenKind::Comma) {
                conformances.push(self.expect_ident("Expected protocol name")?);
            }
        }
        let (fields, methods, inits) = self.parse_members()?;
        Ok(Stmt::Class {
            name,
            super_class,
            conformances,
            fields,
            methods,
            inits,
        })
    }

    fn parse_enum(&mut self) -> Result<Stmt, ParseError> {
        self.advance();
        let name = self.expect_ident("Expected enum name")?;
        self.expect_kind(TokenKind::LBrace, "Expected '{'")?;
        let mut cases = Vec::new();
        self.skip_newlines();
        while !matches!(self.peek(0).kind, TokenKind::RBrace | TokenKind::Eof) {
            self.expect_kind(TokenKind::Jab, "Expected 'jab' in chunaav")?;
            let cname = self.expect_ident("Expected case name")?;
            let raw_value = if self.eat(&TokenKind::Eq) {
                Some(self.parse_expr()?)
            } else {
                None
            };
            cases.push(EnumCase {
                name: cname,
                raw_value,
            });
            self.skip_newlines();
        }
        self.expect_kind(TokenKind::RBrace, "Expected '}'")?;
        Ok(Stmt::Enum { name, cases })
    }

    fn parse_protocol(&mut self) -> Result<Stmt, ParseError> {
        self.advance();
        let name = self.expect_ident("Expected niyam name")?;
        self.expect_kind(TokenKind::LBrace, "Expected '{'")?;
        let mut requirements = Vec::new();
        self.skip_newlines();
        while !matches!(self.peek(0).kind, TokenKind::RBrace | TokenKind::Eof) {
            self.expect_kind(TokenKind::Kaam, "Expected 'kaam' in niyam")?;
            let rname = self.expect_ident("Expected method name")?;
            let params = self.parse_params()?;
            let return_type = if self.eat(&TokenKind::Arrow) {
                Some(self.parse_type()?)
            } else {
                None
            };
            requirements.push(ProtocolReq {
                name: rname,
                params,
                return_type,
            });
            self.skip_newlines();
        }
        self.expect_kind(TokenKind::RBrace, "Expected '}'")?;
        Ok(Stmt::Protocol { name, requirements })
    }

    fn parse_parda(&mut self) -> Result<Stmt, ParseError> {
        self.advance();
        let name = self.expect_ident("Expected screen (parda) name")?;
        self.expect_kind(TokenKind::LBrace, "Expected '{'")?;
        let mut state_fields = Vec::new();
        let mut body = Vec::new();
        self.skip_newlines();
        while !matches!(self.peek(0).kind, TokenKind::RBrace | TokenKind::Eof) {
            match self.peek(0).kind {
                TokenKind::Pakka => state_fields.push(self.parse_var(false, None)?),
                TokenKind::Badlo => state_fields.push(self.parse_var(true, None)?),
                TokenKind::Dikhao => {
                    self.advance();
                    body = self.parse_block()?;
                }
                _ => return Err(self.err("Unexpected token in parda")),
            }
            self.skip_newlines();
        }
        self.expect_kind(TokenKind::RBrace, "Expected '}'")?;
        Ok(Stmt::Parda {
            name,
            state_fields,
            body,
        })
    }

    fn parse_server(&mut self) -> Result<Stmt, ParseError> {
        self.advance();
        let port = if self.eat(&TokenKind::LParen) {
            let p = self.parse_expr()?;
            self.expect_kind(TokenKind::RParen, "Expected ')'")?;
            p
        } else {
            Expr::Number("3000".into())
        };
        self.expect_kind(TokenKind::LBrace, "Expected '{'")?;
        let mut routes = Vec::new();
        self.skip_newlines();
        while !matches!(self.peek(0).kind, TokenKind::RBrace | TokenKind::Eof) {
            self.expect_kind(TokenKind::Rasta, "Expected 'rasta' inside server")?;
            let method = self.expect_ident("Expected HTTP method")?.to_uppercase();
            let path = match self.peek(0).kind.clone() {
                TokenKind::Str(s) => {
                    self.advance();
                    s
                }
                _ => return Err(self.err("Expected route path string")),
            };
            let param = if self.eat(&TokenKind::LParen) {
                let p = self.expect_ident("Expected request param name")?;
                self.expect_kind(TokenKind::RParen, "Expected ')'")?;
                p
            } else {
                "req".into()
            };
            let body = self.parse_block()?;
            routes.push(RouteDecl {
                method,
                path,
                param,
                body,
            });
            self.skip_newlines();
        }
        self.expect_kind(TokenKind::RBrace, "Expected '}'")?;
        Ok(Stmt::Server { port, routes })
    }

    fn parse_if(&mut self) -> Result<Stmt, ParseError> {
        self.advance();
        let cond = self.parse_expr()?;
        let consequent = self.parse_block()?;
        self.skip_newlines();
        let alternate = if self.eat(&TokenKind::Warna) {
            self.skip_newlines();
            if matches!(self.peek(0).kind, TokenKind::Agar) {
                Some(vec![self.parse_if()?])
            } else {
                Some(self.parse_block()?)
            }
        } else {
            None
        };
        Ok(Stmt::If {
            cond,
            consequent,
            alternate,
        })
    }

    fn parse_switch(&mut self) -> Result<Stmt, ParseError> {
        self.advance();
        let discriminant = self.parse_expr()?;
        self.expect_kind(TokenKind::LBrace, "Expected '{'")?;
        let mut cases = Vec::new();
        let mut default_case = None;
        self.skip_newlines();
        while !matches!(self.peek(0).kind, TokenKind::RBrace | TokenKind::Eof) {
            if self.eat(&TokenKind::Jab) {
                let pattern = self.parse_expr()?;
                let body = self.parse_block()?;
                cases.push(SwitchCase { pattern, body });
            } else if self.eat(&TokenKind::Baaki) {
                default_case = Some(self.parse_block()?);
            } else {
                return Err(self.err("Expected 'jab' or 'baaki' in dekh block"));
            }
            self.skip_newlines();
        }
        self.expect_kind(TokenKind::RBrace, "Expected '}'")?;
        Ok(Stmt::Switch {
            discriminant,
            cases,
            default_case,
        })
    }

    fn parse_for_in(&mut self) -> Result<Stmt, ParseError> {
        self.advance();
        let item = self.expect_ident("Expected loop variable")?;
        self.expect_kind(TokenKind::Mein, "Expected 'mein' in har loop")?;
        let iterable = self.parse_expr()?;
        let body = self.parse_block()?;
        Ok(Stmt::ForIn {
            item,
            iterable,
            body,
        })
    }

    fn parse_try_catch(&mut self) -> Result<Stmt, ParseError> {
        self.advance();
        let try_block = self.parse_block()?;
        self.skip_newlines();
        self.expect_kind(TokenKind::Pakdo, "Expected 'pakdo' after 'koshish'")?;
        let catch_param = if self.eat(&TokenKind::LParen) {
            let p = self.expect_ident("Expected catch param")?;
            self.expect_kind(TokenKind::RParen, "Expected ')'")?;
            p
        } else if matches!(self.peek(0).kind, TokenKind::Ident(_)) {
            self.expect_ident("Expected catch param")?
        } else {
            "error".into()
        };
        let catch_block = self.parse_block()?;
        Ok(Stmt::TryCatch {
            try_block,
            catch_param,
            catch_block,
        })
    }

    fn parse_expr(&mut self) -> Result<Expr, ParseError> {
        self.parse_assign()
    }

    fn parse_assign(&mut self) -> Result<Expr, ParseError> {
        let left = self.parse_nil_coalesce()?;
        let op = match self.peek(0).kind {
            TokenKind::Eq => Some("="),
            TokenKind::PlusEq => Some("+="),
            TokenKind::MinusEq => Some("-="),
            _ => None,
        };
        if let Some(op) = op {
            self.advance();
            self.skip_newlines();
            let value = self.parse_assign()?;
            return Ok(Expr::Assign {
                target: Box::new(left),
                op: op.into(),
                value: Box::new(value),
            });
        }
        Ok(left)
    }

    fn parse_nil_coalesce(&mut self) -> Result<Expr, ParseError> {
        let mut left = self.parse_or()?;
        while self.eat(&TokenKind::DoubleQuestion) {
            let right = self.parse_or()?;
            left = Expr::Binary {
                op: "??".into(),
                left: Box::new(left),
                right: Box::new(right),
            };
        }
        Ok(left)
    }

    fn parse_or(&mut self) -> Result<Expr, ParseError> {
        let mut left = self.parse_and()?;
        while self.eat(&TokenKind::Ya) {
            let right = self.parse_and()?;
            left = Expr::Binary {
                op: "||".into(),
                left: Box::new(left),
                right: Box::new(right),
            };
        }
        Ok(left)
    }

    fn parse_and(&mut self) -> Result<Expr, ParseError> {
        let mut left = self.parse_equality()?;
        while self.eat(&TokenKind::Aur) {
            let right = self.parse_equality()?;
            left = Expr::Binary {
                op: "&&".into(),
                left: Box::new(left),
                right: Box::new(right),
            };
        }
        Ok(left)
    }

    fn parse_equality(&mut self) -> Result<Expr, ParseError> {
        let mut left = self.parse_comparison()?;
        loop {
            let op = match self.peek(0).kind {
                TokenKind::EqEq => "==",
                TokenKind::Neq => "!=",
                _ => break,
            };
            self.advance();
            let right = self.parse_comparison()?;
            left = Expr::Binary {
                op: op.into(),
                left: Box::new(left),
                right: Box::new(right),
            };
        }
        Ok(left)
    }

    fn parse_comparison(&mut self) -> Result<Expr, ParseError> {
        let mut left = self.parse_range()?;
        loop {
            let op = match self.peek(0).kind {
                TokenKind::Lt => "<",
                TokenKind::Lte => "<=",
                TokenKind::Gt => ">",
                TokenKind::Gte => ">=",
                _ => break,
            };
            self.advance();
            let right = self.parse_range()?;
            left = Expr::Binary {
                op: op.into(),
                left: Box::new(left),
                right: Box::new(right),
            };
        }
        Ok(left)
    }

    fn parse_range(&mut self) -> Result<Expr, ParseError> {
        let left = self.parse_term()?;
        if matches!(self.peek(0).kind, TokenKind::DotDot | TokenKind::DotDotDot) {
            let inclusive = matches!(self.advance().kind, TokenKind::DotDotDot);
            let right = self.parse_term()?;
            return Ok(Expr::Range {
                start: Box::new(left),
                end: Box::new(right),
                inclusive,
            });
        }
        Ok(left)
    }

    fn parse_term(&mut self) -> Result<Expr, ParseError> {
        let mut left = self.parse_factor()?;
        loop {
            let op = match self.peek(0).kind {
                TokenKind::Plus => "+",
                TokenKind::Minus => "-",
                _ => break,
            };
            self.advance();
            let right = self.parse_factor()?;
            left = Expr::Binary {
                op: op.into(),
                left: Box::new(left),
                right: Box::new(right),
            };
        }
        Ok(left)
    }

    fn parse_factor(&mut self) -> Result<Expr, ParseError> {
        let mut left = self.parse_unary()?;
        loop {
            let op = match self.peek(0).kind {
                TokenKind::Star => "*",
                TokenKind::Slash => "/",
                TokenKind::Percent => "%",
                _ => break,
            };
            self.advance();
            let right = self.parse_unary()?;
            left = Expr::Binary {
                op: op.into(),
                left: Box::new(left),
                right: Box::new(right),
            };
        }
        Ok(left)
    }

    fn parse_unary(&mut self) -> Result<Expr, ParseError> {
        if matches!(self.peek(0).kind, TokenKind::Nahi | TokenKind::Bang) {
            self.advance();
            return Ok(Expr::Unary {
                op: "!".into(),
                operand: Box::new(self.parse_unary()?),
            });
        }
        if matches!(self.peek(0).kind, TokenKind::Minus) {
            self.advance();
            return Ok(Expr::Unary {
                op: "-".into(),
                operand: Box::new(self.parse_unary()?),
            });
        }
        if matches!(self.peek(0).kind, TokenKind::Intezar) {
            self.advance();
            return Ok(Expr::Await(Box::new(self.parse_unary()?)));
        }
        self.parse_postfix()
    }

    fn parse_call_args(&mut self) -> Result<Vec<CallArg>, ParseError> {
        let mut args = Vec::new();
        self.skip_newlines();
        while !matches!(self.peek(0).kind, TokenKind::RParen | TokenKind::Eof) {
            if matches!(self.peek(0).kind, TokenKind::Ident(_))
                && matches!(self.peek(1).kind, TokenKind::Colon)
            {
                let label = self.expect_ident("Expected arg label")?;
                self.advance();
                let value = self.parse_expr()?;
                args.push(CallArg {
                    label: Some(label),
                    value,
                });
            } else {
                let value = self.parse_expr()?;
                args.push(CallArg { label: None, value });
            }
            self.skip_newlines();
            if !self.eat(&TokenKind::Comma) {
                break;
            }
            self.skip_newlines();
        }
        self.expect_kind(TokenKind::RParen, "Expected ')'")?;
        Ok(args)
    }

    fn parse_postfix(&mut self) -> Result<Expr, ParseError> {
        let mut expr = self.parse_primary()?;
        loop {
            if self.eat(&TokenKind::LParen) {
                let args = self.parse_call_args()?;
                let trailing = if matches!(self.peek(0).kind, TokenKind::LBrace) {
                    Some(Box::new(self.parse_closure()?))
                } else {
                    None
                };
                expr = Expr::Call {
                    callee: Box::new(expr),
                    args,
                    trailing,
                };
            } else if matches!(self.peek(0).kind, TokenKind::Question)
                && matches!(self.peek(1).kind, TokenKind::Dot)
            {
                self.advance();
                self.advance();
                let prop = self.expect_ident("Expected property after '?.'")?;
                expr = Expr::Member {
                    object: Box::new(expr),
                    property: prop,
                    optional: true,
                };
            } else if self.eat(&TokenKind::Dot) {
                let prop = self.expect_ident("Expected property after '.'")?;
                expr = Expr::Member {
                    object: Box::new(expr),
                    property: prop,
                    optional: false,
                };
            } else if self.eat(&TokenKind::LBracket) {
                let idx = self.parse_expr()?;
                self.expect_kind(TokenKind::RBracket, "Expected ']'")?;
                expr = Expr::Index {
                    object: Box::new(expr),
                    index: Box::new(idx),
                };
            } else if matches!(self.peek(0).kind, TokenKind::LBrace) {
                let is_ui = matches!(
                    &expr,
                    Expr::Ident(n) if ["uparNeeche", "aajuBaju", "dabba", "button", "scroll"].contains(&n.as_str())
                );
                if is_ui {
                    let trailing = Some(Box::new(self.parse_closure()?));
                    expr = Expr::Call {
                        callee: Box::new(expr),
                        args: Vec::new(),
                        trailing,
                    };
                } else {
                    break;
                }
            } else {
                break;
            }
        }
        Ok(expr)
    }

    fn parse_closure(&mut self) -> Result<Expr, ParseError> {
        self.expect_kind(TokenKind::LBrace, "Expected '{'")?;
        self.skip_newlines();
        let params = Vec::new();
        let mut body = Vec::new();
        while !matches!(self.peek(0).kind, TokenKind::RBrace | TokenKind::Eof) {
            body.push(self.parse_stmt()?);
            self.skip_newlines();
        }
        self.expect_kind(TokenKind::RBrace, "Expected '}'")?;
        Ok(Expr::Closure { params, body })
    }

    fn parse_primary(&mut self) -> Result<Expr, ParseError> {
        match self.peek(0).kind.clone() {
            TokenKind::Number(n) => {
                self.advance();
                Ok(Expr::Number(n))
            }
            TokenKind::Str(s) => {
                self.advance();
                Ok(Expr::Str(s))
            }
            TokenKind::InterpStart(prefix) => {
                self.advance();
                let mut parts = Vec::new();
                if !prefix.is_empty() {
                    parts.push(InterpPart::Text(prefix));
                }
                loop {
                    parts.push(InterpPart::Expr(self.parse_expr()?));
                    match self.peek(0).kind.clone() {
                        TokenKind::InterpMid(mid) => {
                            self.advance();
                            if !mid.is_empty() {
                                parts.push(InterpPart::Text(mid));
                            }
                        }
                        TokenKind::InterpEnd(end) => {
                            self.advance();
                            if !end.is_empty() {
                                parts.push(InterpPart::Text(end));
                            }
                            break;
                        }
                        _ => return Err(self.err("Unterminated string interpolation")),
                    }
                }
                Ok(Expr::Interp(parts))
            }
            TokenKind::Sahi => {
                self.advance();
                Ok(Expr::Bool(true))
            }
            TokenKind::Galat => {
                self.advance();
                Ok(Expr::Bool(false))
            }
            TokenKind::Khali => {
                self.advance();
                Ok(Expr::Null)
            }
            TokenKind::Khud => {
                self.advance();
                Ok(Expr::SelfRef)
            }
            TokenKind::Ident(name) => {
                self.advance();
                Ok(Expr::Ident(name))
            }
            TokenKind::LParen => {
                self.advance();
                let e = self.parse_expr()?;
                self.expect_kind(TokenKind::RParen, "Expected ')'")?;
                Ok(e)
            }
            TokenKind::LBracket => self.parse_array_or_map(),
            TokenKind::LBrace => self.parse_closure(),
            _ => Err(self.err(format!("Unexpected token {:?}", self.peek(0).kind))),
        }
    }

    fn parse_array_or_map(&mut self) -> Result<Expr, ParseError> {
        self.expect_kind(TokenKind::LBracket, "Expected '['")?;
        self.skip_newlines();
        if self.eat(&TokenKind::RBracket) {
            return Ok(Expr::Array(Vec::new()));
        }
        if self.eat(&TokenKind::Colon) {
            self.expect_kind(TokenKind::RBracket, "Expected ']'")?;
            return Ok(Expr::Map(Vec::new()));
        }
        let first = self.parse_expr()?;
        if self.eat(&TokenKind::Colon) {
            let first_val = self.parse_expr()?;
            let mut entries = vec![(first, first_val)];
            self.skip_newlines();
            while self.eat(&TokenKind::Comma) {
                self.skip_newlines();
                if matches!(self.peek(0).kind, TokenKind::RBracket) {
                    break;
                }
                let k = self.parse_expr()?;
                self.expect_kind(TokenKind::Colon, "Expected ':' in map literal")?;
                let v = self.parse_expr()?;
                entries.push((k, v));
                self.skip_newlines();
            }
            self.expect_kind(TokenKind::RBracket, "Expected ']'")?;
            return Ok(Expr::Map(entries));
        }
        let mut elems = vec![first];
        self.skip_newlines();
        while self.eat(&TokenKind::Comma) {
            self.skip_newlines();
            if matches!(self.peek(0).kind, TokenKind::RBracket) {
                break;
            }
            elems.push(self.parse_expr()?);
            self.skip_newlines();
        }
        self.expect_kind(TokenKind::RBracket, "Expected ']'")?;
        Ok(Expr::Array(elems))
    }
}
