import { TokenType } from './tokens.js';
import { Node } from './ast.js';

export class ParseError extends Error {
  constructor(message, token) {
    const loc = token ? `Line ${token.line}, Col ${token.col}` : 'EOF';
    super(`${loc}: ${message}`);
    this.name = 'ParseError';
    this.token = token;
  }
}

export function parse(tokens) {
  let pos = 0;

  const peek = (offset = 0) => tokens[pos + offset] ?? tokens[tokens.length - 1];
  const check = (type) => peek().type === type;
  const advance = () => tokens[pos++];

  const skipNewlines = () => {
    while (check(TokenType.NEWLINE) || check(TokenType.SEMI)) advance();
  };

  const match = (...types) => {
    if (types.includes(peek().type)) return advance();
    return null;
  };

  const expect = (type, message) => {
    if (check(type)) return advance();
    throw new ParseError(message ?? `Expected ${type}, got ${peek().type} ('${peek().value}')`, peek());
  };

  // --- Type Annotations ---
  function parseTypeAnnotation() {
    let typeName = '';
    if (check(TokenType.LBRACKET)) {
      advance();
      const inner = parseTypeAnnotation();
      if (match(TokenType.COLON)) {
        const val = parseTypeAnnotation();
        expect(TokenType.RBRACKET, 'Expected ] after map type');
        typeName = `[${inner}: ${val}]`;
      } else {
        expect(TokenType.RBRACKET, 'Expected ] after array type');
        typeName = `[${inner}]`;
      }
    } else {
      const tok = expect(TokenType.IDENT, 'Expected type name');
      typeName = tok.value;
      if (match(TokenType.LT)) {
        const args = [parseTypeAnnotation()];
        while (match(TokenType.COMMA)) args.push(parseTypeAnnotation());
        expect(TokenType.GT, 'Expected > after generic type');
        typeName += `<${args.join(', ')}>`;
      }
    }
    if (match(TokenType.QUESTION)) typeName += '?';
    return typeName;
  }

  // --- Top-level Program ---
  function parseProgram() {
    const body = [];
    skipNewlines();
    while (!check(TokenType.EOF)) {
      body.push(parseStatement());
      skipNewlines();
    }
    return Node.Program(body);
  }

  // --- Blocks ---
  function parseBlock() {
    expect(TokenType.LBRACE, 'Expected {');
    const statements = [];
    skipNewlines();
    while (!check(TokenType.RBRACE) && !check(TokenType.EOF)) {
      statements.push(parseStatement());
      skipNewlines();
    }
    expect(TokenType.RBRACE, 'Expected }');
    return Node.Block(statements);
  }

  // --- Statements ---
  function parseStatement() {
    skipNewlines();
    const tok = peek();
    switch (tok.type) {
      case TokenType.PAKKA:
        return parseVarDecl(false, null);
      case TokenType.BADLO:
        return parseVarDecl(true, null);
      case TokenType.KAMZOR: {
        advance();
        const isMut = check(TokenType.BADLO);
        if (!isMut && !check(TokenType.PAKKA)) {
          throw new ParseError('Expected badlo or pakka after kamzor', peek());
        }
        return parseVarDecl(isMut, 'weak');
      }
      case TokenType.BINAMALIK: {
        advance();
        const isMut = check(TokenType.BADLO);
        if (!isMut && !check(TokenType.PAKKA)) {
          throw new ParseError('Expected badlo or pakka after binaMalik', peek());
        }
        return parseVarDecl(isMut, 'unowned');
      }
      case TokenType.SAATH:
        advance();
        if (!check(TokenType.KAAM)) {
          throw new ParseError('Expected kaam after saath', peek());
        }
        return parseFuncDecl(true);
      case TokenType.KAAM:
        return parseFuncDecl(false);
      case TokenType.AAKHIR:
        advance();
        return Node.DeferStmt(parseBlock());
      case TokenType.PAKKADEKH: {
        advance();
        const condition = parseExpr();
        expect(TokenType.WARNA, 'Expected warna after pakkaDekh condition');
        const elseBlock = parseBlock();
        return Node.GuardStmt(condition, elseBlock);
      }
      case TokenType.MODEL:
        return parseModelDecl();
      case TokenType.CLASS:
        return parseClassDecl();
      case TokenType.CHUNAAV:
        return parseEnumDecl();
      case TokenType.NIYAM:
        return parseProtocolDecl();
      case TokenType.PARDA:
        return parsePardaDecl();
      case TokenType.SERVER:
        return parseServerDecl();
      case TokenType.AGAR:
        return parseIfStmt();
      case TokenType.DEKH:
        return parseSwitchStmt();
      case TokenType.HAR:
        return parseForInStmt();
      case TokenType.JABTAK:
        return parseWhileStmt();
      case TokenType.WAPAS:
        return parseReturnStmt();
      case TokenType.ROKO:
        advance();
        return Node.BreakStmt();
      case TokenType.AAGE:
        advance();
        return Node.ContinueStmt();
      case TokenType.KOSHISH:
        return parseTryCatchStmt();
      case TokenType.PHEKO:
        advance();
        return Node.ThrowStmt(parseExpr());
      default: {
        const expr = parseExpr();
        return Node.ExprStmt(expr);
      }
    }
  }

  function parseVarDecl(mutable, ownership = null) {
    advance(); // pakka / badlo
    const name = expect(TokenType.IDENT, 'Expected variable name').value;
    let typeAnnotation = null;
    if (match(TokenType.COLON)) {
      typeAnnotation = parseTypeAnnotation();
    }
    let init = null;
    if (match(TokenType.EQ)) {
      skipNewlines();
      init = parseExpr();
    }
    return Node.VarDecl(mutable, name, typeAnnotation, init, ownership);
  }

  function parseParamList() {
    expect(TokenType.LPAREN, 'Expected (');
    const params = [];
    skipNewlines();
    while (!check(TokenType.RPAREN) && !check(TokenType.EOF)) {
      const name = expect(TokenType.IDENT, 'Expected parameter name').value;
      let typeAnnotation = null;
      if (match(TokenType.COLON)) {
        typeAnnotation = parseTypeAnnotation();
      }
      let defaultValue = null;
      if (match(TokenType.EQ)) {
        defaultValue = parseExpr();
      }
      params.push({ name, typeAnnotation, defaultValue });
      skipNewlines();
      if (!match(TokenType.COMMA)) break;
      skipNewlines();
    }
    expect(TokenType.RPAREN, 'Expected )');
    return params;
  }

  function parseFuncDecl(isAsync) {
    advance(); // kaam
    const name = expect(TokenType.IDENT, 'Expected function name').value;
    const params = parseParamList();
    let returnType = null;
    if (match(TokenType.ARROW)) {
      returnType = parseTypeAnnotation();
    }
    const body = parseBlock();
    return Node.FuncDecl(name, params, returnType, body, isAsync);
  }

  function parseModelDecl() {
    advance(); // model
    const name = expect(TokenType.IDENT, 'Expected model name').value;
    const conformances = [];
    if (match(TokenType.COLON)) {
      conformances.push(expect(TokenType.IDENT, 'Expected protocol name').value);
      while (match(TokenType.COMMA)) {
        conformances.push(expect(TokenType.IDENT, 'Expected protocol name').value);
      }
    }
    expect(TokenType.LBRACE, 'Expected { after model declaration');
    const fields = [];
    const methods = [];
    const inits = [];
    skipNewlines();
    while (!check(TokenType.RBRACE) && !check(TokenType.EOF)) {
      if (check(TokenType.PAKKA)) fields.push(parseVarDecl(false, null));
      else if (check(TokenType.BADLO)) fields.push(parseVarDecl(true, null));
      else if (check(TokenType.KAMZOR)) {
        advance();
        fields.push(parseVarDecl(check(TokenType.BADLO), 'weak'));
      } else if (check(TokenType.BINAMALIK)) {
        advance();
        fields.push(parseVarDecl(check(TokenType.BADLO), 'unowned'));
      } else if (check(TokenType.SAATH)) {
        advance();
        methods.push(parseFuncDecl(true));
      } else if (check(TokenType.KAAM)) methods.push(parseFuncDecl(false));
      else if (check(TokenType.SHURU)) {
        advance();
        const params = parseParamList();
        const body = parseBlock();
        inits.push({ params, body });
      } else {
        throw new ParseError(`Unexpected token in model: ${peek().value}`, peek());
      }
      skipNewlines();
    }
    expect(TokenType.RBRACE, 'Expected } after model body');
    return Node.ModelDecl(name, conformances, fields, methods, inits);
  }

  function parseClassDecl() {
    advance(); // class
    const name = expect(TokenType.IDENT, 'Expected class name').value;
    let superClass = null;
    const conformances = [];
    if (match(TokenType.COLON)) {
      superClass = expect(TokenType.IDENT, 'Expected superclass or protocol name').value;
      while (match(TokenType.COMMA)) {
        conformances.push(expect(TokenType.IDENT, 'Expected protocol name').value);
      }
    }
    expect(TokenType.LBRACE, 'Expected { after class declaration');
    const fields = [];
    const methods = [];
    const inits = [];
    skipNewlines();
    while (!check(TokenType.RBRACE) && !check(TokenType.EOF)) {
      if (check(TokenType.PAKKA)) fields.push(parseVarDecl(false, null));
      else if (check(TokenType.BADLO)) fields.push(parseVarDecl(true, null));
      else if (check(TokenType.KAMZOR)) {
        advance();
        fields.push(parseVarDecl(check(TokenType.BADLO), 'weak'));
      } else if (check(TokenType.BINAMALIK)) {
        advance();
        fields.push(parseVarDecl(check(TokenType.BADLO), 'unowned'));
      } else if (check(TokenType.SAATH)) {
        advance();
        methods.push(parseFuncDecl(true));
      } else if (check(TokenType.KAAM)) methods.push(parseFuncDecl(false));
      else if (check(TokenType.SHURU)) {
        advance();
        const params = parseParamList();
        const body = parseBlock();
        inits.push({ params, body });
      } else {
        throw new ParseError(`Unexpected token in class: ${peek().value}`, peek());
      }
      skipNewlines();
    }
    expect(TokenType.RBRACE, 'Expected } after class body');
    return Node.ClassDecl(name, superClass, conformances, fields, methods, inits);
  }

  function parseEnumDecl() {
    advance(); // chunaav
    const name = expect(TokenType.IDENT, 'Expected enum name').value;
    expect(TokenType.LBRACE, 'Expected { after chunaav declaration');
    const cases = [];
    skipNewlines();
    while (!check(TokenType.RBRACE) && !check(TokenType.EOF)) {
      expect(TokenType.JAB, 'Expected jab in chunaav');
      const caseName = expect(TokenType.IDENT, 'Expected case name').value;
      let rawValue = null;
      if (match(TokenType.EQ)) {
        rawValue = parseExpr();
      }
      cases.push({ name: caseName, rawValue });
      skipNewlines();
    }
    expect(TokenType.RBRACE, 'Expected } after chunaav body');
    return Node.EnumDecl(name, cases);
  }

  function parseProtocolDecl() {
    advance(); // niyam
    const name = expect(TokenType.IDENT, 'Expected niyam name').value;
    expect(TokenType.LBRACE, 'Expected { after niyam declaration');
    const requirements = [];
    skipNewlines();
    while (!check(TokenType.RBRACE) && !check(TokenType.EOF)) {
      expect(TokenType.KAAM, 'Expected kaam signature in niyam');
      const methodName = expect(TokenType.IDENT, 'Expected method name').value;
      const params = parseParamList();
      let returnType = null;
      if (match(TokenType.ARROW)) returnType = parseTypeAnnotation();
      requirements.push({ name: methodName, params, returnType });
      skipNewlines();
    }
    expect(TokenType.RBRACE, 'Expected } after niyam body');
    return Node.ProtocolDecl(name, requirements);
  }

  function parsePardaDecl() {
    advance(); // parda
    const name = expect(TokenType.IDENT, 'Expected screen (parda) name').value;
    expect(TokenType.LBRACE, 'Expected { after parda declaration');
    const stateFields = [];
    let body = null;
    skipNewlines();
    while (!check(TokenType.RBRACE) && !check(TokenType.EOF)) {
      if (check(TokenType.PAKKA)) stateFields.push(parseVarDecl(false));
      else if (check(TokenType.BADLO)) stateFields.push(parseVarDecl(true));
      else if (check(TokenType.DIKHAO)) {
        advance();
        body = parseBlock();
      } else {
        throw new ParseError(`Unexpected token in parda: ${peek().value}`, peek());
      }
      skipNewlines();
    }
    expect(TokenType.RBRACE, 'Expected } after parda body');
    return Node.PardaDecl(name, stateFields, body);
  }

  function parseServerDecl() {
    advance(); // server
    let port = Node.Literal(3000, 'number');
    if (match(TokenType.LPAREN)) {
      port = parseExpr();
      expect(TokenType.RPAREN, 'Expected )');
    }
    expect(TokenType.LBRACE, 'Expected { after server');
    const routes = [];
    skipNewlines();
    while (!check(TokenType.RBRACE) && !check(TokenType.EOF)) {
      expect(TokenType.RASTA, 'Expected rasta inside server');
      const method = expect(TokenType.IDENT, 'Expected HTTP method (GET/POST/etc.)').value.toUpperCase();
      const pathTok = expect(TokenType.STRING, 'Expected route path string');
      let paramName = 'req';
      if (match(TokenType.LPAREN)) {
        paramName = expect(TokenType.IDENT, 'Expected request param name').value;
        expect(TokenType.RPAREN, 'Expected )');
      }
      const body = parseBlock();
      routes.push(Node.RouteDecl(method, pathTok.value, paramName, body));
      skipNewlines();
    }
    expect(TokenType.RBRACE, 'Expected } after server body');
    return Node.ServerDecl(port, routes);
  }

  function parseIfStmt() {
    advance(); // agar
    const condition = parseExpr();
    const consequent = parseBlock();
    let alternate = null;
    skipNewlines();
    if (match(TokenType.WARNA)) {
      skipNewlines();
      if (check(TokenType.AGAR)) {
        alternate = parseIfStmt();
      } else {
        alternate = parseBlock();
      }
    }
    return Node.IfStmt(condition, consequent, alternate);
  }

  function parseSwitchStmt() {
    advance(); // dekh
    const discriminant = parseExpr();
    expect(TokenType.LBRACE, 'Expected { after dekh expression');
    const cases = [];
    let defaultCase = null;
    skipNewlines();
    while (!check(TokenType.RBRACE) && !check(TokenType.EOF)) {
      if (match(TokenType.JAB)) {
        const pattern = parseExpr();
        const body = parseBlock();
        cases.push({ pattern, body });
      } else if (match(TokenType.BAAKI)) {
        defaultCase = parseBlock();
      } else {
        throw new ParseError(`Expected jab or baaki in dekh block`, peek());
      }
      skipNewlines();
    }
    expect(TokenType.RBRACE, 'Expected } after dekh block');
    return Node.SwitchStmt(discriminant, cases, defaultCase);
  }

  function parseForInStmt() {
    advance(); // har
    const item = expect(TokenType.IDENT, 'Expected loop variable name').value;
    expect(TokenType.MEIN, 'Expected mein after loop variable');
    const iterable = parseExpr();
    const body = parseBlock();
    return Node.ForInStmt(item, iterable, body);
  }

  function parseWhileStmt() {
    advance(); // jabtak
    const condition = parseExpr();
    const body = parseBlock();
    return Node.WhileStmt(condition, body);
  }

  function parseReturnStmt() {
    advance(); // wapas
    if (check(TokenType.NEWLINE) || check(TokenType.RBRACE) || check(TokenType.EOF) || check(TokenType.SEMI)) {
      return Node.ReturnStmt(null);
    }
    return Node.ReturnStmt(parseExpr());
  }

  function parseTryCatchStmt() {
    advance(); // koshish
    const tryBlock = parseBlock();
    skipNewlines();
    expect(TokenType.PAKDO, 'Expected pakdo after koshish block');
    let catchParam = 'error';
    if (match(TokenType.LPAREN)) {
      catchParam = expect(TokenType.IDENT, 'Expected error param name').value;
      expect(TokenType.RPAREN, 'Expected )');
    } else if (check(TokenType.IDENT)) {
      catchParam = advance().value;
    }
    const catchBlock = parseBlock();
    return Node.TryCatchStmt(tryBlock, catchParam, catchBlock);
  }

  // --- Expressions (precedence climbing) ---
  function parseExpr() {
    return parseAssignment();
  }

  function parseAssignment() {
    const left = parseNilCoalesce();
    if (check(TokenType.EQ) || check(TokenType.PLUS_EQ) || check(TokenType.MINUS_EQ)) {
      const op = advance().value;
      skipNewlines();
      const value = parseAssignment();
      return Node.AssignExpr(left, op, value);
    }
    return left;
  }

  function parseNilCoalesce() {
    let left = parseOr();
    while (match(TokenType.DOUBLE_QUESTION)) {
      const right = parseOr();
      left = Node.BinaryExpr('??', left, right);
    }
    return left;
  }

  function parseOr() {
    let left = parseAnd();
    while (match(TokenType.YA)) {
      const right = parseAnd();
      left = Node.BinaryExpr('||', left, right);
    }
    return left;
  }

  function parseAnd() {
    let left = parseEquality();
    while (match(TokenType.AUR)) {
      const right = parseEquality();
      left = Node.BinaryExpr('&&', left, right);
    }
    return left;
  }

  function parseEquality() {
    let left = parseComparison();
    while (check(TokenType.EQEQ) || check(TokenType.NEQ)) {
      const op = advance().value;
      const right = parseComparison();
      left = Node.BinaryExpr(op, left, right);
    }
    return left;
  }

  function parseComparison() {
    let left = parseRange();
    while (check(TokenType.LT) || check(TokenType.LTE) || check(TokenType.GT) || check(TokenType.GTE)) {
      const op = advance().value;
      const right = parseRange();
      left = Node.BinaryExpr(op, left, right);
    }
    return left;
  }

  function parseRange() {
    let left = parseTerm();
    if (check(TokenType.DOTDOT) || check(TokenType.DOTDOTDOT)) {
      const inclusive = advance().type === TokenType.DOTDOTDOT;
      const right = parseTerm();
      return Node.RangeExpr(left, right, inclusive);
    }
    return left;
  }

  function parseTerm() {
    let left = parseFactor();
    while (check(TokenType.PLUS) || check(TokenType.MINUS)) {
      const op = advance().value;
      const right = parseFactor();
      left = Node.BinaryExpr(op, left, right);
    }
    return left;
  }

  function parseFactor() {
    let left = parseUnary();
    while (check(TokenType.STAR) || check(TokenType.SLASH) || check(TokenType.PERCENT)) {
      const op = advance().value;
      const right = parseUnary();
      left = Node.BinaryExpr(op, left, right);
    }
    return left;
  }

  function parseUnary() {
    if (check(TokenType.NAHI) || check(TokenType.BANG)) {
      advance();
      return Node.UnaryExpr('!', parseUnary());
    }
    if (check(TokenType.MINUS)) {
      advance();
      return Node.UnaryExpr('-', parseUnary());
    }
    if (check(TokenType.INTEZAR)) {
      advance();
      return Node.AwaitExpr(parseUnary());
    }
    return parsePostfix();
  }

  function parseCallArgs() {
    const args = [];
    skipNewlines();
    while (!check(TokenType.RPAREN) && !check(TokenType.EOF)) {
      // Support Swift-style named arguments: label: expr
      if (check(TokenType.IDENT) && peek(1).type === TokenType.COLON) {
        const label = advance().value;
        advance(); // :
        const value = parseExpr();
        args.push({ label, value });
      } else {
        args.push({ label: null, value: parseExpr() });
      }
      skipNewlines();
      if (!match(TokenType.COMMA)) break;
      skipNewlines();
    }
    expect(TokenType.RPAREN, 'Expected ) after arguments');
    return args;
  }

  function parsePostfix() {
    let expr = parsePrimary();
    while (true) {
      if (match(TokenType.LPAREN)) {
        const args = parseCallArgs();
        let trailingClosure = null;
        if (check(TokenType.LBRACE)) {
          trailingClosure = parseClosure();
        }
        expr = Node.CallExpr(expr, args, trailingClosure);
      } else if (check(TokenType.QUESTION) && peek(1).type === TokenType.DOT) {
        advance(); advance();
        const prop = expect(TokenType.IDENT, 'Expected property name after ?.').value;
        expr = Node.MemberExpr(expr, prop, true);
      } else if (match(TokenType.DOT)) {
        const prop = expect(TokenType.IDENT, 'Expected property name after .').value;
        expr = Node.MemberExpr(expr, prop, false);
      } else if (match(TokenType.LBRACKET)) {
        const index = parseExpr();
        expect(TokenType.RBRACKET, 'Expected ] after index');
        expr = Node.IndexExpr(expr, index);
      } else if (
        check(TokenType.LBRACE) &&
        expr.type === 'Identifier' &&
        [
          'uparNeeche', 'aajuBaju', 'dabba', 'button', 'scroll',
          'container', 'hero', 'navbar', 'tabRow', 'codeWindow',
          'grid', 'card', 'section', 'footer',
          'split', 'zstack', 'modal', 'accordion', 'theme',
        ].includes(expr.name)
      ) {
        const trailingClosure = parseClosure();
        expr = Node.CallExpr(expr, [], trailingClosure);
      } else {
        break;
      }
    }
    return expr;
  }

  function parseClosure() {
    expect(TokenType.LBRACE, 'Expected { for closure');
    let params = [];
    skipNewlines();
    // Optional Swift-style closure header: { x, y -> ... }
    if (check(TokenType.IDENT) && (peek(1).type === TokenType.COMMA || peek(1).type === TokenType.ARROW)) {
      const saved = pos;
      try {
        const candidate = [advance().value];
        while (match(TokenType.COMMA)) {
          candidate.push(expect(TokenType.IDENT, 'Expected param name').value);
        }
        if (match(TokenType.ARROW)) {
          params = candidate;
          skipNewlines();
        } else {
          pos = saved;
        }
      } catch {
        pos = saved;
      }
    }
    const statements = [];
    while (!check(TokenType.RBRACE) && !check(TokenType.EOF)) {
      statements.push(parseStatement());
      skipNewlines();
    }
    expect(TokenType.RBRACE, 'Expected } after closure');
    return Node.ClosureExpr(params, Node.Block(statements));
  }

  function parsePrimary() {
    const tok = peek();
    switch (tok.type) {
      case TokenType.NUMBER:
        advance();
        return Node.Literal(tok.value, 'number');
      case TokenType.STRING:
        advance();
        return Node.Literal(tok.value, 'string');
      case TokenType.INTERP_START:
        return parseInterpString();
      case TokenType.SAHI:
        advance();
        return Node.Literal(true, 'bool');
      case TokenType.GALAT:
        advance();
        return Node.Literal(false, 'bool');
      case TokenType.KHALI:
        advance();
        return Node.Literal(null, 'null');
      case TokenType.KHUD:
        advance();
        return Node.SelfExpr();
      case TokenType.IDENT:
        advance();
        return Node.Identifier(tok.value);
      case TokenType.LPAREN: {
        advance();
        const inner = parseExpr();
        expect(TokenType.RPAREN, 'Expected )');
        return inner;
      }
      case TokenType.LBRACKET:
        return parseArrayOrMapLiteral();
      case TokenType.LBRACE:
        return parseClosure();
      default:
        throw new ParseError(`Unexpected token '${tok.value ?? tok.type}'`, tok);
    }
  }

  function parseInterpString() {
    const parts = [];
    const start = advance(); // INTERP_START
    if (start.value.length > 0) parts.push(Node.Literal(start.value, 'string'));
    while (true) {
      parts.push(parseExpr());
      const next = peek();
      if (next.type === TokenType.INTERP_MID) {
        advance();
        if (next.value.length > 0) parts.push(Node.Literal(next.value, 'string'));
      } else if (next.type === TokenType.INTERP_END) {
        advance();
        if (next.value.length > 0) parts.push(Node.Literal(next.value, 'string'));
        break;
      } else {
        throw new ParseError('Unterminated string interpolation', next);
      }
    }
    return Node.InterpString(parts);
  }

  function parseArrayOrMapLiteral() {
    expect(TokenType.LBRACKET, 'Expected [');
    skipNewlines();
    if (match(TokenType.RBRACKET)) {
      return Node.ArrayLiteral([]);
    }
    // Check for empty map [:]
    if (match(TokenType.COLON)) {
      expect(TokenType.RBRACKET, 'Expected ] after [:]');
      return Node.MapLiteral([]);
    }
    const first = parseExpr();
    if (match(TokenType.COLON)) {
      const firstVal = parseExpr();
      const entries = [{ key: first, value: firstVal }];
      skipNewlines();
      while (match(TokenType.COMMA)) {
        skipNewlines();
        if (check(TokenType.RBRACKET)) break;
        const k = parseExpr();
        expect(TokenType.COLON, 'Expected : in map literal');
        const v = parseExpr();
        entries.push({ key: k, value: v });
        skipNewlines();
      }
      expect(TokenType.RBRACKET, 'Expected ]');
      return Node.MapLiteral(entries);
    }
    const elements = [first];
    skipNewlines();
    while (match(TokenType.COMMA)) {
      skipNewlines();
      if (check(TokenType.RBRACKET)) break;
      elements.push(parseExpr());
      skipNewlines();
    }
    expect(TokenType.RBRACKET, 'Expected ]');
    return Node.ArrayLiteral(elements);
  }

  return parseProgram();
}
