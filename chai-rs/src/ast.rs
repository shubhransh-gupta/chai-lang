#[derive(Debug, Clone)]
pub struct Program {
    pub body: Vec<Stmt>,
}

#[derive(Debug, Clone)]
pub struct Param {
    pub name: String,
    pub type_ann: Option<String>,
    pub default_val: Option<Expr>,
}

#[derive(Debug, Clone)]
pub struct InitDecl {
    pub params: Vec<Param>,
    pub body: Vec<Stmt>,
}

#[derive(Debug, Clone)]
pub struct EnumCase {
    pub name: String,
    pub raw_value: Option<Expr>,
}

#[derive(Debug, Clone)]
pub struct ProtocolReq {
    pub name: String,
    pub params: Vec<Param>,
    pub return_type: Option<String>,
}

#[derive(Debug, Clone)]
pub struct SwitchCase {
    pub pattern: Expr,
    pub body: Vec<Stmt>,
}

#[allow(dead_code)]
#[derive(Debug, Clone)]
pub struct RouteDecl {
    pub method: String,
    pub path: String,
    pub param: String,
    pub body: Vec<Stmt>,
}

#[derive(Debug, Clone)]
pub enum Ownership {
    Weak,
    Unowned,
}

#[derive(Debug, Clone)]
pub struct VarDecl {
    pub mutable: bool,
    pub ownership: Option<Ownership>,
    pub name: String,
    pub type_ann: Option<String>,
    pub init: Option<Expr>,
}

#[derive(Debug, Clone)]
pub struct FuncDecl {
    pub name: String,
    pub params: Vec<Param>,
    pub return_type: Option<String>,
    pub body: Vec<Stmt>,
    pub is_async: bool,
}

#[derive(Debug, Clone)]
pub enum Stmt {
    Var(VarDecl),
    Func(FuncDecl),
    Model {
        name: String,
        conformances: Vec<String>,
        fields: Vec<VarDecl>,
        methods: Vec<FuncDecl>,
        inits: Vec<InitDecl>,
    },
    Class {
        name: String,
        super_class: Option<String>,
        conformances: Vec<String>,
        fields: Vec<VarDecl>,
        methods: Vec<FuncDecl>,
        inits: Vec<InitDecl>,
    },
    Enum {
        name: String,
        cases: Vec<EnumCase>,
    },
    Protocol {
        name: String,
        requirements: Vec<ProtocolReq>,
    },
    Parda {
        name: String,
        state_fields: Vec<VarDecl>,
        body: Vec<Stmt>,
    },
    Server {
        port: Expr,
        #[allow(dead_code)]
        routes: Vec<RouteDecl>,
    },
    If {
        cond: Expr,
        consequent: Vec<Stmt>,
        alternate: Option<Vec<Stmt>>,
    },
    Switch {
        discriminant: Expr,
        cases: Vec<SwitchCase>,
        default_case: Option<Vec<Stmt>>,
    },
    ForIn {
        item: String,
        iterable: Expr,
        body: Vec<Stmt>,
    },
    While {
        cond: Expr,
        body: Vec<Stmt>,
    },
    Defer(Vec<Stmt>),
    Guard {
        cond: Expr,
        else_block: Vec<Stmt>,
    },
    Return(Option<Expr>),
    Break,
    Continue,
    TryCatch {
        try_block: Vec<Stmt>,
        catch_param: String,
        catch_block: Vec<Stmt>,
    },
    Throw(Expr),
    Expr(Expr),
}

#[derive(Debug, Clone)]
pub struct CallArg {
    pub label: Option<String>,
    pub value: Expr,
}

#[derive(Debug, Clone)]
pub enum InterpPart {
    Text(String),
    Expr(Expr),
}

#[derive(Debug, Clone)]
pub enum Expr {
    Number(String),
    Str(String),
    Bool(bool),
    Null,
    SelfRef,
    Ident(String),
    Interp(Vec<InterpPart>),
    Array(Vec<Expr>),
    Map(Vec<(Expr, Expr)>),
    Unary {
        op: String,
        operand: Box<Expr>,
    },
    Binary {
        op: String,
        left: Box<Expr>,
        right: Box<Expr>,
    },
    Assign {
        target: Box<Expr>,
        op: String,
        value: Box<Expr>,
    },
    Await(Box<Expr>),
    Member {
        object: Box<Expr>,
        property: String,
        optional: bool,
    },
    Index {
        object: Box<Expr>,
        index: Box<Expr>,
    },
    Range {
        start: Box<Expr>,
        end: Box<Expr>,
        inclusive: bool,
    },
    Closure {
        params: Vec<String>,
        body: Vec<Stmt>,
    },
    Call {
        callee: Box<Expr>,
        args: Vec<CallArg>,
        trailing: Option<Box<Expr>>,
    },
}
