## What's on the page

- A tiny network learns to colour the plane so it matches the dots: blue on one side, orange on the other.
- It gets a point's `x` and `y` and answers with one number between −1 and 1. Above 0 means blue, below 0 means orange.
- Nobody tells it the rule. It only sees the dots and adjusts itself until its guesses match them.

## Datasets and network size

- **Line**: one straight border. A single hidden neuron is enough.
- **Quadrants**: blue where x and y have the same sign. It needs at least two lines, so in practice 4 or more neurons.
- **Circle**: blue inside, orange outside. The border has to curve all the way round, which takes about 6 neurons.
- **Spiral**: two arms wound around each other. One hidden layer struggles; two layers of 8 neurons get it, because each layer can bend the space a little more before the next one draws its lines.
- Try the same dataset with fewer neurons or layers to see the moment it becomes possible.

## A neuron

- Each neuron takes the numbers coming in, multiplies each one by a weight, adds them up, and adds its own bias.
- The total goes through `tanh`, which squashes any number into the range −1 to 1. That bend is what lets a network draw curved or broken borders instead of a single straight line.
- One neuron alone can only split the plane with a straight line. This problem (an XOR in disguise) needs at least two lines, so it needs a hidden layer.
- The inputs are divided by 10 before they go in. With raw values around ±10 the first neurons would sit pinned at ±1, where `tanh` is flat and their gradients vanish, so training often got stuck.

## Layers

- The network starts as 2 → 4 → 4 → 1: two inputs, two hidden layers of 4 neurons, and one output. You can pick 1 to 3 hidden layers and 1 to 8 neurons per layer.
- Neurons in the first hidden layer each learn roughly a line across the plane. Later layers combine those lines into curves and corners, and the output neuron gives the final answer.
- The default network has 37 numbers in total (28 weights and 9 biases), and they are all the network knows.

## Error

- For each dot, compare the guess with the right answer (1 or −1) and square the difference.
- Averaging these over all the dots gives the error. A perfect network scores 0.
- An untrained network has random weights, so it guesses about at random and the error is high.

## Training

- Training is a loop: guess every dot, measure the error, then nudge every weight and bias a little in the direction that lowers the error.
- Backpropagation works out that direction. It runs the chain rule backwards through every step of the calculation and finds how much each number affected the error (its gradient).
- How big each nudge is comes from Adam, the usual choice in real training. It keeps a running average of each weight's gradient and takes bigger steps for weights whose gradient is steady and smaller ones for weights that keep flipping.
- The starting weights are random but scaled to the layer's size (Xavier initialisation), so the signal neither dies out nor saturates as it passes through several layers.
- After a few hundred rounds the weights settle and the shading matches the dots.

## Things to try

- Inspect a point near the centre, where the network is least sure, and see how close the output is to 0.
- Press Reset a few times. Every network starts from different random weights and finds its own way to the same answer.
