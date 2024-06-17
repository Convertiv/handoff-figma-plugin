# Handoff Figma Plugin

This repository contains the source code for the Handoff Figma Plugin. The plugin is used in conjunction with the Handoff CLI to streamline the handoff process between designer and developer teams. You can use the plugin to define components and their parts in Figma, and then export your design decisions as tokens that can be used in your various codebases. More information and the docs are available [here](https://www.handoff.com/docs/).

You can install the plugin from the Figma Community [here](todo).

## Contributor Quickstart

- Run `yarn` to install dependencies.
- Run `yarn build:watch` to start webpack in watch mode.
- Open `Figma` -> `Plugins` -> `Development` -> `Import plugin from manifest...` and choose `manifest.json` file from this repo.

## Development
In line with the Figma [plugin environment](https://www.figma.com/plugin-docs/how-plugins-run/), the source code is organized into three main parts within the `src` directory. The `ui` directory contains the React components that make up the plugin's user interface. The `main` directory contains the code that interfaces with Figma's plugin API. The `common` directory contains shared code that is used by both the `ui` and `main` parts of the plugin.

The UI and main parts of the plugin communicate with each other using additional abstractions on top of the Figma [postMessage API](https://www.figma.com/plugin-docs/api/properties/figma-ui-postmessage/). There is both a message bus and an RPC implementation available; messages are useful when you require decoupled notifications to flow from the separate parts of the plugin and RPC allows you to neatly handle return values. Both implementations offer type safety and leverage shared definitions in the `common` directory.

## Toolings

This repo is using:

- React + Webpack
- TypeScript
- Radix-UI components
- Framer Motion for UI animations
- SCSS for styling
- Prettier pre-commit hook
