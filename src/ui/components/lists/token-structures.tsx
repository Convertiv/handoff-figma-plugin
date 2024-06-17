import React, { useCallback, useEffect, useMemo } from 'react';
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
  const [isDragging, setIsDragging] = React.useState(false);
  const [localTokensNameList, setLocalTokensNameList] = React.useState(tokensNameList);

  const isTokenNameUsed = useCallback((token: string) => {
    return tokensNameList.includes(token)
  }, [tokensNameList]);

  const sortedTokenNames = useMemo(() => sortAByB(availableTokenNames, tokensNameList), [availableTokenNames, tokensNameList]);

  useEffect(() => {
    if (!isDragging && localTokensNameList !== tokensNameList) {
      tokenNamesUpdateHandler(localTokensNameList);
    }
  }, [isDragging, localTokensNameList]);

  const { itemToggleHandler, listIterator, fullList, setUpdatedList } = useListController(sortedTokenNames, setLocalTokensNameList, isTokenNameUsed);

  return (
    <div className="option-row">
      <div>
        <h5>Naming Structure</h5>
        <p>Set the token naming structure by moving the component parts.</p>
      </div>
      <div>
        <div className="drag-and-drop">
          <Reorder.Group
            values={fullList}
            onReorder={setUpdatedList}
            axis='y'
            onMouseDown={() => setIsDragging(true)}
            onMouseUp={() => setIsDragging(false)}
          >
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