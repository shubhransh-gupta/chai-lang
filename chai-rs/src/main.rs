mod ast;
mod cache;
mod codegen;
mod ir;
mod lexer;
mod lsp;
mod md;
mod parser;
mod pkg;
mod tokens;
mod typecheck;

use std::env;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::{self, Command};

fn print_help() {
    println!(
        "Chai v0.5.0 (Native Rust Compiler)

Usage:
  chai check <file.chai>                         Syntax & Hinglish type-check a Chai file
  chai run <file.chai>                           Compile (cached) & run a .chai file natively
  chai test <file.chai|spec.md>                  Verify a .chai file or compile/check a .md test spec
  chai ir <file.chai>                            Emit optimized Chai IR + optimizer stats
  chai md <spec.md|dir> [-t chai|swift|kotlin|ir] [-o out_dir]  Compile Markdown spec(s) directly
  chai schema <spec.md>                          Generate SQLite DDL + Chai model from a .md spec
  chai build <file.chai> -t <swift|kotlin|ast>   Transpile to target language
  chai compile <file.chai> [-o <binary>]         Compile to native machine-code binary
  chai init <ios|android> <dir> [file.chai]      Scaffold runnable Xcode or Android Gradle project
  chai lsp                                       Start stdio JSON-RPC 2.0 Language Server
  chai pkg <init|list|add|install> [args...]     Manage chai.toml & deterministic chai.lock
  chai help                                      Show this help"
    );
}

fn get_flag(args: &[String], flags: &[&str]) -> Option<String> {
    for i in 0..args.len() {
        if flags.contains(&args[i].as_str()) {
            return args.get(i + 1).cloned();
        }
    }
    None
}

fn read_chai(file_path: &str) -> (String, ast::Program) {
    let source = fs::read_to_string(file_path).unwrap_or_else(|e| {
        eprintln!("Error reading {file_path}: {e}");
        process::exit(1);
    });
    let tokens = lexer::tokenize(&source).unwrap_or_else(|e| {
        eprintln!("LexerError: {e}");
        process::exit(1);
    });
    let program = parser::parse(&tokens).unwrap_or_else(|e| {
        eprintln!("ParseError: {e}");
        process::exit(1);
    });
    (source, program)
}

fn compile_native(file_path: &str, out_path: Option<String>) {
    let (source, program) = read_chai(file_path);
    let stem = Path::new(file_path)
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("app");
    let target_bin = out_path
        .map(PathBuf::from)
        .unwrap_or_else(|| PathBuf::from("dist").join(stem));
    if let Some(parent) = target_bin.parent() {
        if !parent.as_os_str().is_empty() {
            let _ = fs::create_dir_all(parent);
        }
    }

    let hash = cache::content_hash(&source);
    if let Some(cached) = cache::lookup(&hash) {
        if fs::copy(&cached, &target_bin).is_ok() {
            println!("Cache hit! Instant native binary: {}", target_bin.display());
            return;
        }
    }

    let swift_code = codegen::swift::generate_swift(&program);
    let tmp_swift = env::temp_dir().join(format!("chai_native_{}.swift", process::id()));
    fs::write(&tmp_swift, swift_code).expect("Failed to write temp Swift file");
    let status = Command::new("swiftc")
        .arg("-O")
        .arg(&tmp_swift)
        .arg("-o")
        .arg(&target_bin)
        .status()
        .expect("Failed to invoke swiftc");
    let _ = fs::remove_file(&tmp_swift);
    if !status.success() {
        process::exit(status.code().unwrap_or(1));
    }
    cache::store(&hash, &target_bin);
    println!("Compiled native binary: {}", target_bin.display());
}

fn init_project(platform: &str, dir: &str, file_path: Option<&str>) {
    let src_file = file_path.unwrap_or("examples/chai-counter.chai");
    let (_, program) = read_chai(src_file);
    let screen = program
        .body
        .iter()
        .find_map(|s| match s {
            ast::Stmt::Parda { name, .. } => Some(name.clone()),
            _ => None,
        })
        .unwrap_or_else(|| "ChaiCounter".into());
    let root = Path::new(dir);

    match platform {
        "ios" => {
            let src_dir = root.join("Sources/ChaiApp");
            fs::create_dir_all(&src_dir).expect("create ios dir");
            fs::write(
                src_dir.join(format!("{screen}.swift")),
                codegen::swift::generate_swift(&program),
            )
            .unwrap();
            fs::write(
                src_dir.join("ChaiApp.swift"),
                format!("import SwiftUI\n\n@main\nstruct ChaiApp: App {{\n    var body: some Scene {{\n        WindowGroup {{ {screen}() }}\n    }}\n}}\n"),
            )
            .unwrap();
            fs::write(
                root.join("Package.swift"),
                "// swift-tools-version: 5.9\nimport PackageDescription\n\nlet package = Package(\n    name: \"ChaiApp\",\n    platforms: [.iOS(.v16), .macOS(.v13)],\n    targets: [.executableTarget(name: \"ChaiApp\", path: \"Sources/ChaiApp\")]\n)\n",
            )
            .unwrap();
            println!("Scaffolded iOS SwiftUI project at {}", root.display());
        }
        "android" => {
            let pkg_dir = root.join("app/src/main/java/dev/chai/app");
            fs::create_dir_all(&pkg_dir).expect("create android dir");
            fs::write(
                pkg_dir.join(format!("{screen}.kt")),
                format!(
                    "package dev.chai.app\n\n{}",
                    codegen::kotlin::generate_kotlin(&program)
                ),
            )
            .unwrap();
            fs::write(
                pkg_dir.join("MainActivity.kt"),
                format!("package dev.chai.app\n\nimport android.os.Bundle\nimport androidx.activity.ComponentActivity\nimport androidx.activity.compose.setContent\nimport androidx.compose.material3.MaterialTheme\nimport androidx.compose.material3.Surface\n\nclass MainActivity : ComponentActivity() {{\n    override fun onCreate(savedInstanceState: Bundle?) {{\n        super.onCreate(savedInstanceState)\n        setContent {{ MaterialTheme {{ Surface {{ {screen}() }} }} }}\n    }}\n}}\n"),
            )
            .unwrap();
            fs::write(
                root.join("settings.gradle.kts"),
                "pluginManagement {\n    repositories { google(); mavenCentral(); gradlePluginPortal() }\n}\ndependencyResolutionManagement {\n    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)\n    repositories { google(); mavenCentral() }\n}\nrootProject.name = \"ChaiApp\"\ninclude(\":app\")\n",
            )
            .unwrap();
            fs::write(
                root.join("app/build.gradle.kts"),
                "plugins {\n    id(\"com.android.application\") version \"8.5.0\"\n    id(\"org.jetbrains.kotlin.android\") version \"2.0.0\"\n    id(\"org.jetbrains.kotlin.plugin.compose\") version \"2.0.0\"\n}\n\nandroid {\n    namespace = \"dev.chai.app\"\n    compileSdk = 35\n\n    defaultConfig {\n        applicationId = \"dev.chai.app\"\n        minSdk = 24\n        targetSdk = 35\n        versionCode = 1\n        versionName = \"0.5.0\"\n    }\n\n    buildFeatures { compose = true }\n    compileOptions {\n        sourceCompatibility = JavaVersion.VERSION_17\n        targetCompatibility = JavaVersion.VERSION_17\n    }\n    kotlinOptions { jvmTarget = \"17\" }\n}\n\ndependencies {\n    implementation(platform(\"androidx.compose:compose-bom:2024.09.00\"))\n    implementation(\"androidx.activity:activity-compose:1.9.2\")\n    implementation(\"androidx.compose.material3:material3\")\n    implementation(\"androidx.compose.ui:ui\")\n}\n",
            )
            .unwrap();
            fs::write(
                root.join("app/src/main/AndroidManifest.xml"),
                "<?xml version=\"1.0\" encoding=\"utf-8\"?>\n<manifest xmlns:android=\"http://schemas.android.com/apk/res/android\">\n    <application android:label=\"ChaiApp\">\n        <activity android:name=\".MainActivity\" android:exported=\"true\">\n            <intent-filter>\n                <action android:name=\"android.intent.action.MAIN\" />\n                <category android:name=\"android.intent.category.LAUNCHER\" />\n            </intent-filter>\n        </activity>\n    </application>\n</manifest>\n",
            )
            .unwrap();
            println!("Scaffolded complete Android Gradle project at {}", root.display());
        }
        _ => {
            eprintln!("Unknown platform '{platform}'. Use: ios or android");
            process::exit(1);
        }
    }
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let cmd = args.get(1).map(String::as_str).unwrap_or("help");

    match cmd {
        "help" | "-h" | "--help" => print_help(),
        "check" => {
            let file = args.get(2).unwrap_or_else(|| {
                eprintln!("Usage: chai check <file.chai>");
                process::exit(1);
            });
            let (_, program) = read_chai(file);
            let mut tc = typecheck::TypeChecker::new();
            if let Err(errs) = tc.check_program(&program) {
                for e in errs {
                    eprintln!("TypeError: {e}");
                }
                process::exit(1);
            }
            println!("Sahi hai! Syntax & types clean in {file}");
        }
        "ir" => {
            let file = args.get(2).unwrap_or_else(|| {
                eprintln!("Usage: chai ir <file.chai>");
                process::exit(1);
            });
            let (_, program) = read_chai(file);
            let module = ir::lower_and_optimize(&program);
            print!("{}", ir::format_ir(&module));
        }
        "run" => {
            let file = args.get(2).unwrap_or_else(|| {
                eprintln!("Usage: chai run <file.chai>");
                process::exit(1);
            });
            let bin = env::temp_dir().join(format!("chai_run_{}", process::id()));
            compile_native(file, Some(bin.display().to_string()));
            let status = Command::new(&bin)
                .status()
                .expect("Failed to execute compiled Chai binary");
            let _ = fs::remove_file(&bin);
            if !status.success() {
                process::exit(status.code().unwrap_or(1));
            }
        }
        "test" => {
            let file = args.get(2).unwrap_or_else(|| {
                eprintln!("Usage: chai test <file.chai|spec.md>");
                process::exit(1);
            });
            if file.ends_with(".md") {
                let md_src = fs::read_to_string(file).unwrap_or_else(|e| {
                    eprintln!("Error reading {file}: {e}");
                    process::exit(1);
                });
                let chai_src = md::compile_md_to_chai(&md_src);
                let tokens = lexer::tokenize(&chai_src).unwrap_or_else(|e| {
                    eprintln!("LexerError: {e}");
                    process::exit(1);
                });
                let program = parser::parse(&tokens).unwrap_or_else(|e| {
                    eprintln!("ParseError: {e}");
                    process::exit(1);
                });
                let mut tc = typecheck::TypeChecker::new();
                if let Err(errs) = tc.check_program(&program) {
                    for e in errs {
                        eprintln!("TypeError: {e}");
                    }
                    process::exit(1);
                }
                println!("PASS: {file} compiled & type-checked cleanly!");
            } else {
                let (_, program) = read_chai(file);
                let mut tc = typecheck::TypeChecker::new();
                if let Err(errs) = tc.check_program(&program) {
                    for e in errs {
                        eprintln!("TypeError: {e}");
                    }
                    process::exit(1);
                }
                println!("PASS: {file} checks clean!");
            }
        }
        "schema" => {
            let file = args.get(2).unwrap_or_else(|| {
                eprintln!("Usage: chai schema <spec.md>");
                process::exit(1);
            });
            let md_src = fs::read_to_string(file).unwrap_or_else(|e| {
                eprintln!("Error reading {file}: {e}");
                process::exit(1);
            });
            print!("{}", md::generate_schema_sql(&md_src));
        }
        "md" => {
            let file = args.get(2).unwrap_or_else(|| {
                eprintln!("Usage: chai md <spec.md|dir> [-t chai|swift|kotlin|ir] [-o out_dir]");
                process::exit(1);
            });
            let target = get_flag(&args[2..], &["-t", "--target"]).unwrap_or_else(|| "chai".into());
            let out_dir = get_flag(&args[2..], &["-o", "--out"]);
            let input_path = Path::new(file);
            if input_path.is_dir() {
                let dest = out_dir.unwrap_or_else(|| "generated".into());
                let dest_path = Path::new(&dest);
                fs::create_dir_all(dest_path).expect("create md output dir");
                let mut count = 0usize;
                for entry in fs::read_dir(input_path).expect("read md dir").flatten() {
                    let p = entry.path();
                    if p.extension().and_then(|e| e.to_str()) == Some("md") {
                        let md_src = fs::read_to_string(&p).unwrap_or_default();
                        let chai_src = md::compile_md_to_chai(&md_src);
                        let stem = p.file_stem().and_then(|s| s.to_str()).unwrap_or("spec");
                        let out_file = dest_path.join(format!("{stem}.chai"));
                        fs::write(&out_file, chai_src).expect("write generated .chai");
                        println!("Compiled {} -> {}", p.display(), out_file.display());
                        count += 1;
                    }
                }
                println!("Sahi hai! Compiled {count} Markdown spec(s) into {dest}/");
            } else {
                let markdown = fs::read_to_string(file).unwrap_or_else(|e| {
                    eprintln!("Error reading {file}: {e}");
                    process::exit(1);
                });
                let chai_src = md::compile_md_to_chai(&markdown);
                if target == "chai" {
                    print!("{chai_src}");
                } else {
                    let tokens = lexer::tokenize(&chai_src).unwrap_or_else(|e| {
                        eprintln!("LexerError: {e}");
                        process::exit(1);
                    });
                    let program = parser::parse(&tokens).unwrap_or_else(|e| {
                        eprintln!("ParseError: {e}");
                        process::exit(1);
                    });
                    match target.as_str() {
                        "swift" => print!("{}", codegen::swift::generate_swift(&program)),
                        "kotlin" => print!("{}", codegen::kotlin::generate_kotlin(&program)),
                        "ir" => print!("{}", ir::format_ir(&ir::lower_and_optimize(&program))),
                        other => {
                            eprintln!("Unknown md target '{other}'. Use: chai, swift, kotlin, ir");
                            process::exit(1);
                        }
                    }
                }
            }
        }
        "compile" => {
            let file = args.get(2).unwrap_or_else(|| {
                eprintln!("Usage: chai compile <file.chai> [-o <binary>]");
                process::exit(1);
            });
            let out = get_flag(&args[2..], &["-o", "--out"]);
            compile_native(file, out);
        }
        "build" => {
            let file = args.get(2).unwrap_or_else(|| {
                eprintln!("Usage: chai build <file.chai> -t <swift|kotlin|ast> [-o <out>]");
                process::exit(1);
            });
            let target = get_flag(&args[2..], &["-t", "--target"]).unwrap_or_else(|| "swift".into());
            let out = get_flag(&args[2..], &["-o", "--out"]);
            let (_, program) = read_chai(file);
            let output = match target.as_str() {
                "swift" | "ios" => codegen::swift::generate_swift(&program),
                "kotlin" | "android" => codegen::kotlin::generate_kotlin(&program),
                "ast" => format!("{:#?}", program),
                other => {
                    eprintln!("Unknown target '{other}'. Use: swift, kotlin, ast");
                    process::exit(1);
                }
            };
            if let Some(out_file) = out {
                fs::write(&out_file, output).expect("Failed to write output file");
                println!("Wrote {target} output to {out_file}");
            } else {
                print!("{output}");
            }
        }
        "init" => {
            let platform = args.get(2).unwrap_or_else(|| {
                eprintln!("Usage: chai init <ios|android> <dir> [file.chai]");
                process::exit(1);
            });
            let dir = args.get(3).unwrap_or_else(|| {
                eprintln!("Usage: chai init <ios|android> <dir> [file.chai]");
                process::exit(1);
            });
            let file = args.get(4).map(String::as_str);
            init_project(platform, dir, file);
        }
        "lsp" => {
            lsp::run_stdio();
        }
        "pkg" => {
            let sub = args.get(2).map(String::as_str).unwrap_or("list");
            let cwd = env::current_dir().unwrap_or_else(|_| PathBuf::from("."));
            match sub {
                "init" => {
                    let default_name = cwd
                        .file_name()
                        .and_then(|s| s.to_str())
                        .unwrap_or("chai-app");
                    let name = args.get(3).map(String::as_str).unwrap_or(default_name);
                    match pkg::init_manifest(&cwd, name) {
                        Ok(path) => println!("Sahi hai! Created {path}"),
                        Err(err) => {
                            eprintln!("PkgError: {err}");
                            process::exit(1);
                        }
                    }
                }
                "list" => match pkg::list_dependencies(&cwd) {
                    Ok(deps) => {
                        if deps.is_empty() {
                            println!("chai.toml mein abhi koi active dependency nahi hai.");
                        } else {
                            println!("Chai Dependencies:");
                            for (k, v) in deps {
                                println!("  - {k} = \"{v}\"");
                            }
                        }
                    }
                    Err(err) => {
                        eprintln!("PkgError: {err}");
                        process::exit(1);
                    }
                },
                "add" => {
                    let name = args.get(3).unwrap_or_else(|| {
                        eprintln!("Usage: chai pkg add <name> [version]");
                        process::exit(1);
                    });
                    let version = args.get(4).map(String::as_str).unwrap_or("0.5.0");
                    match pkg::add_dependency(&cwd, name, version) {
                        Ok(()) => println!("Sahi hai! Added {name} = \"{version}\" to chai.toml"),
                        Err(err) => {
                            eprintln!("PkgError: {err}");
                            process::exit(1);
                        }
                    }
                }
                "install" => match pkg::install_and_lock(&cwd) {
                    Ok((path, count)) => {
                        println!("Sahi hai! Locked {count} dependenc(y/ies) in {path}");
                    }
                    Err(err) => {
                        eprintln!("PkgError: {err}");
                        process::exit(1);
                    }
                },
                other => {
                    eprintln!("Unknown pkg command '{other}'. Use: init, list, add, or install");
                    process::exit(1);
                }
            }
        }
        other => {
            eprintln!("Unknown command '{other}'. Run 'chai help'.");
            process::exit(1);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_core_hinglish_and_emits_swift() {
        let src = r#"
pakka naam: Text = "Aarav"
badlo cups: Int = 2
kaam bill(cups: Int) -> Int {
    wapas cups * 20
}
likho("Namaste \(naam): \(bill(cups: cups))")
"#;
        let tokens = lexer::tokenize(src).unwrap();
        let ast = parser::parse(&tokens).unwrap();
        let swift = codegen::swift::generate_swift(&ast);
        assert!(swift.contains("let naam: String = \"Aarav\""));
        assert!(swift.contains("var cups: Int = 2"));
        assert!(swift.contains("func bill(cups: Int) -> Int"));
        assert!(swift.contains("print(\"Namaste \\(naam): \\(bill(cups: cups))\")"));
    }

    #[test]
    fn parses_arc_defer_guard_and_async() {
        let src = r#"
class Cup {
    pakka naam: Text
    kamzor badlo owner: Person? = khali
}
saath kaam fetch() -> Text {
    aakhir { likho("done") }
    pakkaDekh sahi warna { wapas "" }
    wapas "Masala"
}
"#;
        let tokens = lexer::tokenize(src).unwrap();
        let ast = parser::parse(&tokens).unwrap();
        let swift = codegen::swift::generate_swift(&ast);
        assert!(swift.contains("weak var owner: Person? = nil"));
        assert!(swift.contains("func fetch() async -> String"));
        assert!(swift.contains("defer {"));
        assert!(swift.contains("guard true else {"));
    }

    #[test]
    fn emits_kotlin_compose_from_parda() {
        let src = r#"
parda ChaiCounter {
    badlo cups: Int = 0
    dikhao {
        uparNeeche {
            text("Cups: \(cups)")
            button("Add") { cups = cups + 1 }
        }
    }
}
"#;
        let tokens = lexer::tokenize(src).unwrap();
        let ast = parser::parse(&tokens).unwrap();
        let kt = codegen::kotlin::generate_kotlin(&ast);
        assert!(kt.contains("@Composable"));
        assert!(kt.contains("fun ChaiCounter()"));
        assert!(kt.contains("Column {"));
        assert!(kt.contains("Button(onClick ="));
    }

    #[test]
    fn typechecker_rejects_pakka_reassignment() {
        let src = r#"
pakka x: Int = 10
x = 20
"#;
        let tokens = lexer::tokenize(src).unwrap();
        let ast = parser::parse(&tokens).unwrap();
        let mut tc = typecheck::TypeChecker::new();
        let err = tc.check_program(&ast).unwrap_err();
        assert!(err[0].message.contains("immutable 'pakka'"));
        assert!(err[0].message.contains("Kya aap 'badlo x'"));
    }

    #[test]
    fn ir_folds_constants_and_eliminates_dead_code() {
        let src = r#"
pakka total: Int = 20 * 3 + 5
wapas total
pakka unreachable: Int = 999
"#;
        let tokens = lexer::tokenize(src).unwrap();
        let ast = parser::parse(&tokens).unwrap();
        let module = ir::lower_and_optimize(&ast);
        assert!(module.stats.constants_folded >= 2);
        assert_eq!(module.stats.dead_instrs_removed, 1);
        assert!(matches!(
            &module.instrs[0],
            ir::IrInstr::ConstLet {
                name,
                value: ir::IrConst::Int(65),
                alloc: ir::IrAlloc::Stack
            } if name == "total"
        ));
    }

    #[test]
    fn compiles_markdown_spec_directly_to_chai_and_swift() {
        let md_src = "---\ntitle: Profile Screen\nclassification: ui\n---\n# Profile Screen\n## Fields\n- naam: Text = \"Aarav\"\n- cups: Int = 2\n## Actions\n- Order\n";
        let chai = md::compile_md_to_chai(md_src);
        assert!(chai.contains("parda ProfileScreen"));
        assert!(chai.contains("badlo naam: Text = \"Aarav\""));
        let tokens = lexer::tokenize(&chai).unwrap();
        let ast = parser::parse(&tokens).unwrap();
        let swift = codegen::swift::generate_swift(&ast);
        assert!(swift.contains("struct ProfileScreen: View"));
    }
}
