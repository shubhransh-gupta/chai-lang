import { tokenize } from './lexer.js';
import { parse } from './parser.js';
import { generateJS } from './codegen/js.js';
import { generateSwift } from './codegen/swift.js';
import { generateKotlin } from './codegen/kotlin.js';
import { generateHTML } from './codegen/html.js';

export function compile(source, target = 'js', options = {}) {
  const tokens = tokenize(source);
  const ast = parse(tokens);

  switch (target) {
    case 'ast':
      return ast;
    case 'js':
    case 'javascript':
    case 'backend':
      return generateJS(ast, options);
    case 'swift':
    case 'ios':
      return generateSwift(ast);
    case 'kotlin':
    case 'android':
      return generateKotlin(ast);
    case 'html':
    case 'web':
      return generateHTML(ast, options.title ?? 'Chai App');
    default:
      throw new Error(`Unknown target '${target}'. Use: js, swift, kotlin, html, backend, ast`);
  }
}

export { tokenize, parse, generateJS, generateSwift, generateKotlin, generateHTML };
