import { useEffect, useState } from 'react';

import Message from './message';

const Channel = ({ channel }) => {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const handleMessage = message => {
      setMessages(messages => [...messages, message]);
    };

    channel.on(handleMessage);

    return () => channel.off(handleMessage);
  }, [channel]);

  return (
    <div className="flex flex-col md:w-[26rem]">
      <h2 className="label mb-3 text-center">[ Public channel ]</h2>

      <div className="flex flex-1 flex-col gap-5 border-x border-dashed border-line px-4 pt-4">
        {messages.length === 0 && (
          <p className="mt-8 text-center text-muted">
            Nothing sent yet.
            <br />
            Press Next step to start the exchange.
          </p>
        )}

        {messages.map((message, index) => (
          <Message key={index} from={message.from} message={message.message} />
        ))}
      </div>
    </div>
  );
};

export default Channel;
