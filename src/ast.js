// AST node constructors for Chai (.chai)

export const Node = {
  Program: (body) => ({ type: 'Program', body }),

  // Declarations
  VarDecl: (mutable, name, typeAnnotation, init, ownership = null) => ({
    type: 'VarDecl',
    mutable,
    name,
    typeAnnotation,
    init,
    ownership, // null | 'weak' | 'unowned' (ARC)
  }),
  FuncDecl: (name, params, returnType, body, isAsync = false) => ({
    type: 'FuncDecl',
    name,
    params,
    returnType,
    body,
    isAsync,
  }),
  ModelDecl: (name, conformances, fields, methods, inits) => ({
    type: 'ModelDecl',
    name,
    conformances,
    fields,
    methods,
    inits,
  }),
  ClassDecl: (name, superClass, conformances, fields, methods, inits) => ({
    type: 'ClassDecl',
    name,
    superClass,
    conformances,
    fields,
    methods,
    inits,
  }),
  EnumDecl: (name, cases) => ({ type: 'EnumDecl', name, cases }),
  ProtocolDecl: (name, requirements) => ({ type: 'ProtocolDecl', name, requirements }),
  PardaDecl: (name, stateFields, body) => ({ type: 'PardaDecl', name, stateFields, body }),
  ServerDecl: (port, routes) => ({ type: 'ServerDecl', port, routes }),
  RouteDecl: (method, path, paramName, body) => ({
    type: 'RouteDecl',
    method,
    path,
    paramName,
    body,
  }),

  // Statements
  Block: (statements) => ({ type: 'Block', statements }),
  DeferStmt: (body) => ({ type: 'DeferStmt', body }),
  GuardStmt: (condition, elseBlock) => ({ type: 'GuardStmt', condition, elseBlock }),
  ReturnStmt: (value) => ({ type: 'ReturnStmt', value }),
  IfStmt: (condition, consequent, alternate) => ({
    type: 'IfStmt',
    condition,
    consequent,
    alternate,
  }),
  SwitchStmt: (discriminant, cases, defaultCase) => ({
    type: 'SwitchStmt',
    discriminant,
    cases,
    defaultCase,
  }),
  ForInStmt: (item, iterable, body) => ({ type: 'ForInStmt', item, iterable, body }),
  WhileStmt: (condition, body) => ({ type: 'WhileStmt', condition, body }),
  BreakStmt: () => ({ type: 'BreakStmt' }),
  ContinueStmt: () => ({ type: 'ContinueStmt' }),
  TryCatchStmt: (tryBlock, catchParam, catchBlock) => ({
    type: 'TryCatchStmt',
    tryBlock,
    catchParam,
    catchBlock,
  }),
  ThrowStmt: (value) => ({ type: 'ThrowStmt', value }),
  ExprStmt: (expr) => ({ type: 'ExprStmt', expr }),

  // Expressions
  AssignExpr: (target, op, value) => ({ type: 'AssignExpr', target, op, value }),
  BinaryExpr: (op, left, right) => ({ type: 'BinaryExpr', op, left, right }),
  UnaryExpr: (op, operand) => ({ type: 'UnaryExpr', op, operand }),
  AwaitExpr: (expr) => ({ type: 'AwaitExpr', expr }),
  CallExpr: (callee, args, trailingClosure = null) => ({
    type: 'CallExpr',
    callee,
    args,
    trailingClosure,
  }),
  MemberExpr: (object, property, optional = false) => ({
    type: 'MemberExpr',
    object,
    property,
    optional,
  }),
  IndexExpr: (object, index) => ({ type: 'IndexExpr', object, index }),
  RangeExpr: (start, end, inclusive) => ({ type: 'RangeExpr', start, end, inclusive }),
  ClosureExpr: (params, body) => ({ type: 'ClosureExpr', params, body }),
  ArrayLiteral: (elements) => ({ type: 'ArrayLiteral', elements }),
  MapLiteral: (entries) => ({ type: 'MapLiteral', entries }),
  InterpString: (parts) => ({ type: 'InterpString', parts }),
  Identifier: (name) => ({ type: 'Identifier', name }),
  SelfExpr: () => ({ type: 'SelfExpr' }),
  Literal: (value, kind) => ({ type: 'Literal', value, kind }),
};
