import React, { forwardRef } from 'react';
import TokenStructureItem from './items/token-structure';
import { FigmaRpc } from '../../../common/messages/rpc';
import { getAllTokenNameSegmentsFromMain } from '../../../common/messages/definitions';
import { VariantGroupProperties } from '../../../common/types';
import useRpcCall from '../../hooks/useRpcCall';

export interface ITokenStructuresListProps {
  tokensNameList: string[];
  variantGroupProperties: VariantGroupProperties;
}

export const TokenStructuresList: React.FunctionComponent<ITokenStructuresListProps> = ({ tokensNameList, variantGroupProperties }) => {
  const availableTokenNames = useRpcCall(getAllTokenNameSegmentsFromMain, variantGroupProperties);
  
  return (
    <div>
      <p style={{ marginBottom: '12px' }}>Token Structure</p>
      <div className="drag-and-drop">
        <ul>
          {availableTokenNames && availableTokenNames.map((token, index) => (
            <TokenStructureItem
              token={token}
              key={index}
              checked={tokensNameList.includes(token)}
            />
          ))}
        </ul>
      </div>
    </div>
  );
};

export default TokenStructuresList;