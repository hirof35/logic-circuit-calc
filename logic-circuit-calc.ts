import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

// ビット型（0 または 1）
type Bit = 0 | 1;

// 論理回路・ゲートの関数型（入力ビット配列を受け取り、出力ビット配列を返す）
type LogicCircuit = (...inputs: Bit[]) => Bit[];

// --- 基本論理ゲート ---
const Gates = {
  AND: (a: Bit, b: Bit): Bit => (a === 1 && b === 1 ? 1 : 0),
  OR: (a: Bit, b: Bit): Bit => (a === 1 || b === 1 ? 1 : 0),
  NOT: (a: Bit): Bit => (a === 1 ? 0 : 1),
  NAND: (a: Bit, b: Bit): Bit => (a === 1 && b === 1 ? 0 : 1),
  NOR: (a: Bit, b: Bit): Bit => (a === 1 || b === 1 ? 0 : 1),
  XOR: (a: Bit, b: Bit): Bit => (a !== b ? 1 : 0),
  XNOR: (a: Bit, b: Bit): Bit => (a === b ? 1 : 0),
};

// --- 複合回路の例 ---

// 半加算器（入力: A, B -> 出力: [Sum, Carry]）
const halfAdder: LogicCircuit = (a = 0, b = 0) => {
  const sum = Gates.XOR(a, b);
  const carry = Gates.AND(a, b);
  return [sum, carry];
};

// 全加算器（入力: A, B, Cin -> 出力: [Sum, Cout]）
const fullAdder: LogicCircuit = (a = 0, b = 0, cin = 0) => {
  const [sum1, carry1] = halfAdder(a, b);
  const [sum, carry2] = halfAdder(sum1, cin);
  const cout = Gates.OR(carry1, carry2);
  return [sum, cout];
};

// --- ユーティリティ：全入力パターンの生成 ---
function generateInputCombinations(numInputs: number): Bit[][] {
  const rows = 1 << numInputs; // 2^n
  const table: Bit[][] = [];
  for (let i = 0; i < rows; i++) {
    const row: Bit[] = [];
    for (let bitPos = numInputs - 1; bitPos >= 0; bitPos--) {
      row.push(((i >> bitPos) & 1) as Bit);
    }
    table.push(row);
  }
  return table;
}

// --- 真理値表の出力 ---
function printTruthTable(
  title: string,
  inputNames: string[],
  outputNames: string[],
  circuit: LogicCircuit
): void {
  console.log(`\n=== ${title} 真理値表 ===`);
  const header = [...inputNames, "|", ...outputNames].join("  ");
  console.log(header);
  console.log("-".repeat(header.length));

  const combinations = generateInputCombinations(inputNames.length);
  for (const inputs of combinations) {
    const outputs = circuit(...inputs);
    const line = [...inputs, "|", ...outputs].join("  ");
    console.log(line);
  }
}

// --- 論理式パーサー（簡易版: AND, OR, NOT, XOR, 括弧に対応） ---
// 例: "(A AND B) OR (NOT C)"
function evaluateExpression(expr: string, vars: Record<string, Bit>): Bit {
  // 変数名を 0 / 1 に置換
  let jsExpr = expr.toUpperCase();
  for (const [key, val] of Object.entries(vars)) {
    const regex = new RegExp(`\\b${key.toUpperCase()}\\b`, "g");
    jsExpr = jsExpr.replace(regex, String(val));
  }

  // 論理演算子をJSのビット演算・論理演算に変換
  jsExpr = jsExpr
    .replace(/\bNOT\b/g, "!")
    .replace(/\bAND\b/g, "&&")
    .replace(/\bXOR\b/g, "!==")
    .replace(/\bOR\b/g, "||");

  // 許可された文字のみかチェック（安全性確保）
  if (!/^[01&|!=\s()]+$/.test(jsExpr)) {
    throw new Error("不正な文字が含まれています。使用可能: A, B, C, AND, OR, NOT, XOR, (, )");
  }

  // boolean -> 0 | 1 に変換して評価
  const fn = new Function(`return Boolean(${jsExpr}) ? 1 : 0;`);
  return fn() as Bit;
}

function parseBitList(raw: string): Bit[] {
  return raw
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((token) => {
      if (token === "0" || token === "1") {
        return Number(token) as Bit;
      }
      throw new Error(`無効なビット値 "${token}"（0 または 1 を入力してください）`);
    });
}

// --- コンソール対話メニュー ---
async function main() {
  const rl = readline.createInterface({ input, output });

  console.log("TypeScript 論理回路計算機を起動しました。");

  while (true) {
    console.log("\n--- メニュー ---");
    console.log("1: 基本ゲート計算（AND / OR / NOT / NAND / NOR / XOR / XNOR）");
    console.log("2: 半加算器（Half Adder）の真理値表と計算");
    console.log("3: 全加算器（Full Adder）の真理値表と計算");
    console.log("4: カスタム論理式の真理値表を生成（例: (A AND B) OR NOT C）");
    console.log("0: 終了");

    const choice = (await rl.question("番号を選択: ")).trim();

    try {
      if (choice === "0") {
        console.log("終了します。");
        break;
      }

      if (choice === "1") {
        const gateName = (
          await rl.question("ゲート名を入力 (AND, OR, NOT, NAND, NOR, XOR, XNOR): ")
        )
          .trim()
          .toUpperCase() as keyof typeof Gates;

        if (!(gateName in Gates)) {
          console.log("未対応のゲート名です。");
          continue;
        }

        if (gateName === "NOT") {
          const [a] = parseBitList(await rl.question("入力 A (0 または 1): "));
          console.log(`出力: ${Gates.NOT(a)}`);
        } else {
          const [a, b] = parseBitList(
            await rl.question("入力 A B を空白区切りで入力 (例: 1 0): ")
          );
          if (a === undefined || b === undefined) {
            console.log("2つの入力（例: 1 0）が必要です。");
            continue;
          }
          console.log(`出力: ${Gates[gateName](a, b)}`);
        }
      } else if (choice === "2") {
        printTruthTable("半加算器 (Half Adder)", ["A", "B"], ["Sum", "Carry"], halfAdder);
        const [a, b] = parseBitList(
          await rl.question("\n個別計算 - 入力 A B (例: 1 1): ")
        );
        const [sum, carry] = halfAdder(a ?? 0, b ?? 0);
        console.log(`結果 -> Sum: ${sum}, Carry: ${carry}`);
      } else if (choice === "3") {
        printTruthTable(
          "全加算器 (Full Adder)",
          ["A", "B", "Cin"],
          ["Sum", "Cout"],
          fullAdder
        );
        const [a, b, cin] = parseBitList(
          await rl.question("\n個別計算 - 入力 A B Cin (例: 1 1 0): ")
        );
        const [sum, cout] = fullAdder(a ?? 0, b ?? 0, cin ?? 0);
        console.log(`結果 -> Sum: ${sum}, Cout: ${cout}`);
      } else if (choice === "4") {
        const expr = await rl.question(
          "論理式を入力（変数 A, B, C / 演算子 AND, OR, NOT, XOR）: "
        );
        const varNames = ["A", "B", "C"].filter((v) =>
          new RegExp(`\\b${v}\\b`, "i").test(expr)
        );

        if (varNames.length === 0) {
          console.log("変数 A, B, C のいずれかを少なくとも1つ含めてください。");
          continue;
        }

        const customCircuit: LogicCircuit = (...bits: Bit[]) => {
          const env: Record<string, Bit> = {};
          varNames.forEach((name, idx) => {
            env[name] = bits[idx] ?? 0;
          });
          return [evaluateExpression(expr, env)];
        };

        printTruthTable(`式: ${expr}`, varNames, ["Out"], customCircuit);
      } else {
        console.log("0〜4 の番号を入力してください。");
      }
    } catch (err) {
      console.error("エラー:", err instanceof Error ? err.message : err);
    }
  }

  rl.close();
}

main();
