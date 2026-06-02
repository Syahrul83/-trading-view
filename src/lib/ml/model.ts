import * as tf from "@tensorflow/tfjs";

let model: tf.LayersModel | null = null;

export function createModel(): tf.LayersModel {
  const m = tf.sequential();

  m.add(
    tf.layers.dense({
      units: 32,
      activation: "relu",
      inputShape: [10],
    })
  );

  m.add(tf.layers.dropout({ rate: 0.2 }));

  m.add(
    tf.layers.dense({
      units: 16,
      activation: "relu",
    })
  );

  m.add(
    tf.layers.dense({
      units: 1,
      activation: "sigmoid",
    })
  );

  m.compile({
    optimizer: tf.train.adam(0.001),
    loss: "binaryCrossentropy",
    metrics: ["accuracy"],
  });

  return m;
}

export async function getModel(): Promise<tf.LayersModel> {
  if (!model) {
    model = createModel();
  }
  return model;
}

export async function predict(features: number[]): Promise<number> {
  const m = await getModel();
  const input = tf.tensor2d([features]);
  const prediction = m.predict(input) as tf.Tensor;
  const value = (await prediction.data())[0];
  input.dispose();
  prediction.dispose();
  return value;
}

export async function train(
  features: number[][],
  labels: number[],
  epochs = 50
): Promise<tf.History> {
  const m = await getModel();
  const xs = tf.tensor2d(features);
  const ys = tf.tensor2d(labels, [labels.length, 1]);

  const history = await m.fit(xs, ys, {
    epochs,
    batchSize: 32,
    validationSplit: 0.2,
    shuffle: true,
    callbacks: {
      onEpochEnd: (epoch, logs) => {
        if (epoch % 10 === 0) {
          console.log(
            `Epoch ${epoch}: loss=${logs?.loss?.toFixed(4)}, accuracy=${logs?.acc?.toFixed(4)}`
          );
        }
      },
    },
  });

  xs.dispose();
  ys.dispose();

  return history;
}

export function generateTrainingData(
  candles: { close: number; open: number }[],
  windowSize = 10
): { features: number[][]; labels: number[] } {
  const features: number[][] = [];
  const labels: number[] = [];

  for (let i = windowSize; i < candles.length - 1; i++) {
    const window = candles.slice(i - windowSize, i);
    const futurePrice = candles[i + 1].close;
    const currentPrice = candles[i].close;

    // Create simple features from window
    const feature = window.map((c) => c.close / currentPrice - 1);
    features.push(feature);

    // Label: 1 if price goes up, 0 if down
    labels.push(futurePrice > currentPrice ? 1 : 0);
  }

  return { features, labels };
}
