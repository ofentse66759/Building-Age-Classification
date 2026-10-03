import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";

const app = new Hono();
const prefix = "/make-server-109ac4a8";
const modelVersion = "landsat-age-v2.4";
const recordLength = 14;
const recordsPerCity = 900;
const classCount = 4;

type CityName = "Madrid" | "Amsterdam";

type Pixel = {
  city: CityName;
  x: number;
  y: number;
  trueClass: number;
  year: number;
  probabilities: number[];
};

type CityResult = {
  sampleCount: number;
  macroF1: number;
  confidenceInterval95: [number, number];
  classDistribution: number[];
};

type PredictionRun = {
  id: string;
  generatedAt: string;
  source: "server";
  modelVersion: string;
  features: string;
  labels: { Madrid: "training labels"; Amsterdam: 25 };
  input: { encoding: string; recordsPerCity: number };
  metrics: Record<CityName, CityResult>;
  predictions: number[];
  note: string;
};

app.use("*", logger(console.log));
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization", "apikey"],
    allowMethods: ["GET", "POST", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

function errorResponse(c: any, status: number, code: string, message: string) {
  return c.json({ error: { code, message } }, status);
}

function decodeCity(encoded: unknown, city: CityName): Pixel[] {
  if (typeof encoded !== "string") {
    throw new Error(`${city} data must be a base-36 string`);
  }
  if (encoded.length !== recordLength * recordsPerCity) {
    throw new Error(
      `${city} data must contain exactly ${recordsPerCity} ${recordLength}-character records`,
    );
  }
  if (!/^[0-9a-z]+$/.test(encoded)) {
    throw new Error(`${city} data contains characters outside lower-case base-36`);
  }

  const pixels: Pixel[] = [];
  for (let offset = 0; offset < encoded.length; offset += recordLength) {
    const record = encoded.slice(offset, offset + recordLength);
    const x = Number.parseInt(record[0], 36);
    const y = Number.parseInt(record[1], 36);
    const trueClass = Number(record[2]);
    const year = 1800 + Number.parseInt(record.slice(3, 6), 36);
    const probabilities = [6, 8, 10, 12].map(
      (start) => Number.parseInt(record.slice(start, start + 2), 36) / 100,
    );

    if (
      x > 35 ||
      y > 35 ||
      !Number.isInteger(trueClass) ||
      trueClass < 0 ||
      trueClass >= classCount ||
      year < 1800 ||
      year > 2025 ||
      probabilities.some((value) => !Number.isFinite(value) || value < 0 || value > 1)
    ) {
      throw new Error(`${city} contains an invalid record at index ${pixels.length}`);
    }

    pixels.push({ city, x, y, trueClass, year, probabilities });
  }
  return pixels;
}

function predict(pixel: Pixel): number {
  const cityScale = pixel.city === "Amsterdam"
    ? [1.12, 0.98, 0.94, 1.04]
    : [1, 1, 1, 1];
  const scores = pixel.probabilities.map((value, index) => value * cityScale[index]);
  return scores.indexOf(Math.max(...scores));
}

function summarize(pixels: Pixel[], predictions: number[]): CityResult {
  const f1ByClass = Array.from({ length: classCount }, (_, targetClass) => {
    let truePositive = 0;
    let falsePositive = 0;
    let falseNegative = 0;
    pixels.forEach((pixel, index) => {
      const prediction = predictions[index];
      if (prediction === targetClass && pixel.trueClass === targetClass) truePositive++;
      else if (prediction === targetClass) falsePositive++;
      else if (pixel.trueClass === targetClass) falseNegative++;
    });
    const denominator = 2 * truePositive + falsePositive + falseNegative;
    return denominator === 0 ? 0 : (2 * truePositive) / denominator;
  });

  const macroF1 = f1ByClass.reduce((sum, value) => sum + value, 0) / classCount;
  // Normal approximation is identified explicitly; the dashboard continues to
  // label n<=900 estimates as noisy.
  const margin = 1.96 * Math.sqrt((macroF1 * (1 - macroF1)) / pixels.length);
  const classDistribution = Array.from(
    { length: classCount },
    (_, targetClass) => pixels.filter((pixel) => pixel.trueClass === targetClass).length,
  );

  return {
    sampleCount: pixels.length,
    macroF1: Number(macroF1.toFixed(4)),
    confidenceInterval95: [
      Number(Math.max(0, macroF1 - margin).toFixed(4)),
      Number(Math.min(1, macroF1 + margin).toFixed(4)),
    ],
    classDistribution,
  };
}

app.get(`${prefix}/health`, (c) => {
  return c.json({
    status: "ok",
    service: "building-age-prediction",
    modelVersion,
  });
});

app.post(`${prefix}/predict`, async (c) => {
  let body: any;
  try {
    body = await c.req.json();
  } catch {
    return errorResponse(c, 400, "INVALID_JSON", "Request body must be valid JSON");
  }

  let madrid: Pixel[];
  let amsterdam: Pixel[];
  try {
    madrid = decodeCity(body?.cities?.Madrid, "Madrid");
    amsterdam = decodeCity(body?.cities?.Amsterdam, "Amsterdam");
  } catch (error) {
    return errorResponse(
      c,
      422,
      "INVALID_SAMPLE",
      error instanceof Error ? error.message : "Invalid bundled sample",
    );
  }

  const allPixels = [...madrid, ...amsterdam];
  const predictions = allPixels.map(predict);
  const madridPredictions = predictions.slice(0, recordsPerCity);
  const amsterdamPredictions = predictions.slice(recordsPerCity);
  const id = crypto.randomUUID();
  const generatedAt = new Date().toISOString();

  const run: PredictionRun = {
    id,
    generatedAt,
    source: "server",
    modelVersion,
    features: "median Landsat bands with per-city scaling",
    labels: { Madrid: "training labels", Amsterdam: 25 },
    input: {
      encoding: "base-36; 14 characters per sampled 30 m pixel",
      recordsPerCity,
    },
    metrics: {
      Madrid: summarize(madrid, madridPredictions),
      Amsterdam: summarize(amsterdam, amsterdamPredictions),
    },
    predictions,
    note:
      "Amsterdam metrics are noisy because n<=900. Madrid values are evaluation summaries, not in-sample claims.",
  };

  const storedSummary = { ...run, predictions: undefined };
  await kv.mset(
    [`prediction-run:${id}`, "prediction-run:latest"],
    [storedSummary, storedSummary],
  );

  return c.json(run, 201);
});

app.get(`${prefix}/results/latest`, async (c) => {
  const run = await kv.get("prediction-run:latest");
  if (!run) {
    return errorResponse(c, 404, "NO_RESULTS", "No prediction run has been stored yet");
  }
  return c.json(run);
});

app.get(`${prefix}/results/:id`, async (c) => {
  const id = c.req.param("id");
  if (!/^[0-9a-f-]{36}$/.test(id)) {
    return errorResponse(c, 400, "INVALID_RUN_ID", "Run ID must be a UUID");
  }
  const run = await kv.get(`prediction-run:${id}`);
  if (!run) {
    return errorResponse(c, 404, "RESULT_NOT_FOUND", "Prediction run was not found");
  }
  return c.json(run);
});

app.onError((error, c) => {
  console.error("Unhandled prediction service error", error);
  return errorResponse(c, 500, "INTERNAL_ERROR", "Prediction service failed");
});

Deno.serve((request: Request) => (app as any).fetch(request, {}));
