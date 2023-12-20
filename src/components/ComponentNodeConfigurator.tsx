import { useEffect, useState } from "preact/hooks";
import {
  Exportable,
  IComponentMetadata,
  IComponentPart,
  ISelection,
} from "../types";
import { Fragment, h } from "preact";
import {
  Button,
  Container,
  Disclosure,
  Divider,
  LoadingIndicator,
  MiddleAlign,
  SelectableItem,
  Text,
  Textbox,
  VerticalSpace,
} from "@create-figma-plugin/ui";
import { emit } from "@create-figma-plugin/utilities";
import { Exportables } from "../constants";
import { NodeMetadataSaveHandler } from "../types/events";

interface ComponentNodeConfiguratorParams {
  selection: ISelection;
}

const ComponentNodeConfigurator: React.FC<ComponentNodeConfiguratorParams> = ({
  selection,
}) => {
  const [loading, setIsLoading] = useState<boolean>(true);
  const [exposed, setIsExposed] = useState<boolean>(false);
  const [availableParts, setAvailableParts] = useState<IComponentPart[]>();
  const [usedExportables, setUsedExportables] = useState<{
    [part: string]: Exportable[];
  }>();
  const [currentPartIdx, setCurrentPartIdx] = useState<number | null>(null);

  const deletePart = (idx: number) => {
    const newAvailableParts = [...(availableParts ?? [])].filter(
      (_, partIdx) => partIdx !== idx
    );
    setAvailableParts(newAvailableParts);
    setCurrentPartIdx(null);

    emit<NodeMetadataSaveHandler>("NODE_METADATA_SAVE", selection, {
      ...selection.metadata,
      parts: newAvailableParts,
    } as IComponentMetadata);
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
    } as IComponentMetadata);
  };

  const updatePart = (idx: number, data: IComponentPart) => {
    const updatedAvailableParts = [...(availableParts ?? [])];
    updatedAvailableParts[idx] = data;
    setAvailableParts(updatedAvailableParts);

    emit<NodeMetadataSaveHandler>("NODE_METADATA_SAVE", selection, {
      ...selection.metadata,
      parts: updatedAvailableParts,
    } as IComponentMetadata);
  };

  useEffect(() => {
    if (!selection.metadata) {
      setIsLoading(false);
      return;
    }

    setIsLoading(false);
    setIsExposed(selection.metadata.exposed);
    setAvailableParts(selection.metadata.parts);
    // setCurrentPartIdx((selection.metadata.parts?.length ?? 1) - 1);
  }, [selection]);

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
      {availableParts.map((part, idx) => (
        <Fragment>
          <Disclosure
            onClick={() => {
              setCurrentPartIdx(idx === currentPartIdx ? null : idx);
            }}
            open={idx === currentPartIdx}
            title={part.name !== "" ? part.name : "$"}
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
                  onChange={(e) => {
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
