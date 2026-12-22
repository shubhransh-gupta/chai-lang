// Compile-time Markdown (.md) -> Chai (.chai) compiler (zero AI cost, instant native Rust)

#[derive(Debug, Clone)]
pub struct MdSpec {
    pub title: String,
    pub classification: String,
    pub fields: Vec<(String, String, Option<String>)>,
    pub actions: Vec<String>,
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

pub fn parse_md(markdown: &str) -> MdSpec {
    let mut spec = MdSpec {
        title: "Feature".into(),
        classification: "model".into(),
        fields: Vec::new(),
        actions: Vec::new(),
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
            } else if section.contains("action") || section.contains("route") || section.contains("endpoint") {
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

pub fn compile_md_to_chai(markdown: &str) -> String {
    let spec = parse_md(markdown);
    let sym = to_pascal(&spec.title);
    let mut out = format!(
        "// Compiled directly from Markdown (.md) -> Chai (.chai) by chai-rs\n// Classification: {}\n\n",
        spec.classification
    );

    if spec.classification == "ui" || spec.classification == "screen" {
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
                out.push_str(&format!("                button(\"{act}\") {{\n                    likho(\"Action: {act}\")\n                }}\n"));
            }
            out.push_str("            }\n");
        }
        out.push_str("        }\n    }\n}\n");
    } else {
        out.push_str(&format!("model {sym} {{\n"));
        if spec.fields.is_empty() {
            out.push_str("    pakka naam: Text = \"\"\n");
        } else {
            for (name, ty, def) in &spec.fields {
                let val = def.as_deref().unwrap_or_else(|| default_for(ty));
                out.push_str(&format!("    badlo {name}: {ty} = {val}\n"));
            }
        }
        out.push_str("}\n");
    }
    out
}
