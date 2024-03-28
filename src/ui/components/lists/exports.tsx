import React, { useCallback } from 'react';
import * as Checkbox from '@radix-ui/react-checkbox';
import { CheckIcon } from '@radix-ui/react-icons';
import { useListController } from '../../hooks/useListController';
import { capitalize, slugify } from '../../utils';
import { Exportable, Exports, IExportDefinition } from '../../../common/types';
import classNames from 'classnames';

export interface IExportsListProps {
  definition: IExportDefinition;
  definitionIndex: number;
  partName: string;
  availableExports: (definitionIndex: number) => Exportable[];
  definitionItemUpdateHandler: (definition: IExportDefinition, index: number) => void;
}

export const ExportsList: React.FunctionComponent<IExportsListProps> = ({
  availableExports,
  definition,
  definitionIndex,
  partName,
  definitionItemUpdateHandler
}) => {

  // Update the definition with the new exports
  const updateHandler = useCallback((exports: Exportable[]) => {
    definitionItemUpdateHandler({
      ...definition,
      export: exports,
    }, definitionIndex);  
  }, [definition, definitionItemUpdateHandler]);

  const isUsed = useCallback((exportable: Exportable) => {
    return definition.export.includes(exportable);
  }, [definition.export]);

  const { itemToggleHandler, listIterator } = useListController(Exports, updateHandler, isUsed);

  const isDisabled = (exportItem: string) => {
    return availableExports(definitionIndex).includes(exportItem as Exportable);
  };

  return (
    <div className="checkbox-grid">
        {listIterator((exportItem, active, index) => (
          <div
            className={classNames([
              "checkbox-wrapper", 
              { 'disabled': isDisabled(exportItem) }
            ])}
            key={index}
          >
            <Checkbox.Root
              className="CheckboxRoot"
              checked={active}
              value={exportItem}
              disabled={isDisabled(exportItem)}
              id={`${slugify(partName)}-${exportItem}-${index}`}
              onCheckedChange={() => itemToggleHandler(exportItem)}
            >
              <Checkbox.Indicator className="CheckboxIndicator">
                <CheckIcon />
              </Checkbox.Indicator>
            </Checkbox.Root>
            <label className="Label" htmlFor={`${slugify(partName)}-${exportItem}-${index}`}>
              {capitalize(exportItem)}
            </label>
          </div>
        ))}
    </div>
  );
};