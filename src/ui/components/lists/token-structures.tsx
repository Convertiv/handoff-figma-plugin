import React, { forwardRef } from 'react';
import TokenStructureItem from './items/token-structure';

export const TokenStructuresList: React.FunctionComponent = forwardRef(() => {
  return (
    <div>
      <p style={{ marginBottom: '12px' }}>Token Structure</p>
      <div className="drag-and-drop">
        <ul>
          <TokenStructureItem />
        </ul>
      </div>
    </div>
  );
});

export default TokenStructuresList;