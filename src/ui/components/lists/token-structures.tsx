import React, { useCallback } from 'react';
import TokenStructureItem from '../items/token-structure';
import { useListController } from '../../hooks/useListController';

export interface ITokenStructuresListProps {
  tokensNameList: string[];
  availableTokenNames: string[];
  tokenNamesUpdateHandler: (tokens: string[]) => void;
}

export const TokenStructuresList: React.FunctionComponent<ITokenStructuresListProps> = ({
  tokensNameList,
  availableTokenNames,
  tokenNamesUpdateHandler,
}) => {
  
  const isTokenNameUsed = useCallback((token: string) => {
    return tokensNameList.includes(token)
  }, [tokensNameList]);

  const { itemToggleHandler, listIterator } = useListController(availableTokenNames, tokenNamesUpdateHandler, isTokenNameUsed);

  return (
    <div>
      <p style={{ marginBottom: '12px' }}>Token Structure</p>
      <div className="drag-and-drop">
        <ul>
          {listIterator((token, active, index) => (
            <TokenStructureItem
              token={token}
              index={index}
              key={index}
              checked={active}
              toggleHandler={itemToggleHandler}
            />
          ))}
        </ul>
      </div>
    </div>
  );
};

export default TokenStructuresList;