import { IComponentSetMetadata, IHandoffComponentNode } from "../../common/types";
import { getMetadata } from "./metadata";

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

export function getPathRelativeToComponentSet(node: BaseNode): string {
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
    const metadata = getMetadata(node.id, "settings");
    console.log("name of the node", node.name, metadata.name);
    componentSets.push({
      name: metadata.name? metadata.name : node.name,
      description: node.description,
      node: {
        id: node.id,
        name: node.name
      },
      metadata,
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