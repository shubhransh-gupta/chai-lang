use std::collections::HashMap;
use crate::ast::*;

#[derive(Debug, Clone, PartialEq)]
pub enum Ty {
    Int,
    Double,
    Text,
    Bool,
    Null,
    Optional(Box<Ty>),
    Named(String),
    Unknown,
}

impl Ty {
    pub fn from_ann(ann: &str) -> Self {
        if let Some(inner) = ann.strip_suffix('?') {
            return Ty::Optional(Box::new(Ty::from_ann(inner)));
        }
        match ann {
            "Int" | "Ginti" => Ty::Int,
            "Double" | "Float" => Ty::Double,
            "Text" | "Shabd" => Ty::Text,
            "Bool" | "HaNa" => Ty::Bool,
            "Void" => Ty::Null,
            other => Ty::Named(other.to_string()),
        }
    }

    pub fn is_compatible(&self, expected: &Ty) -> bool {
        if *self == Ty::Unknown || *expected == Ty::Unknown {
            return true;
        }
        if self == expected {
            return true;
        }
        if matches!(expected, Ty::Optional(_)) && *self == Ty::Null {
            return true;
        }
        if let Ty::Optional(inner) = expected {
            return self.is_compatible(inner);
        }
        if *expected == Ty::Double && *self == Ty::Int {
            return true;
        }
        false
    }
}

#[derive(Debug, Clone)]
pub struct TypeError {
    pub message: String,
}

impl std::fmt::Display for TypeError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "{}", self.message)
    }
}

#[derive(Debug, Clone)]
struct Symbol {
    ty: Ty,
    mutable: bool,
}

pub struct TypeChecker {
    scopes: Vec<HashMap<String, Symbol>>,
    pub errors: Vec<TypeError>,
}

impl TypeChecker {
    pub fn new() -> Self {
        let mut globals = HashMap::new();
        for builtin in [
            "likho",
            "uparNeeche",
            "aajuBaju",
            "dabba",
            "text",
            "button",
            "peecheChalaao",
            "mukhyaMeinChalaao",
            "rakhoData",
            "laoData",
            "puchho",
            "ChaiPrasar",
            "AppJeevanNiyam",
        ] {
            globals.insert(
                builtin.to_string(),
                Symbol {
                    ty: Ty::Unknown,
                    mutable: false,
                },
            );
        }
        Self {
            scopes: vec![globals],
            errors: Vec::new(),
        }
    }

    pub fn check_program(&mut self, program: &Program) -> Result<(), Vec<TypeError>> {
        // First pass: hoist top-level declarations (functions, models, classes, enums, protocols, screens)
        for stmt in &program.body {
            match stmt {
                Stmt::Func(f) => self.define(&f.name, Ty::Unknown, false),
                Stmt::Model { name, .. }
                | Stmt::Class { name, .. }
                | Stmt::Enum { name, .. }
                | Stmt::Protocol { name, .. }
                | Stmt::Parda { name, .. } => self.define(name, Ty::Named(name.clone()), false),
                _ => {}
            }
        }
        for stmt in &program.body {
            self.check_stmt(stmt);
        }
        if self.errors.is_empty() {
            Ok(())
        } else {
            Err(self.errors.clone())
        }
    }

    fn push_scope(&mut self) {
        self.scopes.push(HashMap::new());
    }

    fn pop_scope(&mut self) {
        self.scopes.pop();
    }

    fn define(&mut self, name: &str, ty: Ty, mutable: bool) {
        if let Some(scope) = self.scopes.last_mut() {
            scope.insert(name.to_string(), Symbol { ty, mutable });
        }
    }

    fn lookup(&self, name: &str) -> Option<&Symbol> {
        for scope in self.scopes.iter().rev() {
            if let Some(sym) = scope.get(name) {
                return Some(sym);
            }
        }
        None
    }

    fn error(&mut self, msg: impl Into<String>) {
        self.errors.push(TypeError {
            message: msg.into(),
        });
    }

    fn check_block(&mut self, stmts: &[Stmt]) {
        self.push_scope();
        for s in stmts {
            self.check_stmt(s);
        }
        self.pop_scope();
    }

    fn check_stmt(&mut self, stmt: &Stmt) {
        match stmt {
            Stmt::Var(v) => {
                let inferred = v
                    .init
                    .as_ref()
                    .map(|e| self.infer_expr(e))
                    .unwrap_or(Ty::Unknown);
                let final_ty = if let Some(ann) = &v.type_ann {
                    let expected = Ty::from_ann(ann);
                    if v.init.is_some() && !inferred.is_compatible(&expected) {
                        self.error(format!(
                            "Type mail nahi khata '{}' ke liye: '{:?}' chahiye tha, par '{:?}' mila. Kya aap value ya type badalna chahte hain?",
                            v.name, expected, inferred
                        ));
                    }
                    expected
                } else {
                    inferred
                };
                self.define(&v.name, final_ty, v.mutable);
            }
            Stmt::Func(f) => {
                self.push_scope();
                for p in &f.params {
                    let ty = p
                        .type_ann
                        .as_ref()
                        .map(|t| Ty::from_ann(t))
                        .unwrap_or(Ty::Unknown);
                    self.define(&p.name, ty, false);
                }
                for s in &f.body {
                    self.check_stmt(s);
                }
                self.pop_scope();
            }
            Stmt::Model {
                fields,
                methods,
                inits,
                ..
            }
            | Stmt::Class {
                fields,
                methods,
                inits,
                ..
            } => {
                self.push_scope();
                self.define("khud", Ty::Unknown, false);
                for f in fields {
                    self.check_stmt(&Stmt::Var(f.clone()));
                }
                for init in inits {
                    self.push_scope();
                    for p in &init.params {
                        self.define(
                            &p.name,
                            p.type_ann
                                .as_ref()
                                .map(|t| Ty::from_ann(t))
                                .unwrap_or(Ty::Unknown),
                            false,
                        );
                    }
                    for s in &init.body {
                        self.check_stmt(s);
                    }
                    self.pop_scope();
                }
                for m in methods {
                    self.check_stmt(&Stmt::Func(m.clone()));
                }
                self.pop_scope();
            }
            Stmt::Parda {
                state_fields, body, ..
            } => {
                self.push_scope();
                for f in state_fields {
                    self.check_stmt(&Stmt::Var(f.clone()));
                }
                for s in body {
                    self.check_stmt(s);
                }
                self.pop_scope();
            }
            Stmt::If {
                cond,
                consequent,
                alternate,
            } => {
                self.infer_expr(cond);
                self.check_block(consequent);
                if let Some(alt) = alternate {
                    self.check_block(alt);
                }
            }
            Stmt::Switch {
                discriminant,
                cases,
                default_case,
            } => {
                self.infer_expr(discriminant);
                for c in cases {
                    self.infer_expr(&c.pattern);
                    self.check_block(&c.body);
                }
                if let Some(def) = default_case {
                    self.check_block(def);
                }
            }
            Stmt::ForIn {
                item,
                iterable,
                body,
            } => {
                self.infer_expr(iterable);
                self.push_scope();
                self.define(item, Ty::Unknown, false);
                for s in body {
                    self.check_stmt(s);
                }
                self.pop_scope();
            }
            Stmt::While { cond, body } => {
                self.infer_expr(cond);
                self.check_block(body);
            }
            Stmt::Defer(body) => self.check_block(body),
            Stmt::Guard { cond, else_block } => {
                self.infer_expr(cond);
                self.check_block(else_block);
            }
            Stmt::Return(Some(e)) => {
                self.infer_expr(e);
            }
            Stmt::TryCatch {
                try_block,
                catch_param,
                catch_block,
            } => {
                self.check_block(try_block);
                self.push_scope();
                self.define(catch_param, Ty::Unknown, false);
                for s in catch_block {
                    self.check_stmt(s);
                }
                self.pop_scope();
            }
            Stmt::Throw(e) => {
                self.infer_expr(e);
            }
            Stmt::Expr(e) => {
                self.infer_expr(e);
            }
            _ => {}
        }
    }

    fn infer_expr(&mut self, expr: &Expr) -> Ty {
        match expr {
            Expr::Number(n) => {
                if n.contains('.') {
                    Ty::Double
                } else {
                    Ty::Int
                }
            }
            Expr::Str(_) | Expr::Interp(_) => Ty::Text,
            Expr::Bool(_) => Ty::Bool,
            Expr::Null => Ty::Null,
            Expr::SelfRef => Ty::Unknown,
            Expr::Ident(name) => {
                if let Some(sym) = self.lookup(name) {
                    sym.ty.clone()
                } else {
                    self.error(format!(
                        "Arre! '{}' pehle se define nahi hai — isse 'pakka {name} = ...' ya 'badlo {name} = ...' se declare karein.",
                        name
                    ));
                    Ty::Unknown
                }
            }
            Expr::Assign { target, value, .. } => {
                if let Expr::Ident(name) = target.as_ref() {
                    if let Some(sym) = self.lookup(name) {
                        if !sym.mutable {
                            self.error(format!(
                                "Arre! immutable 'pakka' constant '{name}' ko dobara assign nahi kar sakte — Kya aap 'badlo {name}' likhna chahte the?"
                            ));
                        }
                    } else {
                        self.error(format!(
                            "Arre! '{name}' variable abhi tak declare nahi hua hai — pehle 'badlo {name} = ...' likhein."
                        ));
                    }
                }
                self.infer_expr(value)
            }
            Expr::Binary { op, left, right } => {
                let lt = self.infer_expr(left);
                let rt = self.infer_expr(right);
                match op.as_str() {
                    "==" | "!=" | "<" | "<=" | ">" | ">=" | "&&" | "||" => Ty::Bool,
                    "??" => {
                        if let Ty::Optional(inner) = lt {
                            *inner
                        } else if lt == Ty::Null {
                            rt
                        } else {
                            lt
                        }
                    }
                    "+" if lt == Ty::Text || rt == Ty::Text => Ty::Text,
                    _ if lt == Ty::Double || rt == Ty::Double => Ty::Double,
                    _ if lt == Ty::Int && rt == Ty::Int => Ty::Int,
                    _ => Ty::Unknown,
                }
            }
            Expr::Unary { op, operand } => {
                let t = self.infer_expr(operand);
                if op == "!" {
                    Ty::Bool
                } else {
                    t
                }
            }
            Expr::Await(e) => self.infer_expr(e),
            Expr::Member { object, .. } => {
                self.infer_expr(object);
                Ty::Unknown
            }
            Expr::Index { object, index } => {
                self.infer_expr(object);
                self.infer_expr(index);
                Ty::Unknown
            }
            Expr::Range { start, end, .. } => {
                self.infer_expr(start);
                self.infer_expr(end);
                Ty::Unknown
            }
            Expr::Array(elems) => {
                for e in elems {
                    self.infer_expr(e);
                }
                Ty::Unknown
            }
            Expr::Map(entries) => {
                for (k, v) in entries {
                    self.infer_expr(k);
                    self.infer_expr(v);
                }
                Ty::Unknown
            }
            Expr::Closure { body, .. } => {
                self.check_block(body);
                Ty::Unknown
            }
            Expr::Call {
                callee,
                args,
                trailing,
            } => {
                self.infer_expr(callee);
                for a in args {
                    self.infer_expr(&a.value);
                }
                if let Some(tr) = trailing {
                    self.infer_expr(tr);
                }
                Ty::Unknown
            }
        }
    }
}
