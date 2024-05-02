import { ISelection, IState } from "../../common/types";
import { isComponentSet } from "../../common/types/node-guards";
import { getExposedComponents, getPageNodeForNode, getParentComponentSetNode, getPathRelativeToParentComponentSet } from "./nodes";

export function getCurrentPageSelection(): ISelection[] {
  if (figma.currentPage.selection.length > 0) {
    return figma.currentPage.selection
      .map((selectedNode) => {

        return {
          nodeId: selectedNode.id,
          componentSetId: isComponentSet(selectedNode) ? selectedNode.id : getParentComponentSetNode(selectedNode)?.id ?? null,
          pageNodeId: getPageNodeForNode(selectedNode)?.id ?? null,
          path: getPathRelativeToParentComponentSet(selectedNode),
        } as ISelection;
      });
  } else {
    return undefined;
  }
}

export async function getCurrentState(): Promise<IState> {
  const components = await getExposedComponents();
  const selection = getCurrentPageSelection();
  return {
    components,
    selection
  }
}