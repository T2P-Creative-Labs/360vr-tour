import path from "node:path";
import { spawn } from "node:child_process";

const DEFAULT_ROOT_DIR = "public/tour";
const DEFAULT_BASE_WIDTH = 2048;
const DEFAULT_QUALITY = 90;

function printUsage() {
  console.log(`
Usage:
  npm run generate:tiles:range -- --start <n> --end <n> [options]
  npm run generate:tiles:range -- <start> <end> [options]

Required:
  --start <n>         Start node number, e.g. 1 for p01
  --end <n>           End node number, e.g. 7 for p07

Options:
  --root <dir>        Tour root directory (default: ${DEFAULT_ROOT_DIR})
  --tile-size <n>     Tile size passed through to generate-tiles.mjs
  --levels <list>     Comma-separated widths, e.g. 512,1024,2048,4096,8192
  --quality <n>       JPEG quality (default: ${DEFAULT_QUALITY})
  --base-width <n>    Width of generated base.jpg (default: ${DEFAULT_BASE_WIDTH})
  --no-flat-root      Do not mirror highest level tiles into tiles/<col>_<row>.jpg
  --no-clean          Do not remove each output directory before generating
  --help              Show this help

Examples:
  npm run generate:tiles:range -- --start 1 --end 7
  npm run generate:tiles:range -- 1 7 --quality 85
`);
}

function parsePositiveInteger(value, label) {
  const number = Number(value);

  if (!Number.isInteger(number) || number <= 0) {
    throw new Error(`Invalid value for ${label}: ${value}`);
  }

  return number;
}

function toNodeId(number) {
  return `p${String(number).padStart(2, "0")}`;
}

function parseArgs(argv) {
  const options = {
    root: DEFAULT_ROOT_DIR,
    baseWidth: DEFAULT_BASE_WIDTH,
    quality: DEFAULT_QUALITY,
    flatRoot: true,
    clean: true,
  };
  const positionals = [];

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    switch (arg) {
      case "--start":
        options.start = parsePositiveInteger(argv[index + 1], "--start");
        index += 1;
        break;
      case "--end":
        options.end = parsePositiveInteger(argv[index + 1], "--end");
        index += 1;
        break;
      case "--root":
        options.root = argv[index + 1];
        index += 1;
        break;
      case "--tile-size":
        options.tileSize = parsePositiveInteger(argv[index + 1], "--tile-size");
        index += 1;
        break;
      case "--levels":
        options.levels = argv[index + 1];
        index += 1;
        break;
      case "--quality":
        options.quality = parsePositiveInteger(argv[index + 1], "--quality");
        index += 1;
        break;
      case "--base-width":
        options.baseWidth = parsePositiveInteger(argv[index + 1], "--base-width");
        index += 1;
        break;
      case "--no-flat-root":
        options.flatRoot = false;
        break;
      case "--no-clean":
        options.clean = false;
        break;
      case "--help":
      case "-h":
        options.help = true;
        break;
      default:
        if (arg.startsWith("-")) {
          throw new Error(`Unknown argument: ${arg}`);
        }

        positionals.push(arg);
        break;
    }
  }

  if (positionals[0] && options.start === undefined) {
    options.start = parsePositiveInteger(positionals[0], "start");
  }

  if (positionals[1] && options.end === undefined) {
    options.end = parsePositiveInteger(positionals[1], "end");
  }

  return options;
}

function buildGenerateArgs(options, nodeId) {
  const sceneDir = path.join(options.root, nodeId);
  const args = [
    "scripts/generate-tiles.mjs",
    "--input",
    path.join(sceneDir, "source.jpg"),
    "--output",
    sceneDir,
    "--base-width",
    String(options.baseWidth),
    "--quality",
    String(options.quality),
  ];

  if (options.tileSize) {
    args.push("--tile-size", String(options.tileSize));
  }

  if (options.levels) {
    args.push("--levels", options.levels);
  }

  if (options.flatRoot) {
    args.push("--flat-root");
  }

  if (options.clean) {
    args.push("--clean");
  }

  return args;
}

function runGenerateTiles(options, nodeId) {
  const args = buildGenerateArgs(options, nodeId);

  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, {
      stdio: "inherit",
      cwd: process.cwd(),
    });

    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(`Tile generation failed for ${nodeId} with exit code ${code ?? "unknown"}.`));
    });
  });
}

async function main() {
  const options = parseArgs(process.argv.slice(2));

  if (options.help) {
    printUsage();
    return;
  }

  if (options.start === undefined || options.end === undefined) {
    printUsage();
    throw new Error("Both start and end node numbers are required.");
  }

  if (options.start > options.end) {
    throw new Error(`Start node must be less than or equal to end node: ${options.start} > ${options.end}`);
  }

  for (let current = options.start; current <= options.end; current += 1) {
    const nodeId = toNodeId(current);

    console.log(`\n=== Generating tiles for ${nodeId} ===`);
    await runGenerateTiles(options, nodeId);
  }

  console.log(`\nDone. Generated tiles for nodes ${toNodeId(options.start)} to ${toNodeId(options.end)}.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
