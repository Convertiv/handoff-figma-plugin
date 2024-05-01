import { IHandoffComponentNode, UiBaseNode } from "../../common/types";
import { isComponentSet, isPageNode, hasChildren, isSliceNode } from "../../common/types/node-guards";
import { getHandoffMetadata } from "./metadata";

export function getParentComponentSetNode(node: BaseNode): ComponentSetNode | null {
  if (isComponentSet(node)) {
    return node;
  }
  
  let parent = node.parent;

  while (parent) {
    if (isComponentSet(parent)) {
      return parent;
    }
    parent = parent.parent;
  }

  return null;
}

export function getPathRelativeToParentComponentSet(node: BaseNode): string | null {

  if (!getParentComponentSetNode(node)) {
    return null;
  }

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

  // We're already at the top level
  if (path == "") {
    return "$";
  }

  return path;
}

export function getPageNodeForNode(node: BaseNode): PageNode | null {
  let parent = node.parent;

  while (parent) {
    if (isPageNode(parent)) {
      return parent;
    }
    parent = parent.parent;
  }

  return null;
}

// Convenience wrapper to handle deprication in the future
export function getNodeById(nodeId: string): BaseNode | null {
  // TODO: sync version was marked as deprecated
  // Details here: https://www.figma.com/plugin-docs/api/figma/#getnodebyid
  // Might need to replace with figma.getNodeByIdAsync() or figma.findOne()
  return figma.getNodeById(nodeId);
}

export function getUiBaseNodeById(nodeId: string): UiBaseNode | null {
  const node = getNodeById(nodeId);
  const path = getPathRelativeToParentComponentSet(node as BaseNode);
  
  return {
    id: node.id,
    name: node.name,
    type: node.type,
    path,
  }
}

export function getNodeByPath(startNode: BaseNode, path: string): UiBaseNode | null {
  const pathSegments = path.split(" > ");
  let currentNode: BaseNode & ChildrenMixin;
  if (!isComponentSet(startNode)) {
    throw new Error("Start node must be a component set");
  }

  if (hasChildren(startNode)) {
    currentNode = startNode;
  } else {
    currentNode = getNodeById((startNode as BaseNode).id) as BaseNode & ChildrenMixin;
  }

  for (const segment of pathSegments) {
    if (segment.startsWith("$")) {
      continue;
    }

    const match = segment.match(/(\w+)\[name="(.+)"\]/);
    if (match) {
      const type = match[1];
      const name = match[2];
      let foundNode: BaseNode | null = null;
      const searchNode = (node: BaseNode & ChildrenMixin) => {
        for (const child of node.children) {
          if (child.type === type && child.name === name) {
            foundNode = child;
            break;
          }
          if (hasChildren(child)) {
            searchNode(child as BaseNode & ChildrenMixin);
          }
          if (foundNode) {
            break;
          }
        }
      };
      searchNode(currentNode);

      if (!foundNode) {
        return null;
      }

      if (!isSliceNode(foundNode)) {
        currentNode = foundNode as BaseNode & ChildrenMixin;
      }
    }
  }

  if (currentNode) {
    const currentNodePath = getPathRelativeToParentComponentSet(currentNode);

    return {
      id: currentNode.id,
      name: currentNode.name,
      type: currentNode.type,
      path: currentNodePath,
    };
  }
}

export function isWithinComponentSet(node: BaseNode): boolean {
  return !!getParentComponentSetNode(node);
}

export function findParent<T>(node: BaseNode, searchFn: (node: any) => node is T): T | null {
  let parent = node.parent;

  while (parent) {
    if (searchFn(parent)) {
      return parent;
    }
    parent = parent.parent;
  }

  return null;
}

export function findDescendant<T>(node: BaseNode, searchFn: (node: any) => node is T): T | null {
  if (hasChildren(node)) {
    for (const child of node.children) {
      if (searchFn(child)) {
        return child;
      }
      if (hasChildren(child)) {
        const found = findDescendant(child, searchFn);
        if (found) {
          return found;
        }
      }
    }
  }

  return null;
}
  

export function getHandoffComponents(node: BaseNode): IHandoffComponentNode[] {
  const componentSets = getComponentSets(node).filter((componentSet) => componentSet.metadata.exposed);

  return componentSets;
};

// TODO: there is a perfomance impact here because of the recursion and parsing all document pages
// A full parse on some document takes a second and creates lag on updates
// We should figure out an impact on UI performance and consider caching ComponentSet nodes
// Details https://www.figma.com/plugin-docs/accessing-document/#full-document-traversal
export function getComponentSets(node: BaseNode, level = 0): IHandoffComponentNode[] {
  let componentSets: IHandoffComponentNode[] = [];
  
  if (isComponentSet(node)) {
    const metadata = getHandoffMetadata(node);

    // variantGroupProperties can be malformed due to user error in Figma, which throws an exception
    try {
      componentSets.push({
        ...node,
        metadata,
        id: node.id,
        name: node.name,
        description: node.description,
        variantGroupProperties: node.variantGroupProperties,
      });
    } catch (error) {
      console.error(`Node ${node.id}, named ${node.name}:`, error);
    }
    
  }

  if (level < 20 && 'children' in node) {
    for (const child of node.children) {
      const childComponentSets = getComponentSets(child, level + 1);
      componentSets = componentSets.concat(childComponentSets);
    }
  }
  return componentSets;
}