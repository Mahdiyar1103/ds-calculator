# Data Structures Calculator

An educational web application for a university **Data Structures** course. It does not just print answers: every result comes with the formulas, the substituted values and a step-by-step execution of the algorithm behind it.

The interface is available in **Persian (default, RTL)** and **English (LTR)**. Mathematical expressions are always displayed left-to-right.

## Features

### Array Calculator
- **Number of elements** of a multidimensional array: `N = Π (Ui − Li + 1)`, with the calculation of every dimension shown.
- **Memory address of an element** in **Row-Major** or **Column-Major** order: `LOC = BA + w × Offset`.
  - General formula, formula with your values, every term of the offset (with its multiplier, including the empty product = 1), the final offset and the final address (decimal and hex).
  - The linear *offset* (in elements) and the *address* (in memory) are shown separately.
- All arithmetic uses `BigInt` (no `Number` mixing). Inputs are validated: empty fields, non-integers, upper < lower, index out of range, negative base address, non-positive element size, oversized values and 64-bit address overflow.

### Expression Converter
- Four conversions: **Infix → Postfix**, **Infix → Prefix**, **Postfix → Infix**, **Prefix → Infix**.
- Operators `^ * / % + -` with correct precedence and associativity (`^` is right-to-left, the rest left-to-right).
- Multi-character names, multi-digit and decimal numbers, parentheses (infix) and whitespace. Unary `+`/`-` are rejected with a clear message.
- All algorithms are implemented by hand with a reusable `Stack` (no third-party conversion libraries).
- Step-by-step visualization built from the **real recorded execution**: current token, stack before/after (with top indicator), output, push/pop actions, a translated explanation of *why*, plus Next / Previous / Reset / Show-all controls and a slider.

### Algorithms
| Conversion | Method |
|---|---|
| Infix → Postfix | Shunting Yard |
| Infix → Prefix | Shunting-Yard-style scan with an operator stack and an operand stack; each operator is *reduced* into `op left right` (no character reversal, so `A ^ B ^ C` is correct) |
| Postfix → Infix | Left-to-right scan; pop right operand, then left operand |
| Prefix → Infix | Right-to-left scan; pop left operand, then right operand |

Inner sub-expressions are fully parenthesized; only the outermost pair is removed from the final answer.

## Technology stack
React 18, TypeScript (strict), Vite, Tailwind CSS 3, Lucide React, React Router, Vitest, Vazirmatn font (bundled via `@fontsource`, no external requests). Frontend only: no backend, database, authentication or external APIs.

## Folder structure
```
src/
├── algorithms/
│   ├── array/            elementCount.ts, address.ts, rowMajor.ts, columnMajor.ts, validation.ts
│   └── expression/       stack.ts, tokenizer.ts, validation.ts, operators.ts, stepRecorder.ts,
│                         infixToPostfix.ts, infixToPrefix.ts, postfixToInfix.ts, prefixToInfix.ts, convert.ts
├── components/
│   ├── common/           Button, Input, Select, Card, MathBlock, LanguageSwitcher
│   ├── layout/           Header, MainLayout
│   ├── array/            DimensionInputs, ArrayResult, CalculationSteps
│   └── expression/       ExpressionInput, ConversionSelector, StackVisualizer, StepNavigator,
│                         StepDetails, StepTable, ExpressionResult
├── i18n/                 translations.ts, LanguageContext.tsx, Trans.tsx, errorMessages.ts
├── pages/                HomePage, ArrayCalculatorPage, ExpressionConverterPage
├── types/                array.ts, expression.ts
├── utils/                formatting.ts
├── App.tsx
└── main.tsx
```
Algorithms never import React; components never do the math. Algorithms return language-neutral data (step kinds and parameters, error codes); the UI translates them through `src/i18n/translations.ts`.

## Installation
Requires Node.js 18 or newer.
```bash
npm install
```

## Development commands
```bash
npm run dev         # start the dev server (http://localhost:5173)
npm run typecheck   # TypeScript check only
npm run build       # type-check and create the production build in dist/
npm run preview     # serve the production build locally
```

## Testing
```bash
npm test            # run all unit tests once
npm run test:watch  # watch mode
```
The tests cover element counts (1–3 D, negative and non-zero bounds, huge arrays), row- and column-major addresses (checked against hand-worked examples **and** against a brute-force enumeration of memory), element sizes, large base addresses, validation, all four conversions (precedence, associativity, nested parentheses, repeated `^`, multi-character operands), round trips, step-recording consistency, and a wide range of invalid input.

## Production build
```bash
npm run build
```
The static site is generated in `dist/`.

## Deploying to Vercel
1. Push the project to a Git repository (GitHub, GitLab or Bitbucket).
2. In Vercel choose **Add New → Project** and import the repository.
3. Vercel detects Vite automatically: build command `npm run build`, output directory `dist`.
4. Click **Deploy**.

`vercel.json` rewrites every path to `index.html`, so direct links such as `/array` work after a refresh. With the Vercel CLI: `npx vercel` (preview) or `npx vercel --prod`.

## Notes
- Prefix and postfix expressions must have their operands separated by spaces (`+ A * B C`), because names can have several characters.
- Variable names may contain ASCII letters, digits and underscores and must not start with a digit.
- The language choice is remembered in the browser; Persian is used on the first visit.
