import React from 'react';

type Props = {
  onSend?: ()=>void;
  sendDisabled?: boolean;
  onClear?: ()=>void;
  onTop?: ()=>void;
};

export default function StickyBar({ onSend, sendDisabled, onClear, onTop }:Props){
  return (
    <div className="sticky-bar">
      <button className="btn-primary" disabled={!!sendDisabled} onClick={onSend}>Send to Parent</button>
      <button className="btn" onClick={onClear}>Clear</button>
      <button className="btn" onClick={onTop}>Return to top</button>
    </div>
  );
}
