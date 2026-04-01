import path from "node:path";
import os from "node:os";
import fs from "fs-extra";
import sharp from "sharp";

const DEFAULT_TILE_SIZE = 512;
const DEFAULT_LEVELS = [512, 1024, 2048, 4096, 8192];
const DEFAULT_QUALITY = 90;
const DEFAULT_BASE_WIDTH = 2048;

function printUsage() {
  console.log(`
Usage:
  node scripts/generate-tiles.mjs --input <file> --output <dir> [options]

Required:
  --input <file>       Source equirectangular panorama
  --output <dir>       Output scene directory, for example public/tour/p01

Options:
  --tile-size <n>      Tile size in pixels (default: ${DEFAULT_TILE_SIZE})
  --levels <list>      Comma-separated widths, e.g. 512,1024,2048,4096,8192
  --quality <n>        JPEG quality 1-100 (default: ${DEFAULT_QUALITY})
  --base-width <n>     Width of generated base.jpg (default: ${DEFAULT_BASE_WIDTH})
  --flat-root          Also write the highest level tiles into tiles/<col>_<row>.jpg
  --clean              Remove the output directory before generating
  --help               Show this help

Output structure:
  <output>/base.jpg
  <output>/tiles/<col>_<row>.jpg                highest level, optional
  <output>/tiles/<level>/<col>_<row>.jpg        multi-resolution pyramid
`);
}

function parseNumber(value, flagName) {
  const number = Number(value);

  if (!Number.isFinite(number) || number <= 0) {
    throw new Error(`Invalid value for ${flagName}: ${value}`);
  }

  return Math.floor(number);
}

function parseArgs(argv) {
  const options = {
    tileSize: DEFAULT_TILE_SIZE,
    levels: DEFAULT_LEVELS,
    quality: DEFAULT_QUALITY,
    baseWidth: DEFAULT_BASE_WIDTH,
    flatRoot: false,
    clean: false,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    switch (arg) {
      case "--input":
        options.input = argv[index + 1];
        index += 1;
        break;
      case "--output":
        options.output = argv[index + 1];
        index += 1;
        break;
      case "--tile-size":
        options.tileSize = parseNumber(argv[index + 1], "--tile-size");
        index += 1;
        break;
      case "--levels":
        options.levels = argv[index + 1]
          .split(",")
          .map((value) => parseNumber(value.trim(), "--levels"))
          .sort((left, right) => left - right);
        index += 1;
        break;
      case "--quality":
        options.quality = parseNumber(argv[index + 1], "--quality");
        index += 1;
        break;
      case "--base-width":
        options.baseWidth = parseNumber(argv[index + 1], "--base-width");
        index += 1;
        break;
      case "--flat-root":
        options.flatRoot = true;
        break;
      case "--clean":
        options.clean = true;
        break;
      case "--help":
      case "-h":
        options.help = true;
        break;
      default:
        throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return options;
}

async function resolveInputImage(inputPath) {
  const stats = await fs.stat(inputPath);

  if (stats.isFile()) {
    return inputPath;
  }

  if (!stats.isDirectory()) {
    throw new Error(`Input path is neither a file nor a directory: ${inputPath}`);
  }

  const preferredNames = [
    "source.jpg",
    "source.jpeg",
    "source.png",
  ];

  for (const fileName of preferredNames) {
    const candidate = path.join(inputPath, fileName);

    if (await fs.pathExists(candidate)) {
      return candidate;
    }
  }

  const entries = await fs.readdir(inputPath);
  const imageEntry = entries.find((entry) => /\.(jpe?g|png|webp|tiff?)$/i.test(entry));

  if (imageEntry) {
    return path.join(inputPath, imageEntry);
  }

  throw new Error(
    [
      `No input image found inside directory: ${inputPath}`,
      "Pass --input as the original panorama file itself, or place a source image in the directory with a name like source.jpg, panorama.jpg, or input.jpg.",
      "The generator intentionally does not reuse base.jpg automatically because that would upscale a previously downsampled image and keep the result blurry.",
    ].join(" "),
  );
}

function isPathInside(childPath, parentPath) {
  const relativePath = path.relative(parentPath, childPath);

  return relativePath !== "" && !relativePath.startsWith("..") && !path.isAbsolute(relativePath);
}

async function preserveSourceIfNeeded(inputImagePath, outputDir, clean) {
  if (!clean) {
    return { inputImagePath, cleanup: async () => {} };
  }

  if (inputImagePath !== outputDir && !isPathInside(inputImagePath, outputDir)) {
    return { inputImagePath, cleanup: async () => {} };
  }

  const temporaryDir = await fs.mkdtemp(path.join(os.tmpdir(), "rox-tiles-"));
  const preservedInputPath = path.join(temporaryDir, path.basename(inputImagePath));

  await fs.copyFile(inputImagePath, preservedInputPath);

  return {
    inputImagePath: preservedInputPath,
    cleanup: async () => {
      await fs.remove(temporaryDir);
    },
  };
}

async function writeBaseImage(inputPath, outputDir, baseWidth, quality) {
  const baseHeight = Math.round(baseWidth / 2);
  const basePath = path.join(outputDir, "base.jpg");

  await sharp(inputPath)
    .resize(baseWidth, baseHeight, { fit: "fill" })
    .jpeg({ quality })
    .toFile(basePath);
}

async function writeTilesForLevel({
  inputPath,
  tilesDir,
  level,
  tileSize,
  quality,
  flatRoot,
  isHighestLevel,
}) {
  const levelDir = path.join(tilesDir, String(level));
  await fs.ensureDir(levelDir);

  const height = Math.round(level / 2);
  const cols = Math.ceil(level / tileSize);
  const rows = Math.ceil(height / tileSize);
  const resized = sharp(inputPath).resize(level, height, { fit: "fill" });

  console.log(`Processing level ${level} (${cols}x${rows} tiles)`);

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const left = col * tileSize;
      const top = row * tileSize;
      const width = Math.min(tileSize, level - left);
      const tileHeight = Math.min(tileSize, height - top);
      const fileName = `${col}_${row}.jpg`;
      const tileBuffer = await resized
        .clone()
        .extract({ left, top, width, height: tileHeight })
        .jpeg({ quality })
        .toBuffer();

      await fs.writeFile(path.join(levelDir, fileName), tileBuffer);

      if (flatRoot && isHighestLevel) {
        await fs.writeFile(path.join(tilesDir, fileName), tileBuffer);
      }
    }
  }
}

async function generateTiles({
  input,
  output,
  tileSize,
  levels,
  quality,
  baseWidth,
  flatRoot,
  clean,
}) {
  const inputPath = path.resolve(input);
  const outputDir = path.resolve(output);
  const tilesDir = path.join(outputDir, "tiles");

  if (!(await fs.pathExists(inputPath))) {
    throw new Error(`Input file not found: ${inputPath}`);
  }

  const resolvedInputPath = await resolveInputImage(inputPath);
  const { inputImagePath, cleanup } = await preserveSourceIfNeeded(
    resolvedInputPath,
    outputDir,
    clean,
  );

  try {
    if (clean) {
      await fs.remove(outputDir);
    }

    await fs.ensureDir(tilesDir);

    const metadata = await sharp(inputImagePath).metadata();

    if (!metadata.width || !metadata.height) {
      throw new Error("Unable to read input image dimensions.");
    }

    const aspectRatio = metadata.width / metadata.height;

    if (Math.abs(aspectRatio - 2) > 0.02) {
      console.warn(
        `Warning: expected a 2:1 panorama but got ${metadata.width}x${metadata.height}.`,
      );
    }

    const uniqueLevels = [...new Set(levels)].filter((level) => level > 0);

    if (uniqueLevels.length === 0) {
      throw new Error("At least one tile level must be provided.");
    }

    await writeBaseImage(inputImagePath, outputDir, baseWidth, quality);

    const highestLevel = uniqueLevels[uniqueLevels.length - 1];

    for (const level of uniqueLevels) {
      await writeTilesForLevel({
        inputPath: inputImagePath,
        tilesDir,
        level,
        tileSize,
        quality,
        flatRoot,
        isHighestLevel: level === highestLevel,
      });
    }

    console.log(`Done. Output written to ${outputDir}`);
  } finally {
    await cleanup();
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2));

  if (options.help) {
    printUsage();
    return;
  }

  if (!options.input || !options.output) {
    printUsage();
    throw new Error("Both --input and --output are required.");
  }

  await generateTiles(options);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
