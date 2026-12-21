import Layer from './layer.js';
import Value from './value.js';

class MLP {
  constructor({ nin, nouts }) {
    this.loss = Value.Zero();

    const sizes = [nin, ...nouts];

    this.layers = Array.from(
      { length: nouts.length },
      (_, i) => new Layer({ nin: sizes[i], nout: sizes[i + 1] })
    );
  }

  get parameters() {
    return this.layers.reduce(
      (acc, layer) => [...acc, ...layer.parameters],
      []
    );
  }

  #castInputs(inputs) {
    return inputs.map(data =>
      typeof data === 'number' ? new Value({ data }) : data
    );
  }

  call(inputs) {
    inputs = this.#castInputs(inputs);

    for (const layer of this.layers) {
      inputs = layer.call(inputs);
    }

    return inputs[0];
  }

  #forwardPass({ data }) {
    return data.map(data => this.call(data));
  }

  #evaluateLoss({ predictions, expected }) {
    return predictions
      .reduce(
        (acc, prediction, i) => acc.add(prediction.sub(expected[i]).pow(2)),
        Value.Zero()
      )
      .mul(1 / predictions.length);
  }

  #zeroGrad() {
    for (const parameter of this.parameters) parameter.grad = 0;
  }

  train({ data, expected, rate = 0.02 }) {
    data = data.map(this.#castInputs);

    const parameters = this.parameters;
    const m = parameters.map(() => 0);
    const v = parameters.map(() => 0);
    let t = 0;

    // Adam: each parameter gets its own step size from running averages of its gradient
    const update = () => {
      t++;
      parameters.forEach((parameter, i) => {
        const g = parameter.grad;
        m[i] = 0.9 * m[i] + 0.1 * g;
        v[i] = 0.999 * v[i] + 0.001 * g * g;
        const mHat = m[i] / (1 - 0.9 ** t);
        const vHat = v[i] / (1 - 0.999 ** t);
        parameter.set(
          parameter.data - (rate * mHat) / (Math.sqrt(vHat) + 1e-8)
        );
      });
    };

    const next = () => {
      const predictions = this.#forwardPass({ data });

      const loss = this.#evaluateLoss({ predictions, expected });

      this.loss.set(loss.data);

      this.#zeroGrad();

      loss.backward();

      update();
    };

    return { next };
  }
}

export default MLP;
