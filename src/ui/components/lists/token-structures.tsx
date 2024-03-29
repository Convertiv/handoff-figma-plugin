import React, { useCallback, useMemo } from 'react';
import TokenStructureItem from '../items/token-structure';
import { useListController } from '../../hooks/useListController';
import { Reorder } from 'framer-motion';
import { sortAByB } from '../../utils';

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

  const sortedTokenNames = useMemo(() => sortAByB(availableTokenNames, tokensNameList), [availableTokenNames, tokensNameList]);

  const { itemToggleHandler, listIterator, fullList, setUpdatedList } = useListController(sortedTokenNames, tokenNamesUpdateHandler, isTokenNameUsed);

  return (
    <div>
      <p style={{ marginBottom: '12px' }}>Token Structure</p>
      <div className="drag-and-drop">
        <Reorder.Group values={fullList} onReorder={setUpdatedList} axis='y'>
          {listIterator((token, active, index) => (
              <TokenStructureItem
                token={token}
                index={index}
                key={token}
                checked={active}
                toggleHandler={itemToggleHandler}
              />
          ))}
        </Reorder.Group>
      </div>
    </div>
  );
};

export default TokenStructuresList;