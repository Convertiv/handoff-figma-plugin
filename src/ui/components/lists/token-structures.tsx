import React, { forwardRef } from 'react';
import TokenStructureItem from './items/token-structure';

export interface ITokenStructuresListProps {
  tokensNameList: string[];
}

export const TokenStructuresList: React.FunctionComponent<ITokenStructuresListProps> = ({ tokensNameList }) => {
  return (
    <div>
      <p style={{ marginBottom: '12px' }}>Token Structure</p>
      <div className="drag-and-drop">
        <ul>
          {tokensNameList.map((token, index) => (
            <TokenStructureItem token={token} key={index} />
          ))}
        </ul>
      </div>
    </div>
  );
};

export default TokenStructuresList;