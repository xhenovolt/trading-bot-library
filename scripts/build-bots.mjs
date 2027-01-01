// Writes the Deriv Bot XML files in bots/ from the definitions below.
// Run: npm run build:bots
import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const escape = (v) =>
  String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Each bot gets its own id counter and variable list, so the output is the same every run.
function builder() {
  const variables = new Map();
  let count = 0;
  const id = (kind) => `${kind}_${++count}`;
  const varId = (name) => {
    if (!variables.has(name)) variables.set(name, `var_${variables.size + 1}`);
    return variables.get(name);
  };

  const block = (type, inner = "", attrs = "") => `<block type="${type}" id="${id("b")}"${attrs}>${inner}</block>`;
  const field = (name, value) => `<field name="${name}">${escape(value)}</field>`;
  const varField = (name) => `<field name="VAR" id="${varId(name)}" variabletype="">${escape(name)}</field>`;
  const value = (name, inner) => `<value name="${name}">${inner}</value>`;
  const statement = (name, blocks) => `<statement name="${name}">${stack(blocks)}</statement>`;
  // Blocks in a stack are nested: each holds the one below it in <next>.
  const stack = (blocks) =>
    blocks.reduceRight((below, b) => (below ? b.replace(/<\/block>$/, `<next>${below}</next></block>`) : b), "");

  const num = (n) => block("math_number", field("NUM", n));
  const get = (name) => block("variables_get", varField(name));
  const set = (name, v) => block("variables_set", varField(name) + value("VALUE", v));
  const math = (a, op, b) => block("math_arithmetic", field("OP", op) + value("A", a) + value("B", b));
  const compare = (a, op, b) => block("logic_compare", field("OP", op) + value("A", a) + value("B", b));
  const round = (v) => block("math_round", field("OP", "ROUND") + value("NUM", v));
  // Rounded to `places` decimals, so tiny calculation errors never decide a limit.
  const tidy = (v, places = 8) => math(round(math(v, "MULTIPLY", num(10 ** places))), "DIVIDE", num(10 ** places));
  const notify = (kind, text) =>
    block(
      "notify",
      field("NOTIFICATION_TYPE", kind) + field("NOTIFICATION_SOUND", "silent") +
        value("MESSAGE", block("text", field("TEXT", text))),
    );
  // branches: [[condition, blocks], ...], otherwise: blocks
  const when = (branches, otherwise) => {
    const attrs = [
      branches.length > 1 ? ` elseif="${branches.length - 1}"` : "",
      otherwise ? ' else="1"' : "",
    ].join("");
    return block(
      "controls_if",
      (attrs ? `<mutation${attrs}></mutation>` : "") +
        branches.map(([cond, blocks], i) => value(`IF${i}`, cond) + statement(`DO${i}`, blocks)).join("") +
        (otherwise ? statement("ELSE", otherwise) : ""),
    );
  };

  const fixed = ' deletable="false" movable="false"';
  const definition = ({ symbol, category, tradeType, contract, setup, stake, prediction }) => {
    const options = [
      block("trade_definition_market", field("MARKET_LIST", "synthetic_index") + field("SUBMARKET_LIST", "random_index") + field("SYMBOL_LIST", symbol), fixed),
      block("trade_definition_tradetype", field("TRADETYPECAT_LIST", category) + field("TRADETYPE_LIST", tradeType), fixed),
      block("trade_definition_contracttype", field("TYPE_LIST", contract), fixed),
      block("trade_definition_candleinterval", field("CANDLEINTERVAL_LIST", 60), fixed),
      block("trade_definition_restartbuysell", field("TIME_MACHINE_ENABLED", "FALSE"), fixed),
      block("trade_definition_restartonerror", field("RESTARTONERROR", "TRUE"), fixed),
    ];
    const hasPrediction = prediction !== undefined;
    const trade = block(
      "trade_definition_tradeoptions",
      `<mutation has_first_barrier="false" has_second_barrier="false" has_prediction="${hasPrediction}"></mutation>` +
        field("DURATIONTYPE_LIST", "t") + value("DURATION", num(1)) + value("AMOUNT", stake) +
        (hasPrediction ? value("PREDICTION", typeof prediction === "number" ? num(prediction) : prediction) : ""),
    );
    return block(
      "trade_definition",
      statement("TRADE_OPTIONS", options) + statement("INITIALIZATION", setup) + statement("SUBMARKET", [trade]),
      ' deletable="false" x="0" y="0"',
    );
  };

  const document = (roots) =>
    '<xml xmlns="https://developers.google.com/blockly/xml" is_dbot="true" collection="false">\n<variables>' +
    [...variables].map(([name, vid]) => `<variable id="${vid}">${escape(name)}</variable>`).join("") +
    `</variables>\n${roots.join("\n")}\n</xml>\n`;

  return { block, field, statement, num, get, set, math, compare, tidy, notify, when, definition, document };
}

// Lowers the stake if it was typed in above one of the limits.
const limitStake = (b, limit) =>
  b.when([[b.compare(b.get("Stake"), "GT", b.get(limit)), [
    b.set("Stake", b.get(limit)),
    b.notify("warn", `Stake was above the ${limit.toLowerCase()}, so it was lowered.`),
  ]]]);

const countTrade = (b) => [
  b.set("Profit this run", b.tidy(b.math(b.get("Profit this run"), "ADD", b.block("read_details", b.field("DETAIL_INDEX", 4))))),
  b.set("Trades this run", b.math(b.get("Trades this run"), "ADD", b.num(1))),
];

// Stops BEFORE a trade that could take the run past the stop loss, so the stop
// loss is a true limit, not one trade late.
const stopOrTradeAgain = (b, nextStake) =>
  b.when(
    [
      [b.compare(b.get("Profit this run"), "GTE", b.get("Take profit")),
        [b.notify("success", "Stopped: take profit reached.")]],
      [b.compare(b.tidy(b.math(b.get("Profit this run"), "ADD", b.get("Stop loss"))), "LT", b.get(nextStake)),
        [b.notify("error", "Stopped: another loss would go past your stop loss.")]],
      [b.compare(b.get("Trades this run"), "GTE", b.get("Maximum trades")),
        [b.notify("info", "Stopped: maximum number of trades reached.")]],
    ],
    [b.block("trade_again")],
  );

const beforePurchase = (b, contract) =>
  b.block(
    "before_purchase",
    b.statement("BEFOREPURCHASE_STACK", [b.block("purchase", b.field("PURCHASE_LIST", contract))]),
    ' deletable="false" x="0" y="1100"',
  );

const afterPurchase = (b, blocks) =>
  b.block("after_purchase", b.statement("AFTERPURCHASE_STACK", blocks), ' x="900" y="0"');

// Same stake on every trade.
export function fixedStake({ symbol, category, tradeType, contract, prediction }) {
  const b = builder();
  const { num, get, set } = b;
  return b.document([
    b.definition({
      symbol, category, tradeType, contract, prediction,
      stake: get("Stake"),
      setup: [
        set("Stake", num(1)),
        set("Take profit", num(5)),
        set("Stop loss", num(10)),
        set("Maximum stake", num(5)),
        set("Maximum trades", num(100)),
        set("Profit this run", num(0)),
        set("Trades this run", num(0)),
        limitStake(b, "Maximum stake"),
        limitStake(b, "Stop loss"),
      ],
    }),
    beforePurchase(b, contract),
    afterPurchase(b, [...countTrade(b), stopOrTradeAgain(b, "Stake")]),
  ]);
}

// Over 1 normally. After a loss it tries Over 4 with a stake sized to win the
// loss back, for a limited number of bets, then accepts the loss.
export function cappedRecovery({ symbol }) {
  const b = builder();
  const { num, get, set, math, compare, notify, when } = b;
  const reset = () => [
    set("Recovery bets used", num(0)),
    set("Amount to recover", num(0)),
    set("Next stake", get("Stake")),
    set("Prediction", num(1)),
  ];
  return b.document([
    b.definition({
      symbol, category: "digits", tradeType: "overunder", contract: "DIGITOVER",
      prediction: get("Prediction"),
      stake: get("Next stake"),
      setup: [
        set("Stake", num(1)),
        set("Take profit", num(5)),
        set("Stop loss", num(20)),
        set("Maximum stake", num(5)),
        set("Maximum trades", num(100)),
        set("Maximum recovery bets", num(3)),
        set("Recovery factor", num(1.1)),
        set("Profit this run", num(0)),
        set("Trades this run", num(0)),
        limitStake(b, "Maximum stake"),
        limitStake(b, "Stop loss"),
        ...reset(),
      ],
    }),
    beforePurchase(b, "DIGITOVER"),
    afterPurchase(b, [
      ...countTrade(b),
      when(
        [
          [b.block("contract_check_result", b.field("CHECK_RESULT", "win")), reset()],
          [compare(get("Recovery bets used"), "GTE", get("Maximum recovery bets")),
            [...reset(), notify("warn", "Recovery limit reached. Loss accepted, back to the starting stake.")]],
        ],
        [
          set("Recovery bets used", math(get("Recovery bets used"), "ADD", num(1))),
          set("Amount to recover", b.tidy(math(get("Amount to recover"), "ADD", get("Next stake")))),
          set("Prediction", num(4)),
          // 2 decimals, because that is what the trade itself is rounded to.
          set("Next stake", b.tidy(math(get("Amount to recover"), "MULTIPLY", get("Recovery factor")), 2)),
          when([[compare(get("Next stake"), "GT", get("Maximum stake")), [set("Next stake", get("Maximum stake"))]]]),
        ],
      ),
      stopOrTradeAgain(b, "Next stake"),
    ]),
  ]);
}

export const files = {
  "fixed-stake-over.xml": () =>
    fixedStake({ symbol: "1HZ25V", category: "digits", tradeType: "overunder", contract: "DIGITOVER", prediction: 1 }),
  "even-odd.xml": () =>
    fixedStake({ symbol: "1HZ25V", category: "digits", tradeType: "evenodd", contract: "DIGITEVEN" }),
  "capped-recovery.xml": () => cappedRecovery({ symbol: "1HZ25V" }),
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = new URL("../bots/", import.meta.url);
  mkdirSync(dir, { recursive: true });
  for (const [name, make] of Object.entries(files)) {
    writeFileSync(new URL(name, dir), make());
    console.log(`bots/${name}`);
  }
}
