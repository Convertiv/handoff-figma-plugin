import { Fragment, h } from "preact";
import { IComponentSetMetadata, ISelection, IVariantPropValueReplacement } from "../types";
import { useEffect, useState } from "preact/compat";
import { NodeMetadataSaveHandler } from "../types/events";
import { emit } from "@create-figma-plugin/utilities";
import {
  Banner,
  IconWarning32,
  LoadingIndicator,
  MiddleAlign,
  Toggle,
  Text,
  Textbox,
  Stack,
  VerticalSpace,
  Disclosure,
  Divider,
  Button,
  Columns,
  Dropdown,
  DropdownOption,
  IconButton,
  IconTrash32,
} from "@create-figma-plugin/ui";
import { getDefaultMetadata } from "../utilities";
import DraggableList from "./DraggableList";

enum View {
  GENERAL,
  TOKEN_NAME_SEGMENTS,
  DEFAULTS,
  REPLACE,
  DEV_TOOLS,
}

interface ComponentSetConfiguratorParams {
  selection: ISelection;
}

const ComponentSetConfigurator: React.FC<ComponentSetConfiguratorParams> = ({
  selection,
}) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [metadata, setMetadata] = useState<IComponentSetMetadata | undefined>();
  const [currentView, setCurrentView] = useState<View | undefined>(
    View.GENERAL
  );

  const saveMetadata = (metadata: IComponentSetMetadata | undefined) => {
    emit<NodeMetadataSaveHandler>("NODE_METADATA_SAVE", selection, metadata);
  };

  const toggleCurrentView = (invoker: View) => {
    setCurrentView(currentView === invoker ? undefined : invoker);
  };

  const reset = () => {
    setMetadata(getDefaultMetadata());
    setCurrentView(View.GENERAL);
    emit<NodeMetadataSaveHandler>("NODE_METADATA_SAVE", selection, getDefaultMetadata());
  }

  const addReplaceRule = () => {
    const replacements = [...(metadata?.replacements ?? [])];
    const first = Object.keys(selection.variantProperties)[0];

    replacements.push([first, selection.variantProperties[first].values[0], ''])

    setMetadata({
      ...metadata!,
      replacements
    });
  }

  const updateReplacementRule = (rule: IVariantPropValueReplacement, idx: number) => {
    const replacements = [...(metadata?.replacements ?? [])];

    replacements[idx] = rule;

    setMetadata({
      ...metadata!,
      replacements
    });
  }

  const removeReplaceRule = (idxToRemove: number) => {
    const replacements = [...(metadata?.replacements ?? [])].filter((_, idx) => {
      return idx !== idxToRemove;
    });

    setMetadata({
      ...metadata!,
      replacements
    });
  }

  const updateDefault = (variantProperty: string, value: string) => {
    const defaults = {...(metadata?.defaults ?? {})};

    if (defaults[variantProperty]) {
      defaults[variantProperty] = value;
    }

    setMetadata({
      ...metadata!,
      defaults
    })
  }

  useEffect(() => {
    setMetadata(selection.metadata);
    setLoading(false);
  }, [selection]);

  useEffect(() => {
    if (metadata && !loading) {
      saveMetadata(metadata);
    }
  }, [metadata])

  if (loading) {
    return (
      <MiddleAlign>
        <LoadingIndicator />
      </MiddleAlign>
    );
  }

  if (!metadata) {
    return (
      <Banner icon={<IconWarning32 />} variant="warning">
        Error: Unable to load component metadata.
      </Banner>
    );
  }

  return (
    <Fragment>
      <Disclosure
        onClick={() => {
          toggleCurrentView(View.GENERAL);
        }}
        open={currentView === View.GENERAL}
        title="General"
      >
        <Stack space="small">
          {metadata.exposed && (
            <Fragment>
              <Text>Name:</Text>
              <VerticalSpace space="extraSmall" />
              <Textbox
                onInput={(e) => {
                  setMetadata({
                    ...metadata,
                    name: e.currentTarget.value,
                  });
                }}
                value={metadata.name}
                variant="border"
              />
            </Fragment>
          )}
          <Toggle
            onChange={() => {
              let name = "";

              if (!metadata.exposed) {
                name =
                  metadata.name.length > 0 ? metadata.name : selection.name;
              }

              setMetadata({
                ...metadata,
                name,
                exposed: !metadata.exposed,
              });
            }}
            value={metadata.exposed}
          >
            <Text>Use with Handoff</Text>
          </Toggle>
        </Stack>
      </Disclosure>
      <Divider />
      <Disclosure
        onClick={() => {
          toggleCurrentView(View.TOKEN_NAME_SEGMENTS);
        }}
        open={currentView === View.TOKEN_NAME_SEGMENTS}
        title="Token Structure"
      >
        <DraggableList
          items={metadata?.tokenNameSegments ?? []}
          onListChange={(updatedList) => {
            setMetadata({
              ...metadata,
              tokenNameSegments: updatedList,
            });
          }}
        />
      </Disclosure>
      <Divider />
      <Disclosure
        onClick={() => {
          toggleCurrentView(View.DEFAULTS);
        }}
        open={currentView === View.DEFAULTS}
        title="Defaults"
      >
        <Stack space="extraSmall">
          {Object.entries(metadata?.defaults ?? {}).map(
            ([variantProperty, defaultValue]) => (
              <Fragment>
              <Text style={{paddingBottom: 5}}>{variantProperty}</Text>
              <Dropdown
                width={"20%"}
                variant="border"
                value={defaultValue}
                onChange={(e) => {
                  updateDefault(variantProperty, e.currentTarget.value);
                }}
                options={[
                  { value: "", text: "(none)" } as DropdownOption,
                  ...selection.variantProperties[variantProperty].values.map(
                    (option) => ({ value: option } as DropdownOption)
                  ),
                ]}
              />
              </Fragment>
            )
          )}
        </Stack>
      </Disclosure>
      <Divider />
      <Disclosure
        onClick={() => {
          toggleCurrentView(View.REPLACE);
        }}
        open={currentView === View.REPLACE}
        title="Replace"
      >
        {(metadata?.replacements ?? []).map((rule, i) => (
          <Fragment>
            <Columns space="extraSmall">
              <div>
                <Dropdown
                  width={"20%"}
                  variant="border"
                  value={rule[0]}
                  onChange={(e) =>
                    updateReplacementRule(
                      [
                        e.currentTarget.value,
                        selection.variantProperties[e.currentTarget.value]
                          .values[0],
                        rule[2],
                      ],
                      i
                    )
                  }
                  options={Object.keys(selection.variantProperties).map(
                    (option) => ({ value: option } as DropdownOption)
                  )}
                />
              </div>
              <div>
                <Dropdown
                  variant="border"
                  value={rule[1]}
                  onChange={(e) =>
                    updateReplacementRule(
                      [rule[0], e.currentTarget.value, rule[2]],
                      i
                    )
                  }
                  options={[
                    { value: "" },
                    ...(selection.variantProperties[rule[0]]?.values?.map(
                      (option) => ({ value: option } as DropdownOption)
                    ) ?? []),
                  ]}
                />
              </div>
              <div>
                <Textbox
                  variant="border"
                  value={rule[2]}
                  onChange={(e) =>
                    updateReplacementRule(
                      [rule[0], rule[1], e.currentTarget.value],
                      i
                    )
                  }
                />
              </div>
              <div>
                <IconButton
                  onClick={() => {
                    removeReplaceRule(i);
                  }}
                >
                  <IconTrash32 />
                </IconButton>
              </div>
            </Columns>
            <VerticalSpace space="extraSmall" />
          </Fragment>
        ))}
        <Button onClick={addReplaceRule} fullWidth>
          Add replace rule
        </Button>
      </Disclosure>
      <Divider />
      <Disclosure
        onClick={() => {
          toggleCurrentView(View.DEV_TOOLS);
        }}
        open={currentView === View.DEV_TOOLS}
        title="Dev tools"
      >
        <Button onClick={reset} danger fullWidth>
          Reset
        </Button>
      </Disclosure>
    </Fragment>
  );
};

export default ComponentSetConfigurator;
