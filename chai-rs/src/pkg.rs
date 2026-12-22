//! Lightweight zero-dependency package manager helper (`chai pkg init|list`)
//! backed by a plain `chai.toml` manifest.

use std::fs;
use std::path::Path;

pub const MANIFEST_FILE: &str = "chai.toml";

/// Generate a starter `chai.toml` manifest string.
pub fn default_manifest(name: &str) -> String {
    format!(
        r#"[package]
name = "{name}"
version = "0.1.0"
edition = "2026"
entry = "src/main.chai"

[dependencies]
# chaiui = "0.4.0"
# chaiserver = "0.4.0"
# chaidrishya = "0.4.0"
"#
    )
}

/// Initialize a `chai.toml` manifest in the given directory.
pub fn init_manifest(dir: &Path, name: &str) -> Result<String, String> {
    let manifest_path = dir.join(MANIFEST_FILE);
    if manifest_path.exists() {
        return Err(format!(
            "{} pehle se maujood hai ({}) — overwrite nahi kiya.",
            MANIFEST_FILE,
            manifest_path.display()
        ));
    }
    let content = default_manifest(name);
    fs::write(&manifest_path, &content)
        .map_err(|e| format!("{} likhne mein dikkat: {}", MANIFEST_FILE, e))?;
    Ok(manifest_path.display().to_string())
}

/// Parse dependencies from a `chai.toml` manifest string.
pub fn parse_dependencies(toml_src: &str) -> Vec<(String, String)> {
    let mut deps = Vec::new();
    let mut in_deps = false;
    for raw_line in toml_src.lines() {
        let line = raw_line.trim();
        if line.is_empty() || line.starts_with('#') {
            continue;
        }
        if line.starts_with('[') && line.ends_with(']') {
            in_deps = line == "[dependencies]";
            continue;
        }
        if in_deps {
            if let Some((k, v)) = line.split_once('=') {
                let key = k.trim().to_string();
                let val = v.trim().trim_matches('"').trim_matches('\'').to_string();
                if !key.is_empty() {
                    deps.push((key, val));
                }
            }
        }
    }
    deps
}

/// List dependencies from `dir/chai.toml`.
pub fn list_dependencies(dir: &Path) -> Result<Vec<(String, String)>, String> {
    let manifest_path = dir.join(MANIFEST_FILE);
    let src = fs::read_to_string(&manifest_path).map_err(|_| {
        format!(
            "{} nahi mili ({}). Pehle `chai pkg init` chalayein.",
            MANIFEST_FILE,
            manifest_path.display()
        )
    })?;
    Ok(parse_dependencies(&src))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn generates_valid_starter_manifest() {
        let toml = default_manifest("chai-tapri");
        assert!(toml.contains("name = \"chai-tapri\""));
        assert!(toml.contains("[dependencies]"));
    }

    #[test]
    fn parses_active_dependencies_and_skips_comments() {
        let src = r#"
[package]
name = "demo"

[dependencies]
# commented = "0.0.1"
chaiui = "0.4.0"
chaiserver = '0.4.0'

[dev-dependencies]
ignored = "1.0.0"
"#;
        let deps = parse_dependencies(src);
        assert_eq!(
            deps,
            vec![
                ("chaiui".to_string(), "0.4.0".to_string()),
                ("chaiserver".to_string(), "0.4.0".to_string()),
            ]
        );
    }
}
