# Chai Language Guide (`.chai` — Hinglish Cheat Sheet)

Chai uses **everyday Hinglish** with **Swift-class performance and semantics**: compiled native binaries, **ARC**, **GCD**, **Concurrency**, **Optionals**, and **Declarative UI**.

## Keywords

| Chai (Hinglish) | Swift | Kotlin | JavaScript | Meaning |
| --- | --- | --- | --- | --- |
| `pakka` | `let` | `val` | `const` | Immutable constant |
| `badlo` | `var` | `var` | `let` | Mutable variable |
| `kamzor` | `weak` | — | — | ARC weak reference |
| `binaMalik` | `unowned` | — | — | ARC unowned reference |
| `kaam` | `func` | `fun` | `function` | Function |
| `saath kaam` | `async func` | `suspend fun` | `async function` | Async function |
| `intezar` | `await` | — | `await` | Await async work |
| `wapas` | `return` | `return` | `return` | Return value |
| `aakhir` | `defer` | `run` (scope) | IIFE | Cleanup before scope exit |
| `pakkaDekh` | `guard` | `if (!)` | `if (!)` | Early-exit safety check |
| `agar` / `warna` | `if` / `else` | `if` / `else` | `if` / `else` | Conditional |
| `aur` / `ya` / `nahi` | `&&` / `\|\|` / `!` | `&&` / `\|\|` / `!` | `&&` / `\|\|` / `!` | Logical operators |
| `dekh` / `jab` / `baaki` | `switch` / `case` / `default` | `when` / `else` | `switch` / `case` / `default` | Switch |
| `har x mein list` | `for x in list` | `for (x in list)` | `for (const x of list)` | Loop |
| `jabtak` | `while` | `while` | `while` | While loop |
| `roko` / `aage` | `break` / `continue` | `break` / `continue` | `break` / `continue` | Loop control |
| `sahi` / `galat` / `khali` | `true` / `false` / `nil` | `true` / `false` / `null` | `true` / `false` / `null` | Literals |
| `likho(...)` | `print(...)` | `println(...)` | `console.log(...)` | Output |
| `model` | `struct` | `data class` | factory fn | Value type |
| `class` | `class` | `class` | `class` | Reference type (ARC) |
| `chunaav` | `enum` | `enum class` | frozen obj | Enum |
| `niyam` | `protocol` | `interface` | contract | Protocol / Interface |
| `khud` | `self` | `this` | `__self` | Self reference |
| `shuru` | `init` | `constructor` | `constructor` | Initializer |
| `koshish` / `pakdo` / `pheko` | `do` / `catch` / `throw` | `try` / `catch` / `throw` | `try` / `catch` / `throw` | Error handling |
| `parda` / `dikhao` | `struct: View` / `body` | `@Composable fun` | DOM renderer | Declarative UI screen |
| `uparNeeche` / `aajuBaju` | `VStack` / `HStack` | `Column` / `Row` | flex col / row | Layout stacks |
| `server` / `rasta` | — | — | `node:http` | Backend HTTP routes |
