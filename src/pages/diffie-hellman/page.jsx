import { useState } from 'react';

import create from '#/diffie-hellman';
import Button from '%/components/button';

import Agent from './components/agent';
import Channel from './components/channel';

const { network, simulator } = create();

const DiffieHellman = () => {
  const [hidden, setHidden] = useState(false);

  const toggleHidden = () => setHidden(value => !value);

  return (
    <>
      <div className="grid-paper flex min-h-0 flex-1 overflow-auto p-5 md:p-8">
        <div className="m-auto flex w-full flex-col gap-6 md:w-auto md:flex-row">
          <Agent agent={network.alice} hidden={hidden} />

          <Channel channel={network.channel} />

          <Agent agent={network.bob} hidden={hidden} />
        </div>
      </div>

      <div className="flex h-16 shrink-0 items-center justify-end gap-3 border-t border-line px-5">
        <Button onClick={toggleHidden}>
          {hidden ? 'Show secrets' : 'Hide secrets'}
        </Button>

        <Button variant="solid" onClick={simulator.next}>
          Next step
        </Button>
      </div>
    </>
  );
};

export default DiffieHellman;
