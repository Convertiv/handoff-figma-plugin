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
    <div className="option-row">
      <div>
        <h5>Naming Structure</h5>
        <p>Set the token naming structure by moving the component parts.</p>
      </div>
      <div>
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
    </div>
  );
};

export default TokenStructuresList;