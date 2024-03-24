import { IComponentSetMetadata, IHandoffComponentNode } from "../../common/types";
import { getHandoffMetadata, getMetadata } from "./metadata";

export function getParentComponentSetNode(node: BaseNode) {
  let parent = node.parent;

  while (parent) {
    if (isComponentSet(parent)) {
      return parent;
    }
    parent = parent.parent;
  }

  return null;
}

export function getPathRelativeToParentComponentSet(node: BaseNode): string {
  let path = "";
  let currentNode = node;

  while (
    currentNode &&
    !isComponentSet(currentNode) &&
    currentNode.parent
  ) {
    path = path !== "" ? ` > ${path}` : path;
    path =
      isComponentSet(currentNode.parent)
        ? `$${path}`
        : `${currentNode.type}[name="${currentNode.name}"]${path}`;
    currentNode = currentNode.parent;
  }

  return path;
}

export function isWithinComponentSet(node: BaseNode): boolean {
  return !!getParentComponentSetNode(node);
}

export function isComponentSet(node: BaseNode): node is ComponentSetNode {
  return node.type === "COMPONENT_SET";
}

export function getHandoffComponents(node: BaseNode): IHandoffComponentNode[] {
  const componentSets = getComponentSets(node).filter((componentSet) => componentSet.metadata.exposed);

  return componentSets;
};

export function getComponentSets(node: BaseNode): IHandoffComponentNode[] {
  let componentSets: IHandoffComponentNode[] = [];
  if (isComponentSet(node)) {
    const metadata = getHandoffMetadata(node);
    
    componentSets.push({
      ...node,
      metadata,
      id: node.id,
      name: metadata.name? metadata.name : node.name,
      description: node.description,
      variantGroupProperties: node.variantGroupProperties,
    });
  }

  if ('children' in node) {
    for (const child of node.children) {
      const childComponentSets = getComponentSets(child);
      componentSets = componentSets.concat(childComponentSets);
    }
  }
  return componentSets;
}