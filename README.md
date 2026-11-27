# TypeScript 論理回路計算機（Logic Circuit Calculator）

Node.js の標準モジュール `node:readline/promises` を用いてコンソール上で対話的に動作する、TypeScript 製の論理回路シミュレーターです。基本論理ゲートの計算、半加算器・全加算器の真理値表出力と個別演算、およびカスタム論理式の真理値表生成に対応しています。

---

## 主な機能

1. **基本論理ゲートの計算**
   - `AND`、`OR`、`NOT`、`NAND`、`NOR`、`XOR`、`XNOR` の 7 種類のゲートをサポート（ビット値 `0` / `1`）。
2. **半加算器（Half Adder）**
   - 2 入力（`A`, `B`）から `Sum` と `Carry` を算出し、全 4 パターンの真理値表を表示後に個別入力を計算します。
3. **全加算器（Full Adder）**
   - 半加算器 2 つと `OR` ゲートを組み合わせて構成。3 入力（`A`, `B`, `Cin`）から `Sum` と `Cout` を算出し、全 8 パターンの真理値表を表示後に個別入力を計算します。
4. **カスタム論理式の真理値表生成**
   - 変数 `A`, `B`, `C` と演算子 `AND`, `OR`, `NOT`, `XOR`、括弧 `(...)` を組み合わせた論理式を評価し、式に含まれる変数に応じた真理値表を自動生成します。

---

## 動作要件

- **Node.js**: v18 以上（`node:readline/promises` 利用のため）
- TypeScript 実行環境（`tsx`、`ts-node`、または `tsc` によるコンパイル実行）

---

## セットアップと実行方法

コードを `index.ts` として保存した場合の例です。

### 1. `tsx` を使う場合（手軽な直接実行）

npx tsx index.ts

2. tsc でコンパイルして実行する場合
npx tsc index.ts --target es2022 --module commonjs --moduleResolution node --strict
node index.js
使い方・操作例
​起動するとコンソールにメニューが表示されます。番号を入力して操作します。
TypeScript 論理回路計算機を起動しました。

--- メニュー ---
1: 基本ゲート計算（AND / OR / NOT / NAND / NOR / XOR / XNOR）
2: 半加算器（Half Adder）の真理値表と計算
3: 全加算器（Full Adder）の真理値表と計算
4: カスタム論理式の真理値表を生成（例: (A AND B) OR NOT C）
0: 終了
番号を選択:
カスタム論理式（メニュー 4）の入力例
​変数: A, B, C（大文字・小文字は自動判別）
​演算子: AND, OR, NOT, XOR
​括弧: (, )
​入力例:
(A AND B) OR (NOT C)
内部構造の概要
要素 役割
Bit / LogicCircuit 0 | 1 のビット型と、可変長ビット入力からビット配列を返す回路関数の型定義
Gates 基本 7 ゲートの純粋関数コレクション
halfAdder / fullAdder 基本ゲートを組み合わせた加算回路
generateInputCombinations / printTruthTable 2^n 通りの入力組み合わせ生成と真理値表の整形出力
evaluateExpression 変数置換と論理演算子変換を行ったうえで式を評価する簡易パーサー
注意点・制限事項
​evaluateExpression は入力文字列を JavaScript の式へ変換して new Function で評価しています。文字種チェック（0, 1, &, |, !, =, 空白、括弧のみ許可）を行っていますが、信頼できない外部入力をそのまま流す用途ではなく、ローカルの対話学習・実験用として設計されています。
​カスタム論理式で使える変数は A, B, C の最大 3 変数です。

<FollowUp label="Want me to add multi-bit ripple-carry adder support to this code?" query="Add multi-bit ripple-carry adder (e.g., 4-bit or 8-bit) support to the TypeScript logic circuit calculator code."/>
