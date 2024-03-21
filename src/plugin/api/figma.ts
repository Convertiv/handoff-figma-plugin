import { IComponentSetMetadata, ISelection, IState } from "../../common/types";
import { getMetadata, getDefaultMetadata, refreshMetadata } from "./metadata";
import { getHandoffComponents, getParentComponentSetNode, getPathRelativeToComponentSet, isWithinComponentSet } from "./nodes";

export function getCurrentPageSelection() {
  return figma.currentPage.selection.length > 0
    ? figma.currentPage.selection
        .filter(
          (selectedNode) =>
            selectedNode.type === "COMPONENT_SET" ||
            isWithinComponentSet(selectedNode)
        )
        .map((selectedNode) => {
          const componentSetNode =
            selectedNode.type === "COMPONENT_SET"
              ? selectedNode
              : getParentComponentSetNode(selectedNode)!;

          const variantProperties = componentSetNode.variantGroupProperties;

          const path = getPathRelativeToComponentSet(selectedNode);
          const metadata =
            getMetadata<IComponentSetMetadata>(
              componentSetNode.id,
              "settings"
            ) ?? getDefaultMetadata();

          refreshMetadata(metadata, variantProperties);

          return {
            id: selectedNode.id,
            type: selectedNode.type,
            name: selectedNode.name,
            path,
            variantProperties,
            metadata,
          } as ISelection;
        })
    : undefined;
}

export function getCurrentState(): IState {
  const components = getHandoffComponents(figma.root);
  const selection = getCurrentPageSelection();

  return {
    components,
    selection
  }
}