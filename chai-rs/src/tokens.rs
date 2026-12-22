#[derive(Debug, Clone, PartialEq)]
pub enum TokenKind {
    Number(String),
    Str(String),
    InterpStart(String),
    InterpMid(String),
    InterpEnd(String),
    Ident(String),
    Newline,
    Eof,

    Pakka,
    Badlo,
    Kamzor,
    BinaMalik,
    Kaam,
    Saath,
    Intezar,
    Wapas,
    Aakhir,
    PakkaDekh,
    Agar,
    Warna,
    Har,
    Mein,
    Jabtak,
    Roko,
    Aage,
    Dekh,
    Jab,
    Baaki,
    Sahi,
    Galat,
    Khali,
    Aur,
    Ya,
    Nahi,
    Model,
    Class,
    Chunaav,
    Niyam,
    Khud,
    Shuru,
    Koshish,
    Pakdo,
    Pheko,
    Parda,
    Dikhao,
    Server,
    Rasta,

    LParen,
    RParen,
    LBrace,
    RBrace,
    LBracket,
    RBracket,
    Comma,
    Colon,
    Semi,
    Dot,
    DotDot,
    DotDotDot,
    Question,
    DoubleQuestion,
    Bang,
    Arrow,

    Plus,
    Minus,
    Star,
    Slash,
    Percent,
    Eq,
    EqEq,
    Neq,
    Lt,
    Lte,
    Gt,
    Gte,
    PlusEq,
    MinusEq,
}

#[derive(Debug, Clone)]
pub struct Token {
    pub kind: TokenKind,
    pub line: usize,
    pub col: usize,
}

pub fn lookup_keyword(word: &str) -> Option<TokenKind> {
    Some(match word {
        "pakka" => TokenKind::Pakka,
        "badlo" => TokenKind::Badlo,
        "kamzor" => TokenKind::Kamzor,
        "binaMalik" => TokenKind::BinaMalik,
        "kaam" => TokenKind::Kaam,
        "saath" => TokenKind::Saath,
        "intezar" => TokenKind::Intezar,
        "wapas" => TokenKind::Wapas,
        "aakhir" => TokenKind::Aakhir,
        "pakkaDekh" => TokenKind::PakkaDekh,
        "agar" => TokenKind::Agar,
        "warna" => TokenKind::Warna,
        "har" => TokenKind::Har,
        "mein" => TokenKind::Mein,
        "jabtak" => TokenKind::Jabtak,
        "roko" => TokenKind::Roko,
        "aage" => TokenKind::Aage,
        "dekh" => TokenKind::Dekh,
        "jab" => TokenKind::Jab,
        "baaki" => TokenKind::Baaki,
        "sahi" => TokenKind::Sahi,
        "galat" => TokenKind::Galat,
        "khali" => TokenKind::Khali,
        "aur" => TokenKind::Aur,
        "ya" => TokenKind::Ya,
        "nahi" => TokenKind::Nahi,
        "model" => TokenKind::Model,
        "class" => TokenKind::Class,
        "chunaav" => TokenKind::Chunaav,
        "niyam" => TokenKind::Niyam,
        "khud" => TokenKind::Khud,
        "shuru" => TokenKind::Shuru,
        "koshish" => TokenKind::Koshish,
        "pakdo" => TokenKind::Pakdo,
        "pheko" => TokenKind::Pheko,
        "parda" => TokenKind::Parda,
        "dikhao" => TokenKind::Dikhao,
        "server" => TokenKind::Server,
        "rasta" => TokenKind::Rasta,
        _ => return None,
    })
}

pub fn map_swift_type(t: &str) -> String {
    let (base, opt) = match t.strip_suffix('?') {
        Some(b) => (b, true),
        None => (t, false),
    };
    let mapped = match base {
        "Int" | "Ginti" => "Int",
        "Float" | "Double" => "Double",
        "Text" | "Shabd" => "String",
        "Bool" | "HaNa" => "Bool",
        "Any" => "Any",
        "Void" => "Void",
        other => other,
    };
    if opt {
        format!("{mapped}?")
    } else {
        mapped.to_string()
    }
}

pub fn map_kotlin_type(t: &str) -> String {
    let (base, opt) = match t.strip_suffix('?') {
        Some(b) => (b, true),
        None => (t, false),
    };
    let mapped = match base {
        "Int" | "Ginti" => "Int",
        "Float" | "Double" => "Double",
        "Text" | "Shabd" => "String",
        "Bool" | "HaNa" => "Boolean",
        "Any" => "Any",
        "Void" => "Unit",
        other => other,
    };
    if opt {
        format!("{mapped}?")
    } else {
        mapped.to_string()
    }
}
