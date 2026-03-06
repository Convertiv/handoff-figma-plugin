import { SceneNodeTypes } from ".";

export function isDocument(node: BaseNode): node is DocumentNode {
  return node.type === "DOCUMENT";
}

export function isFrame(node: BaseNode): node is FrameNode {
  return node.type === "FRAME";
}

export function isComponent(node: BaseNode): node is ComponentNode {
  return node.type === "COMPONENT";
}

export function isComponentSet(node: BaseNode): node is ComponentSetNode {
  return node.type === "COMPONENT_SET";
}

export function isSceneNode(node: BaseNode): node is SceneNode {
  return SceneNodeTypes.includes(node.type);
}

export function isPageNode(node: BaseNode): node is PageNode {
  return node.type === "PAGE";
}

export function isSliceNode(node: BaseNode): node is SliceNode {
  return node.type === "SLICE";
}

export function isTextNode(node: BaseNode): node is TextNode {
  return node.type === "TEXT";
}

export function isInstance(node: BaseNode): node is InstanceNode {
  return node.type === "INSTANCE";
}

export function hasChildren<T extends BaseNode>(node: T): node is T & ChildrenMixin {
  return "children" in node;
}

export const NodeGuards = [isDocument, isFrame, isComponent, isComponentSet, isSceneNode, isPageNode, isSliceNode];

export function inferNodeType<T extends BaseNode> (node: T): T | never {
  for (const guard of NodeGuards) {
    if (guard(node)) {
      return node;
    } else {
      return node;
    }
  }
}