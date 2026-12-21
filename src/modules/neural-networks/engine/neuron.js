import Value from './value.js';

let id = 0;

class Neuron {
  constructor({ nin, nout = 1 }) {
    // Xavier initialisation keeps tanh out of its flat ends as layers stack up
    const limit = Math.sqrt(6 / (nin + nout));
    this.id = id++;
    this.bias = new Value({ data: 0 });
    this.weights = Array.from(
      { length: nin },
      () => new Value({ data: (Math.random() * 2 - 1) * limit })
    );
  }

  get parameters() {
    return [...this.weights, this.bias];
  }

  call(inputs) {
    let out = this.bias;

    for (let i = 0; i < inputs.length; i++) {
      const input = inputs[i];
      const weight = this.weights[i];

      out = out.add(input.mul(weight));
    }

    return out.tanh();
  }
}

export default Neuron;
