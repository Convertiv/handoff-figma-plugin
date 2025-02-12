import React, { useCallback, useMemo } from 'react';
import * as Checkbox from '@radix-ui/react-checkbox';
import { CheckIcon } from '@radix-ui/react-icons';
import { useListController } from '../../hooks/useListController';
import { capitalize, slugify } from '../../utils';
import { Exportable, Exports, IExportDefinition } from '../../../common/types';
import classNames from 'classnames';
import { PartType } from '../items/part';

export interface IExportsListProps {
  definition: IExportDefinition;
  definitionIndex: number;
  partName: string;
  partType: PartType;
  partNodeExists: boolean;
  availableExports: (definitionIndex: number) => Exportable[];
  definitionItemUpdateHandler: (definition: IExportDefinition, index: number) => void;
  isExportItemAllowed?: (exportItem: string) => boolean;
}

export const ExportsList: React.FunctionComponent<IExportsListProps> = ({
  availableExports,
  definition,
  definitionIndex,
  partName,
  partType,
  partNodeExists,
  isExportItemAllowed,
  definitionItemUpdateHandler,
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

  const exports = useMemo(() => Exports.filter((value) => {
    // Filter out all exports that shouldn't be displayed
    if (!!isExportItemAllowed && !isExportItemAllowed(value)) {
      return false;
    }

    // Filter out the "TYPOGRAPHY" export for anything other than text parts
    // if (partType !== PartType.text) {
    //   return value !== 'TYPOGRAPHY';
    // } else {
    //   return true;
    // }

    return true;
  }), [partType, isUsed]);

  const { itemToggleHandler, listIterator } = useListController(exports, updateHandler, isUsed);

  const isDisabled = (exportItem: string) => {
    return availableExports(definitionIndex).includes(exportItem as Exportable);
  };

  return (
    <>
      {!partNodeExists && (
        <p>Uh oh. It seems like related Figma node no longer exists. Resolve this issue by removing this export definition. (TODO: Add button that resolves the issue by removing the export definition from the part?)</p>
      )}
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
    </>
  );
};