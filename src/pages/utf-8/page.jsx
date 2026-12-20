import { useMemo, useState } from 'react';

import * as utf8 from '#/utf-8';
import SmartText from '%/components/smart-text';

import Codes from './components/codes';
import HexCode from './components/hex-code';
import BinCode from './components/bin-code';

const INITIAL_TEXT = 'd1£ठ💩';

const Utf8Encoding = () => {
  const [hovered, setHovered] = useState(null);
  const [text, setText] = useState(INITIAL_TEXT);

  const encoding = useMemo(() => utf8.encode(text), [text]);

  const onCodeHover = i => {
    setHovered(i);
  };

  const onCodeBlur = () => {
    setHovered(null);
  };

  return (
    <>
      <div className="grid-paper flex min-h-0 w-full flex-1 items-center justify-center">
        <SmartText
          className="mx-5 text-center font-sans font-light text-[clamp(64px,11vw,140px)] leading-none"
          value={text}
          maxLength={20}
          onHovered={setHovered}
          onChange={setText}
        />
      </div>

      <div className="grid h-[220px] shrink-0 border-t border-line md:grid-cols-2">
        <Codes
          title="HEX"
          CodeComponent={HexCode}
          encoding={encoding}
          hovered={hovered}
          className="border-b border-line md:border-b-0 md:border-r"
          onHover={onCodeHover}
          onBlur={onCodeBlur}
        />

        <Codes
          title="Bin"
          CodeComponent={BinCode}
          encoding={encoding}
          hovered={hovered}
          onHover={onCodeHover}
          onBlur={onCodeBlur}
        />
      </div>
    </>
  );
};

export default Utf8Encoding;
