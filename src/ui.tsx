import { MiddleAlign, render } from "@create-figma-plugin/ui";
import { on } from "@create-figma-plugin/utilities";
import { Fragment, h } from "preact";
import { useState } from "preact/hooks";
import { ISelection } from "./types";
import ComponentSetConfigurator from "./components/ComponentSetConfigurator";
import ComponentNodeConfigurator from "./components/ComponentNodeConfigurator";

function Plugin() {
  const [selection, setSelection] = useState<ISelection | null | undefined>();

  const handleSelectionChange = (selection: ISelection[] | undefined) => {
    setSelection(selection ? selection[0] ?? null : undefined);
  };

  on("SELECTION_CHANGE", handleSelectionChange);

  if (selection === undefined) {
    return <MiddleAlign>Select a node to start.</MiddleAlign>;
  }

  if (!selection) {
    return <MiddleAlign>No actions are available for this node.</MiddleAlign>;
  }

  return (
    <Fragment>
      {selection.type === "COMPONENT_SET" ? (
        <ComponentSetConfigurator selection={selection} />
      ) : (
        <ComponentNodeConfigurator selection={selection} />
      )}
    </Fragment>
  );
}

export default render(Plugin);
