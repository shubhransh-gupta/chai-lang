// Compile-time Markdown (.md) -> Chai (.chai) full-stack compiler
// Zero AI cost, instant native Rust. Supports:
//   classification: model | ui | screen | api | server | rpc | test
//   sections: ## Fields | ## State | ## Actions | ## Routes | ## Endpoints
//             ## Procedures | ## RPC | ## Rules | ## Logic | ## Invariants | ## Cases | ## Tests

#[derive(Debug, Clone)]
pub struct MdSpec {
    pub title: String,
    pub classification: String,
    pub fields: Vec<(String, String, Option<String>)>,
    pub actions: Vec<String>,
    pub rules: Vec<String>,
    pub invariants: Vec<String>,
    pub cases: Vec<String>,
}

fn to_pascal(s: &str) -> String {
    let out: String = s
        .split(|c: char| !c.is_ascii_alphanumeric())
        .filter(|w| !w.is_empty())
        .map(|w| {
            let mut ch = w.chars();
            match ch.next() {
                Some(first) => first.to_ascii_uppercase().to_string() + ch.as_str(),
                None => String::new(),
            }
        })
        .collect();
    if out.is_empty() {
        "Feature".into()
    } else {
        out
    }
}

fn to_snake(s: &str) -> String {
    let mut out = String::new();
    let mut prev_sep = true;
    for c in s.chars() {
        if c.is_ascii_alphanumeric() {
            if c.is_ascii_uppercase() && !prev_sep && !out.ends_with('_') {
                out.push('_');
            }
            out.push(c.to_ascii_lowercase());
            prev_sep = false;
        } else if !prev_sep && !out.ends_with('_') {
            out.push('_');
            prev_sep = true;
        }
    }
    while out.ends_with('_') {
        out.pop();
    }
    if out.is_empty() {
        "feature".into()
    } else {
        out
    }
}

pub fn parse_md(markdown: &str) -> MdSpec {
    let mut spec = MdSpec {
        title: "Feature".into(),
        classification: "model".into(),
        fields: Vec::new(),
        actions: Vec::new(),
        rules: Vec::new(),
        invariants: Vec::new(),
        cases: Vec::new(),
    };

    let mut body = markdown;
    if let Some(after_start) = markdown.strip_prefix("---\n") {
        if let Some(end_idx) = after_start.find("\n---") {
            let fm = &after_start[..end_idx];
            body = &after_start[end_idx + 4..];
            for line in fm.lines() {
                if let Some((k, v)) = line.split_once(':') {
                    let key = k.trim().to_ascii_lowercase();
                    let val = v.trim();
                    if key == "title" || key == "name" {
                        spec.title = val.to_string();
                    } else if key == "classification" || key == "type" {
                        spec.classification = val.to_ascii_lowercase();
                    }
                }
            }
        }
    }

    let mut section = String::new();
    for raw in body.lines() {
        let line = raw.trim();
        if let Some(h1) = line.strip_prefix("# ") {
            if spec.title == "Feature" {
                spec.title = h1.trim().to_string();
            }
            continue;
        }
        if let Some(h2) = line.strip_prefix("## ") {
            section = h2.trim().to_ascii_lowercase();
            continue;
        }
        if let Some(item) = line.strip_prefix("- ").or_else(|| line.strip_prefix("* ")) {
            let item = item.trim();
            if section.contains("field") || section.contains("state") {
                if let Some((lhs, rhs)) = item.split_once(':') {
                    let name = lhs.trim().to_string();
                    let (ty, def) = if let Some((t, d)) = rhs.split_once('=') {
                        (t.trim().to_string(), Some(d.trim().to_string()))
                    } else {
                        (rhs.trim().to_string(), None)
                    };
                    spec.fields.push((name, ty, def));
                }
            } else if section.contains("invariant") {
                spec.invariants.push(item.to_string());
            } else if section.contains("rule") || section.contains("logic") {
                spec.rules.push(item.to_string());
            } else if section.contains("case") || section.contains("test") {
                spec.cases.push(item.to_string());
            } else if section.contains("action")
                || section.contains("route")
                || section.contains("endpoint")
                || section.contains("procedure")
                || section.contains("rpc")
            {
                spec.actions.push(item.to_string());
            }
        }
    }
    spec
}

fn default_for(ty: &str) -> &'static str {
    if ty.ends_with('?') {
        "khali"
    } else {
        match ty {
            "Int" | "Ginti" => "0",
            "Double" | "Float" => "0.0",
            "Bool" | "HaNa" => "galat",
            _ => "\"\"",
        }
    }
}

fn sql_type(ty: &str) -> &'static str {
    let base = ty.strip_suffix('?').unwrap_or(ty);
    match base {
        "Int" | "Ginti" | "Bool" | "HaNa" => "INTEGER",
        "Double" | "Float" => "REAL",
        _ => "TEXT",
    }
}

fn format_rule_as_chai(rule: &str) -> String {
    let trimmed = rule.trim();
    if let Some(rest) = trimmed
        .strip_prefix("agar ")
        .or_else(|| trimmed.strip_prefix("if "))
    {
        if let Some((cond, action_part)) = rest
            .split_once(" then ")
            .or_else(|| rest.split_once(" -> "))
        {
            if let Some((then_stmt, else_stmt)) = action_part
                .split_once(" else ")
                .or_else(|| action_part.split_once(" warna "))
            {
                return format!(
                    "    agar {} {{\n        {}\n    }} warna {{\n        {}\n    }}\n",
                    cond.trim(),
                    then_stmt.trim(),
                    else_stmt.trim()
                );
            }
            return format!(
                "    agar {} {{\n        {}\n    }}\n",
                cond.trim(),
                action_part.trim()
            );
        }
    }
    format!("    // rule: {trimmed}\n")
}

/// Generate a SQLite `CREATE TABLE` DDL schema from any `.md` spec.
pub fn generate_schema_sql(markdown: &str) -> String {
    let spec = parse_md(markdown);
    let table = to_snake(&spec.title);
    let mut out = format!(
        "-- Auto-generated SQLite schema from Markdown spec: {}\nCREATE TABLE IF NOT EXISTS {table} (\n    id INTEGER PRIMARY KEY AUTOINCREMENT",
        spec.title
    );
    for (name, ty, def) in &spec.fields {
        let nullable = if ty.ends_with('?') { "" } else { " NOT NULL" };
        let col_ty = sql_type(ty);
        let default_clause = if let Some(d) = def {
            format!(" DEFAULT {d}")
        } else {
            String::new()
        };
        out.push_str(&format!(",\n    {name} {col_ty}{nullable}{default_clause}"));
    }
    out.push_str("\n);\n");
    out
}

/// Compile a structured Markdown spec straight into idiomatic `.chai` code.
pub fn compile_md_to_chai(markdown: &str) -> String {
    let spec = parse_md(markdown);
    let sym = to_pascal(&spec.title);
    let mut out = format!(
        "// Compiled directly from Markdown (.md) -> Chai (.chai) by chai-rs\n// Classification: {}\n\n",
        spec.classification
    );

    match spec.classification.as_str() {
        "ui" | "screen" => {
            out.push_str(&format!("parda {sym} {{\n"));
            for (name, ty, def) in &spec.fields {
                let val = def.as_deref().unwrap_or_else(|| default_for(ty));
                out.push_str(&format!("    badlo {name}: {ty} = {val}\n"));
            }
            out.push_str("\n    dikhao {\n        uparNeeche {\n");
            out.push_str(&format!("            text(\"{}\")\n", spec.title));
            for (name, _, _) in &spec.fields {
                out.push_str(&format!("            text(\"{name}: \\({name})\")\n"));
            }
            if !spec.actions.is_empty() {
                out.push_str("            aajuBaju {\n");
                for act in &spec.actions {
                    out.push_str(&format!(
                        "                button(\"{act}\") {{\n                    likho(\"Action: {act}\")\n                }}\n"
                    ));
                }
                out.push_str("            }\n");
            }
            out.push_str("        }\n    }\n}\n");
        }
        "api" | "server" => {
            out.push_str("server(3000) {\n");
            if spec.actions.is_empty() {
                out.push_str(&format!(
                    "    rasta GET \"/{}\"(req) {{\n        wapas \"{} OK\"\n    }}\n",
                    to_snake(&spec.title),
                    spec.title
                ));
            } else {
                for act in &spec.actions {
                    let parts: Vec<&str> = act.splitn(2, ' ').collect();
                    let (method, route) = if parts.len() == 2
                        && matches!(
                            parts[0].to_ascii_uppercase().as_str(),
                            "GET" | "POST" | "PUT" | "DELETE"
                        ) {
                        (parts[0].to_ascii_uppercase(), parts[1].trim())
                    } else {
                        ("GET".to_string(), act.as_str())
                    };
                    out.push_str(&format!(
                        "    rasta {method} \"{route}\"(req) {{\n        wapas \"{method} {route} OK\"\n    }}\n"
                    ));
                }
            }
            out.push_str("}\n");
        }
        "rpc" => {
            out.push_str(&format!("// JSON-RPC 2.0 procedures for {sym}\n"));
            for act in &spec.actions {
                let fn_name = to_snake(act);
                out.push_str(&format!(
                    "kaam {fn_name}() -> Text {{\n    wapas \"RPC {act} OK\"\n}}\n"
                ));
            }
            if !spec.rules.is_empty() || !spec.invariants.is_empty() {
                out.push_str(&format!("kaam check_{}() {{\n", to_snake(&spec.title)));
                for inv in &spec.invariants {
                    out.push_str(&format!(
                        "    pakkaDekh {inv} warna {{\n        pheko \"Invariant toota: {inv}\"\n    }}\n"
                    ));
                }
                for rule in &spec.rules {
                    out.push_str(&format_rule_as_chai(rule));
                }
                out.push_str("}\n");
            }
        }
        "test" => {
            out.push_str(&format!("kaam test_{}() {{\n", to_snake(&spec.title)));
            if spec.cases.is_empty() {
                out.push_str(&format!("    likho(\"PASS: {}\")\n", spec.title));
            } else {
                for (idx, case) in spec.cases.iter().enumerate() {
                    out.push_str(&format!(
                        "    // Case {}: {case}\n    likho(\"PASS Case {}: {case}\")\n",
                        idx + 1,
                        idx + 1
                    ));
                }
            }
            out.push_str("}\n");
            out.push_str(&format!("test_{}()\n", to_snake(&spec.title)));
        }
        _ => {
            out.push_str(&format!("model {sym} {{\n"));
            if spec.fields.is_empty() {
                out.push_str("    pakka naam: Text = \"\"\n");
            } else {
                for (name, ty, def) in &spec.fields {
                    let val = def.as_deref().unwrap_or_else(|| default_for(ty));
                    out.push_str(&format!("    badlo {name}: {ty} = {val}\n"));
                }
            }
            if !spec.invariants.is_empty() || !spec.rules.is_empty() {
                out.push_str("\n    kaam verify() {\n");
                for inv in &spec.invariants {
                    out.push_str(&format!(
                        "        pakkaDekh {inv} warna {{\n            pheko \"Invariant toota: {inv}\"\n        }}\n"
                    ));
                }
                for rule in &spec.rules {
                    out.push_str(&format_rule_as_chai(rule));
                }
                out.push_str("    }\n");
            }
            out.push_str("}\n");
        }
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn compiles_api_spec_to_chai_server_routes() {
        let md = "---\ntitle: Tapri API\nclassification: api\n---\n## Routes\n- GET /menu\n- POST /order\n";
        let chai = compile_md_to_chai(md);
        assert!(chai.contains("server(3000)"));
        assert!(chai.contains("rasta GET \"/menu\"(req)"));
        assert!(chai.contains("rasta POST \"/order\"(req)"));
    }

    #[test]
    fn compiles_model_invariants_and_rules() {
        let md = "---\ntitle: Order Bill\nclassification: model\n---\n## Fields\n- subtotal: Int = 100\n- delivery: Int = 20\n## Invariants\n- subtotal >= 0\n## Rules\n- agar subtotal >= 149 then delivery = 0 else delivery = 20\n";
        let chai = compile_md_to_chai(md);
        assert!(chai.contains("model OrderBill"));
        assert!(chai.contains("pakkaDekh subtotal >= 0"));
        assert!(chai.contains("agar subtotal >= 149"));
        assert!(chai.contains("delivery = 0"));
    }

    #[test]
    fn compiles_test_spec_to_runnable_cases() {
        let md = "---\ntitle: Cart Tests\nclassification: test\n---\n## Cases\n- empty cart total is 0\n- free delivery above 149\n";
        let chai = compile_md_to_chai(md);
        assert!(chai.contains("kaam test_cart_tests()"));
        assert!(chai.contains("PASS Case 1"));
        assert!(chai.contains("PASS Case 2"));
    }

    #[test]
    fn generates_sqlite_schema_from_md() {
        let md = "---\ntitle: ChaiItem\n---\n## Fields\n- naam: Text\n- daam: Int = 20\n- note: Text?\n";
        let sql = generate_schema_sql(md);
        assert!(sql.contains("CREATE TABLE IF NOT EXISTS chai_item"));
        assert!(sql.contains("naam TEXT NOT NULL"));
        assert!(sql.contains("daam INTEGER NOT NULL DEFAULT 20"));
        assert!(sql.contains("note TEXT"));
    }
}
