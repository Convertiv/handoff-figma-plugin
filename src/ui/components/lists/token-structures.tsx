import React, { useCallback } from 'react';
import TokenStructureItem from '../items/token-structure';
import { getAllTokenNameSegmentsFromMain } from '../../../common/messages/definitions';
import { VariantGroupProperties } from '../../../common/types';
import useRpcCall from '../../hooks/useRpcCall';
import { useListController } from '../../hooks/useListController';

export interface ITokenStructuresListProps {
  tokensNameList: string[];
  variantGroupProperties: VariantGroupProperties;
  tokenNamesUpdateHandler: (tokens: string[]) => void;
}

export const TokenStructuresList: React.FunctionComponent<ITokenStructuresListProps> = ({
  tokensNameList,
  variantGroupProperties,
  tokenNamesUpdateHandler,
}) => {
  const availableTokenNames = useRpcCall(getAllTokenNameSegmentsFromMain, variantGroupProperties);


  const { list, itemToggleHandler } = useListController(tokensNameList, tokenNamesUpdateHandler);

  return (
    <div>
      <p style={{ marginBottom: '12px' }}>Token Structure</p>
      <div className="drag-and-drop">
        <ul>
          {availableTokenNames && availableTokenNames.map((token, index) => (
            <TokenStructureItem
              token={token}
              key={index}
              checked={list.includes(token)}
              toggleHandler={itemToggleHandler}
            />
          ))}
        </ul>
      </div>
    </div>
  );
};

export default TokenStructuresList;