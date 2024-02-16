import { useEffect, useState } from "preact/hooks";
import {
  Exportable,
  IComponentSetMetadata,
  IComponentPart,
  ISelection,
  ISharedComponentVariant,
} from "../types";
import { Fragment, h } from "preact";
import {
  Button,
  Container,
  Disclosure,
  Divider,
  Dropdown,
  DropdownOption,
  LoadingIndicator,
  MiddleAlign,
  SelectableItem,
  Text,
  Textbox,
  Toggle,
  VerticalSpace,
} from "@create-figma-plugin/ui";
import { emit } from "@create-figma-plugin/utilities";
import { Exportables } from "../constants";
import { NodeMetadataSaveHandler } from "../types/events";

enum View {
  COMPONENT,
  PART,
}

interface ComponentNodeConfiguratorParams {
  selection: ISelection;
}

const ComponentNodeConfigurator: React.FC<ComponentNodeConfiguratorParams> = ({
  selection,
}) => {
  const [loading, setIsLoading] = useState<boolean>(true);
  const [exposed, setIsExposed] = useState<boolean>(false);
  const [sharedVariants, setSharedVariants] = useState<
    ISharedComponentVariant[]
  >([]);
  const [selectionSharedVariantOptions, setSelectionSharedVariantsOptions] =
    useState<ISharedComponentVariant>();
  const [availableParts, setAvailableParts] = useState<IComponentPart[]>();
  const [usedExportables, setUsedExportables] = useState<{
    [part: string]: Exportable[];
  }>();
  const [currentPartIdx, setCurrentPartIdx] = useState<number | null>(null);
  const [view, setView] = useState<View | undefined>(View.COMPONENT);

  const deletePart = (idx: number) => {
    const newAvailableParts = [...(availableParts ?? [])].filter(
      (_, partIdx) => partIdx !== idx
    );
    setAvailableParts(newAvailableParts);
    setCurrentPartIdx(null);

    emit<NodeMetadataSaveHandler>("NODE_METADATA_SAVE", selection, {
      ...selection.metadata,
      parts: newAvailableParts,
    } as IComponentSetMetadata);
  };

  const createNewEmptyPart = () => {
    const newAvailableParts = [
      ...(availableParts ?? []),
      { name: selection.name } as IComponentPart,
    ];
    setAvailableParts(newAvailableParts);
    setCurrentPartIdx((newAvailableParts?.length ?? 1) - 1);

    emit<NodeMetadataSaveHandler>("NODE_METADATA_SAVE", selection, {
      ...selection.metadata,
      parts: newAvailableParts,
    } as IComponentSetMetadata);
  };

  const updateSharedVariantOptions = (
    data: Omit<ISharedComponentVariant, "componentId"> | undefined
  ) => {
    let sharedVariantsToSave = [...sharedVariants];

    if (
      (sharedVariants ?? []).findIndex((variant) => variant.componentId) > -1
    ) {
      sharedVariantsToSave = sharedVariantsToSave.filter(
        (variant) => variant.componentId !== selection.id
      );
    }

    if (data) {
      const sharedVariant = { ...data, componentId: selection.id };
      sharedVariantsToSave.push(sharedVariant);
    }

    setSharedVariants(sharedVariantsToSave);

    emit<NodeMetadataSaveHandler>("NODE_METADATA_SAVE", selection, {
      ...selection.metadata,
      sharedVariants: sharedVariantsToSave,
    } as IComponentSetMetadata);
  };

  const updatePart = (idx: number, data: IComponentPart) => {
    const updatedAvailableParts = [...(availableParts ?? [])];
    updatedAvailableParts[idx] = data;
    setAvailableParts(updatedAvailableParts);

    emit<NodeMetadataSaveHandler>("NODE_METADATA_SAVE", selection, {
      ...selection.metadata,
      parts: updatedAvailableParts,
    } as IComponentSetMetadata);
  };

  useEffect(() => {
    if (!selection.metadata) {
      setIsLoading(false);
      return;
    }

    setIsLoading(false);
    setIsExposed(selection.metadata.exposed);
    setSharedVariants(selection.metadata.sharedVariants ?? []);
    setAvailableParts(selection.metadata.parts);
  }, [selection]);

  useEffect(() => {
    setSelectionSharedVariantsOptions(
      sharedVariants.find(
        (sharedVariant) => sharedVariant.componentId === selection.id
      )
    );
  }, [selection, sharedVariants]);

  useEffect(() => {
    setUsedExportables(
      availableParts?.reduce((result, currentPart) => {
        return {
          ...result,
          [currentPart.name]: currentPart.definitions?.reduce(
            (previous, current) => {
              return [...previous, ...current.export];
            },
            [] as string[]
          ),
        };
      }, {} as { [part: string]: Exportable[] })
    );
  }, [availableParts]);

  if (loading) {
    return (
      <MiddleAlign>
        <LoadingIndicator />
      </MiddleAlign>
    );
  }

  if (!exposed) {
    return (
      <MiddleAlign>
        <Text align="center" style={{ fontSize: "16px", lineHeight: "20px" }}>
          Parent component set is not a Handoff component.
        </Text>
        <VerticalSpace space="medium" />
        <Text align="center">
          Update the parent component set to be used as a Handoff component.
        </Text>
      </MiddleAlign>
    );
  }

  if (!availableParts || availableParts.length === 0) {
    return (
      <Container space="extraSmall">
        <MiddleAlign>
          <Text align="center" style={{ fontSize: "16px", lineHeight: "20px" }}>
            This component has no associated parts.
          </Text>
          <VerticalSpace space="medium" />
          <Text align="center">
            Parts are used to put a semantic meaning to exported tokens.
          </Text>
          <VerticalSpace space="medium" />
          <Button fullWidth onClick={createNewEmptyPart}>
            Create your first part
          </Button>
        </MiddleAlign>
      </Container>
    );
  }

  return (
    <div>
      {selection.type === "COMPONENT" && (
        <Disclosure
          onClick={() => {
            setView(view !== View.COMPONENT ? View.COMPONENT : undefined);
            setCurrentPartIdx(null);
          }}
          open={view === View.COMPONENT}
          title="Component"
        >
          <Toggle
            onChange={() => {
              updateSharedVariantOptions(
                selectionSharedVariantOptions === undefined
                  ? {
                      sharedVariantProperty: undefined,
                      distinctiveVariantProperties: undefined,
                    }
                  : undefined
              );
            }}
            value={selectionSharedVariantOptions !== undefined}
          >
            <Text>Shared component variant</Text>
          </Toggle>
          {selectionSharedVariantOptions !== undefined && (
            <Fragment>
              <VerticalSpace space="medium" />
              <Text>Share</Text>
              <VerticalSpace space="small" />
              <Dropdown
                variant="border"
                onChange={(e) => {
                  updateSharedVariantOptions({
                    sharedVariantProperty: e.currentTarget.value,
                    distinctiveVariantProperties: undefined,
                  });
                }}
                options={Object.keys(selection.variantProperties).map(
                  (variantProperty) =>
                    ({ value: variantProperty as string } as DropdownOption)
                )}
                placeholder="Placeholder"
                value={
                  Object.keys(selection.variantProperties).includes(
                    selectionSharedVariantOptions?.sharedVariantProperty ?? ""
                  )
                    ? selectionSharedVariantOptions?.sharedVariantProperty ?? ""
                    : null
                }
              />
              {selectionSharedVariantOptions.sharedVariantProperty && (
                <Fragment>
                  <VerticalSpace space="small" />
                  <Text>Match</Text>
                  <VerticalSpace space="small" />
                  {Object.keys(selection.variantProperties)
                    .filter(
                      (variantProperty) =>
                        variantProperty !==
                        selectionSharedVariantOptions.sharedVariantProperty
                    )
                    .map((variantProperty) => (
                      <SelectableItem
                        onChange={() => {
                          let distinctiveVariantPropertiesToSave = [
                            ...(selectionSharedVariantOptions.distinctiveVariantProperties ??
                              []),
                          ];

                          if (
                            (selectionSharedVariantOptions.distinctiveVariantProperties?.findIndex(
                              (item) => item === variantProperty
                            ) ?? -1) > -1
                          ) {
                            distinctiveVariantPropertiesToSave =
                              distinctiveVariantPropertiesToSave.filter(
                                (item) => item !== variantProperty
                              );
                          } else {
                            distinctiveVariantPropertiesToSave.push(
                              variantProperty
                            );
                          }

                          updateSharedVariantOptions({
                            sharedVariantProperty:
                              selectionSharedVariantOptions.sharedVariantProperty,
                            distinctiveVariantProperties:
                              distinctiveVariantPropertiesToSave,
                          });
                        }}
                        value={
                          selectionSharedVariantOptions.distinctiveVariantProperties?.includes(
                            variantProperty
                          ) ?? false
                        }
                      >
                        {variantProperty}
                      </SelectableItem>
                    ))}
                </Fragment>
              )}
            </Fragment>
          )}
          <VerticalSpace space="small" />
          <Divider />
        </Disclosure>
      )}
      {availableParts.map((part, idx) => (
        <Fragment>
          <Disclosure
            onClick={() => {
              setView(View.PART);
              setCurrentPartIdx(idx === currentPartIdx ? null : idx);
            }}
            open={view === View.PART && idx === currentPartIdx}
            title={`Parts / ${part.name !== "" ? part.name : "$"}`}
          >
            <Text>Name:</Text>
            <VerticalSpace space="extraSmall" />
            <Textbox
              onInput={(e) => {
                updatePart(idx, { ...part, name: e.currentTarget.value });
              }}
              value={part.name}
              variant="border"
            />

            <VerticalSpace space="small" />

            <Text>Tokens:</Text>
            <VerticalSpace space="extraSmall" />
            {Exportables.map((exportable) => {
              const available = !(usedExportables ?? {})[part.name]?.includes(
                exportable
              );
              const selected = !!part.definitions
                ?.find((definition) => definition.from === selection.path)
                ?.export.includes(exportable);
              return (
                <SelectableItem
                  disabled={!available && !selected}
                  onChange={() => {
                    const existingNodeDefinitionIdx =
                      part.definitions?.findIndex(
                        (item) => item.from === selection.path
                      );

                    if (existingNodeDefinitionIdx > -1) {
                      const definitions = [...part.definitions];

                      if (
                        definitions[existingNodeDefinitionIdx].export.includes(
                          exportable
                        )
                      ) {
                        // Delete from list
                        definitions[existingNodeDefinitionIdx] = {
                          ...definitions[existingNodeDefinitionIdx],
                          export: [
                            ...definitions[existingNodeDefinitionIdx].export,
                          ].filter((existing) => existing !== exportable),
                        };
                      } else {
                        // Add to list
                        definitions[existingNodeDefinitionIdx] = {
                          ...definitions[existingNodeDefinitionIdx],
                          export: [
                            ...definitions[existingNodeDefinitionIdx].export,
                            exportable,
                          ],
                        };
                      }

                      updatePart(idx, {
                        ...part,
                        definitions,
                      });
                      return;
                    }

                    updatePart(idx, {
                      ...part,
                      definitions: [
                        ...(part.definitions ?? []),
                        { from: selection.path, export: [exportable] },
                      ],
                    });
                  }}
                  value={selected}
                >
                  {exportable}
                </SelectableItem>
              );
            })}

            <VerticalSpace space="small" />

            <Button
              danger
              fullWidth
              onClick={() => {
                deletePart(idx);
              }}
            >
              Delete part
            </Button>
          </Disclosure>
          <Divider />
        </Fragment>
      ))}
      <VerticalSpace space="extraSmall" />
      <Container space="extraSmall">
        <Button secondary fullWidth onClick={createNewEmptyPart}>
          Add new part
        </Button>
        <VerticalSpace space="extraSmall" />
      </Container>
    </div>
  );
};

export default ComponentNodeConfigurator;
