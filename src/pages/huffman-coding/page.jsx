import { useEffect, useRef, useState } from 'react';
import { useBoolean, useInterval } from 'react-use';

import HuffmanCoding, { STEPS } from '#/huffman-coding';
import Text from '%/components/text';
import Button from '%/components/button';
import SmartText from '%/components/smart-text';

import { INITIAL_TEXT } from './constants';
import BinaryTree from './components/binary-tree';
import HuffmanTable from './components/huffman-table';
import Section from './components/section';
import EncodedData from './components/encoded-data';

const instance = new HuffmanCoding();

const STATUS_LABEL = {
  [STEPS.COMPUTED_FREQUENCIES]: 'Computed frequencies',
  [STEPS.COMPUTED_ENTROPY]: 'Computed data entropy',
  [STEPS.SORTED_FREQUENCIES]: 'Sorted frequencies from least to greatest',
  [STEPS.BUILT_TREE]: 'Merged two least frequent nodes',
  [STEPS.FINISHED_TREE]: 'Finished building the tree',
  [STEPS.BUILT_TABLE]: 'Huffman table built',
  [STEPS.TEXT_ENCODED]: 'Text encoded',
  [STEPS.COMPUTED_OUTPUT_ENTROPY]: 'Computed output entropy',
  [STEPS.FINISHED]: 'Finished',
};

const FINISHED_TREE_ARCS = [
  { color: 'var(--warm)', label: '0' },
  { color: 'var(--blue)', label: '1' },
];

const HuffmanCodingPage = () => {
  const sourceText = useRef(null);

  const [text, setText] = useState(INITIAL_TEXT);

  const [simulation, setSimulation] = useState({});

  const [isRunning, toggleIsRunning] = useBoolean(false);

  useInterval(() => instance.next(), isRunning ? 100 : null);

  const [highlightedPath, setHighlightedPath] = useState(null);

  useEffect(() => {
    instance.setText(INITIAL_TEXT);
    instance.on('update', setSimulation);

    setSimulation(instance.state);

    return () => instance.off('update', setSimulation);
  }, []);

  const handleTextChange = text => {
    instance.setText(text);
    setText(text);
  };

  const handleRowHover = value => {
    setHighlightedPath(value?.path || null);
  };

  const handleDataHover = index => {
    if (index === null) {
      sourceText.current?.blurHighlight();
    } else {
      sourceText.current?.highlightRange(index, index + 1);
    }
  };

  const handleReset = () => {
    toggleIsRunning(false);
    instance.reset();
  };

  const arcs =
    simulation.step >= STEPS.FINISHED_TREE ? FINISHED_TREE_ARCS : null;

  const canEditText = simulation.step !== STEPS.NOT_STARTED;

  const isFinished = simulation.step === STEPS.FINISHED;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Section title="Source" className="h-[20%] border-b border-line">
        <SmartText
          ref={sourceText}
          value={text}
          disabled={canEditText}
          className="text-[15px] leading-relaxed"
          onChange={handleTextChange}
        />
      </Section>

      <Section title="Tree" className="grid-paper flex-1 border-b border-line">
        <BinaryTree
          nodes={simulation.trees}
          arcs={arcs}
          highlightedPath={highlightedPath}
        />
      </Section>

      <div className="flex h-[30%] w-full">
        <Section title="Table" className="flex-1 border-r border-line">
          <HuffmanTable rows={simulation.table} onRowHover={handleRowHover} />
        </Section>

        <Section title="Output" className="flex-1">
          <EncodedData
            data={simulation.encodedData}
            onHover={handleDataHover}
          />
        </Section>
      </div>

      <div className="flex h-16 w-full shrink-0 items-center justify-end gap-3 border-t border-line px-5">
        {!!simulation.entropy && (
          <Text className="font-mono text-sm text-blue">
            <span className="label mr-2">Entropy</span>
            {simulation.entropy}
          </Text>
        )}

        {!!simulation.outputEntropy && (
          <Text className="ml-4 font-mono text-sm">
            <span className="label mr-2">Output entropy</span>
            {simulation.outputEntropy}
          </Text>
        )}

        <div className="flex-1" />

        <Text className="mr-2 italic text-muted">
          {STATUS_LABEL[simulation.step]}
        </Text>

        <Button
          disabled={!simulation.canGoBack}
          onClick={() => instance.back()}
        >
          Back
        </Button>

        <Button
          variant="solid"
          onClick={isFinished ? handleReset : instance.next}
        >
          {isFinished ? 'Reset' : 'Next'}
        </Button>

        <Button onClick={toggleIsRunning}>
          {isRunning ? 'Pause' : 'Play'}
        </Button>
      </div>
    </div>
  );
};

export default HuffmanCodingPage;
