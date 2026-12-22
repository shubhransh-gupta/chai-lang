// Chai IR — Typed Intermediate Representation with Optimizer Passes
// Passes: Constant Folding, Dead-Code Elimination (DCE), and Escape Analysis summary.

use crate::ast::*;

#[derive(Debug, Clone, PartialEq)]
pub enum IrConst {
    Int(i64),
    Float(f64),
    Text(String),
    Bool(bool),
    Null,
}

#[derive(Debug, Clone)]
pub enum IrAlloc {
    Stack,
    HeapArc,
}

#[derive(Debug, Clone)]
pub struct IrLocal {
    pub name: String,
    pub mutable: bool,
    pub alloc: IrAlloc,
}

#[derive(Debug, Clone)]
pub enum IrInstr {
    ConstLet {
        name: String,
        value: IrConst,
        alloc: IrAlloc,
    },
    AssignExpr {
        name: String,
        summary: String,
        alloc: IrAlloc,
    },
    Return(Option<IrConst>),
    Throw(String),
    Break,
    Continue,
    Effect(String),
}

#[derive(Debug, Clone)]
pub struct IrStats {
    pub constants_folded: usize,
    pub dead_instrs_removed: usize,
    pub stack_locals: usize,
    pub arc_locals: usize,
}

#[derive(Debug, Clone)]
pub struct IrModule {
    pub locals: Vec<IrLocal>,
    pub instrs: Vec<IrInstr>,
    pub stats: IrStats,
}

pub fn lower_and_optimize(program: &Program) -> IrModule {
    let mut stats = IrStats {
        constants_folded: 0,
        dead_instrs_removed: 0,
        stack_locals: 0,
        arc_locals: 0,
    };
    let mut locals = Vec::new();
    let mut raw_instrs = Vec::new();

    for stmt in &program.body {
        lower_stmt(stmt, &mut locals, &mut raw_instrs, &mut stats);
    }

    // Pass 2: Dead-Code Elimination (drop unreachable instructions after terminator)
    let mut optimized = Vec::new();
    let mut terminated = false;
    for instr in raw_instrs {
        if terminated {
            stats.dead_instrs_removed += 1;
            continue;
        }
        let is_term = matches!(
            instr,
            IrInstr::Return(_) | IrInstr::Throw(_) | IrInstr::Break | IrInstr::Continue
        );
        optimized.push(instr);
        if is_term {
            terminated = true;
        }
    }

    // Pass 3: Escape-Analysis summary counts
    for local in &locals {
        match local.alloc {
            IrAlloc::Stack => stats.stack_locals += 1,
            IrAlloc::HeapArc => stats.arc_locals += 1,
        }
    }

    IrModule {
        locals,
        instrs: optimized,
        stats,
    }
}

fn lower_stmt(
    stmt: &Stmt,
    locals: &mut Vec<IrLocal>,
    out: &mut Vec<IrInstr>,
    stats: &mut IrStats,
) {
    match stmt {
        Stmt::Var(v) => {
            let alloc = match v.ownership {
                Some(_) => IrAlloc::HeapArc,
                None => IrAlloc::Stack,
            };
            locals.push(IrLocal {
                name: v.name.clone(),
                mutable: v.mutable,
                alloc: alloc.clone(),
            });
            if let Some(init) = &v.init {
                if let Some(c) = fold_const(init, stats) {
                    out.push(IrInstr::ConstLet {
                        name: v.name.clone(),
                        value: c,
                        alloc,
                    });
                } else {
                    out.push(IrInstr::AssignExpr {
                        name: v.name.clone(),
                        summary: format!("{init:?}"),
                        alloc,
                    });
                }
            } else {
                out.push(IrInstr::ConstLet {
                    name: v.name.clone(),
                    value: IrConst::Null,
                    alloc,
                });
            }
        }
        Stmt::Return(val) => {
            let c = val.as_ref().and_then(|e| fold_const(e, stats));
            out.push(IrInstr::Return(c));
        }
        Stmt::Throw(e) => out.push(IrInstr::Throw(format!("{e:?}"))),
        Stmt::Break => out.push(IrInstr::Break),
        Stmt::Continue => out.push(IrInstr::Continue),
        Stmt::Func(f) => out.push(IrInstr::Effect(format!("fn {} ({} stmts)", f.name, f.body.len()))),
        Stmt::Class { name, .. } => out.push(IrInstr::Effect(format!("class {name} [ARC]"))),
        Stmt::Model { name, .. } => out.push(IrInstr::Effect(format!("model {name} [stack]"))),
        Stmt::Parda { name, .. } => out.push(IrInstr::Effect(format!("parda {name} [UI]"))),
        Stmt::Expr(e) => {
            let _ = fold_const(e, stats);
            out.push(IrInstr::Effect(format!("expr {e:?}")));
        }
        other => out.push(IrInstr::Effect(format!("{other:?}"))),
    }
}

/// Pass 1: Constant Folding on compile-time known expressions
pub fn fold_const(expr: &Expr, stats: &mut IrStats) -> Option<IrConst> {
    match expr {
        Expr::Number(n) => {
            if n.contains('.') {
                n.parse::<f64>().ok().map(IrConst::Float)
            } else {
                n.parse::<i64>().ok().map(IrConst::Int)
            }
        }
        Expr::Str(s) => Some(IrConst::Text(s.clone())),
        Expr::Bool(b) => Some(IrConst::Bool(*b)),
        Expr::Null => Some(IrConst::Null),
        Expr::Unary { op, operand } => {
            let v = fold_const(operand, stats)?;
            let folded = match (op.as_str(), v) {
                ("-", IrConst::Int(x)) => Some(IrConst::Int(-x)),
                ("-", IrConst::Float(x)) => Some(IrConst::Float(-x)),
                ("!", IrConst::Bool(b)) => Some(IrConst::Bool(!b)),
                _ => None,
            };
            if folded.is_some() {
                stats.constants_folded += 1;
            }
            folded
        }
        Expr::Binary { op, left, right } => {
            let l = fold_const(left, stats)?;
            let r = fold_const(right, stats)?;
            let folded = match (op.as_str(), l, r) {
                ("+", IrConst::Int(a), IrConst::Int(b)) => Some(IrConst::Int(a + b)),
                ("-", IrConst::Int(a), IrConst::Int(b)) => Some(IrConst::Int(a - b)),
                ("*", IrConst::Int(a), IrConst::Int(b)) => Some(IrConst::Int(a * b)),
                ("/", IrConst::Int(a), IrConst::Int(b)) if b != 0 => Some(IrConst::Int(a / b)),
                ("+", IrConst::Text(a), IrConst::Text(b)) => Some(IrConst::Text(format!("{a}{b}"))),
                ("&&", IrConst::Bool(a), IrConst::Bool(b)) => Some(IrConst::Bool(a && b)),
                ("||", IrConst::Bool(a), IrConst::Bool(b)) => Some(IrConst::Bool(a || b)),
                ("==", IrConst::Int(a), IrConst::Int(b)) => Some(IrConst::Bool(a == b)),
                ("!=", IrConst::Int(a), IrConst::Int(b)) => Some(IrConst::Bool(a != b)),
                ("<", IrConst::Int(a), IrConst::Int(b)) => Some(IrConst::Bool(a < b)),
                (">", IrConst::Int(a), IrConst::Int(b)) => Some(IrConst::Bool(a > b)),
                _ => None,
            };
            if folded.is_some() {
                stats.constants_folded += 1;
            }
            folded
        }
        _ => None,
    }
}

pub fn format_ir(module: &IrModule) -> String {
    let mut out = String::new();
    out.push_str("// === Chai IR (Optimized) ===\n");
    out.push_str(&format!(
        "// Stats: {} constants folded | {} dead instrs removed | {} stack locals | {} ARC locals\n\n",
        module.stats.constants_folded,
        module.stats.dead_instrs_removed,
        module.stats.stack_locals,
        module.stats.arc_locals
    ));
    for instr in &module.instrs {
        match instr {
            IrInstr::ConstLet { name, value, alloc } => {
                out.push_str(&format!("  let {name} = {value:?}  [{alloc:?}]\n"));
            }
            IrInstr::AssignExpr { name, alloc, .. } => {
                out.push_str(&format!("  let {name} = <expr>  [{alloc:?}]\n"));
            }
            IrInstr::Return(v) => out.push_str(&format!("  ret {v:?}\n")),
            IrInstr::Throw(s) => out.push_str(&format!("  throw {s}\n")),
            IrInstr::Break => out.push_str("  break\n"),
            IrInstr::Continue => out.push_str("  continue\n"),
            IrInstr::Effect(e) => out.push_str(&format!("  {e}\n")),
        }
    }
    out
}
