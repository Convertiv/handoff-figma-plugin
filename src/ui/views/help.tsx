import React from 'react';
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDownIcon } from '@radix-ui/react-icons';
import { ReactComponent as SettingsSliderThreeIcon } from '../assets/icons/settings-slider-three.svg';

export const HelpView: React.FunctionComponent = () => {
  return (
    <div style={{ padding: '32', maxHeight: '100%', overflow: 'auto'}}>
      <h2 style={{ marginBottom: '16'}}>Handoff Help</h2>
      <div className="option-row">
        <div>
          <h5>Getting Started</h5>
          <p>Introduction to Handoff concept and what can be achieved.</p>
          <p style={{ margin: '18px 0 -10px 0' }}>More information:</p>
          <p><a href="#">handoff.com/docs</a></p>
        </div>
        <div>
          <Accordion.Root className="AccordionRoot" type="single" defaultValue="item-1" collapsible>
            <Accordion.Item className="AccordionItem" value="item-1">
              <Accordion.Header className="AccordionHeader">
                <Accordion.Trigger className="AccordionTrigger">
                  <div>
                    <ChevronDownIcon className="AccordionChevron" aria-hidden />
                    What is Handoff?
                  </div>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="AccordionContent">
                <div className="AccordionContentText">
                  <p><a href="https://www.handoff.com/" target="blank">Handoff</a> is set of open-source, end-to-end workflow tools for design and development teams looking to streamline their use of Figma design systems.</p>
                </div>
              </Accordion.Content>
            </Accordion.Item>
            <Accordion.Item className="AccordionItem" value="item-2">
              <Accordion.Header className="AccordionHeader">
                <Accordion.Trigger className="AccordionTrigger">
                  <div>
                    <ChevronDownIcon className="AccordionChevron" aria-hidden />
                    Is Handoff for me?
                  </div>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="AccordionContent">
                <div className="AccordionContentText">
                  <p>Whether you are a designer or a developer looking to leverage design systems and design tokens in your workflow, we hope you’ll find Handoff a great tool.</p>
                </div>
              </Accordion.Content>
            </Accordion.Item>
            <Accordion.Item className="AccordionItem" value="item-3">
              <Accordion.Header className="AccordionHeader">
                <Accordion.Trigger className="AccordionTrigger">
                  <div>
                    <ChevronDownIcon className="AccordionChevron" aria-hidden />
                    What is this Figma plugin for?
                  </div>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="AccordionContent">
                <div className="AccordionContentText">
                  <p>The plugin helps you annotate your design system by marking components that are ready to be used along with which attributes should be extracted from which layer.</p>
                </div>
              </Accordion.Content>
            </Accordion.Item>
          </Accordion.Root>
        </div>
      </div>
      <div className="option-row">
        <div>
          <h5>Using the Plugin</h5>
          <p>Everything you need to know about this Figma plugin features.</p>
        </div>
        <div>
          <Accordion.Root className="AccordionRoot" type="single" collapsible>
            <Accordion.Item className="AccordionItem" value="item-1">
              <Accordion.Header className="AccordionHeader">
                <Accordion.Trigger className="AccordionTrigger">
                  <div>
                    <ChevronDownIcon className="AccordionChevron" aria-hidden />
                    How do I add a component to Handoff?
                  </div>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="AccordionContent">
                <div className="AccordionContentText">
                  <p>The left-hand side of the components screen has a list of your defined components. The right-hand side is where you define parts that make up your component, along with any styling properties you want to have tokenized.</p>
                  <p>
                    <ol>
                      <li>You can add a component by clicking on the “Add Component” link at the bottom of the left-hand list.</li>
                      <li>This brings up a list of all component sets in your Figma file. By checking off components you want tokenized, they are added to the list, where you can proceed to define their constituent parts.</li>
                      <li>For each component, you can select layers on your canvas and add them to the component by clicking the “Add Part”  button on the right-hand side.</li>
                      <li>For more details, we suggest you check out the <a href="https://www.handoff.com/docs/overview/quickstart/" target="blank">quick-start</a>.</li>
                    </ol>
                  </p>
                </div>
              </Accordion.Content>
            </Accordion.Item>
            <Accordion.Item className="AccordionItem" value="item-2">
              <Accordion.Header className="AccordionHeader">
                <Accordion.Trigger className="AccordionTrigger">
                  <div>
                    <ChevronDownIcon className="AccordionChevron" aria-hidden />
                    How is the final token naming structure defined?
                  </div>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="AccordionContent">
                <div className="AccordionContentText">
                  <p>In the "Component Options" <span>(<SettingsSliderThreeIcon/>)</span> tab, you can customize how design tokens are named within your project. The "Naming Structure" section allows you to interactively reorder and toggle items on or off that are used in the final token name. This affects the order in which component names and their variations appear when tokens are generated.</p>
                  <p>For example, if the order is set to "Component, Type, State", a button in a hover state might be named as button-primary-hover.</p>
                  <p>By dragging to reorder these components, you can tailor the naming conventions to suit your project's needs. Default settings use the AWS style dictionary naming conventions, but you can adjust these to suit your needs.</p>
                </div>
              </Accordion.Content>
            </Accordion.Item>
            <Accordion.Item className="AccordionItem" value="item-3">
              <Accordion.Header className="AccordionHeader">
                <Accordion.Trigger className="AccordionTrigger">
                  <div>
                    <ChevronDownIcon className="AccordionChevron" aria-hidden />
                    Can I automate token extraction with my project?
                  </div>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="AccordionContent">
                <div className="AccordionContentText">
                  <p>Yes! By leveraging <a href="https://www.handoff.com/docs/developers/" target="blank">Handoff CLI</a> you can extract tokens and perform additional processing if needed. You can utilize the command tools with your CI/CD pipeline for full effect.</p>
                </div>
              </Accordion.Content>
            </Accordion.Item>
            <Accordion.Item className="AccordionItem" value="item-4">
              <Accordion.Header className="AccordionHeader">
                <Accordion.Trigger className="AccordionTrigger">
                  <div>
                    <ChevronDownIcon className="AccordionChevron" aria-hidden />
                    Why are Figma styles supported but not variables?
                  </div>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="AccordionContent">
                <div className="AccordionContentText">
                  <p>While Figma variables are on our roadmap, we feel generating foundational tokens from styles is a good starting point for most teams and individuals looking to tokenize their designs. It’s a feature we’ve been relying on for a couple of years internally, before Figma variables were available and had complete support for things like typography.</p>
                </div>
              </Accordion.Content>
            </Accordion.Item>
          </Accordion.Root>
        </div>
      </div>
      <div className="option-row">
        <div>
          <h5>About Handoff</h5>
          <p>General project info and where to look if you need help.</p>
        </div>
        <div>
          <Accordion.Root className="AccordionRoot" type="single" collapsible>
            <Accordion.Item className="AccordionItem" value="item-1">
              <Accordion.Header className="AccordionHeader">
                <Accordion.Trigger className="AccordionTrigger">
                  <div>
                    <ChevronDownIcon className="AccordionChevron" aria-hidden />
                    Is Handoff free for commercial usage?
                  </div>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="AccordionContent">
                <div className="AccordionContentText">
                  <p>Yes, no strings attached! We’re releasing all of the Handoff tools under the <a href="https://en.wikipedia.org/wiki/MIT_License" target="blank">MIT license.</a></p>
                </div>
              </Accordion.Content>
            </Accordion.Item>
            <Accordion.Item className="AccordionItem" value="item-2">
              <Accordion.Header className="AccordionHeader">
                <Accordion.Trigger className="AccordionTrigger">
                  <div>
                    <ChevronDownIcon className="AccordionChevron" aria-hidden />
                    How can I request a feature or contribute?
                  </div>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="AccordionContent">
                <div className="AccordionContentText">
                  <p>We welcome collaboration, issues, feature requests, pull requests, and any contributions. We encourage you to create an issue in our <a href="https://github.com/Convertiv/handoff-app" target="blank">GitHub repo</a> and don’t worry about it being too detailed.</p>
                </div>
              </Accordion.Content>
            </Accordion.Item>
            <Accordion.Item className="AccordionItem" value="item-3">
              <Accordion.Header className="AccordionHeader">
                <Accordion.Trigger className="AccordionTrigger">
                  <div>
                    <ChevronDownIcon className="AccordionChevron" aria-hidden />
                    What if I need additional help?
                  </div>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="AccordionContent">
                <div className="AccordionContentText">
                  <p>We wrote up extensive <a href="https://www.handoff.com/docs/" target="blank">documentation</a> over on <a href="https://www.handoff.com" target="blank">handoff.com</a>. It should cover most questions but it assumes some prerequisite knowledge, like how to use Figma or the command line. You will also need to be familiar with general concepts of design systems, tokens and components.</p>
                </div>
              </Accordion.Content>
            </Accordion.Item>
            <Accordion.Item className="AccordionItem" value="item-4">
              <Accordion.Header className="AccordionHeader">
                <Accordion.Trigger className="AccordionTrigger">
                  <div>
                    <ChevronDownIcon className="AccordionChevron" aria-hidden />
                    Who built Handoff and this plugin?
                  </div>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="AccordionContent">
                <div className="AccordionContentText">
                  <p>Handoff is a tool we use internally for our day-to-day projects at <a href="https://www.convertiv.com" target="blank">Convertiv</a>. In our experience, design systems and design tokens greatly increase productivity, although they sometimes require additional complexity to make everything work just right. We’ve decided to publish our tools as open-source to help other teams embrace the revolution. We're constantly building new features and expanding what it can do. We’d love to chat if you have a use case that hasn’t quite been met.</p>
                </div>
              </Accordion.Content>
            </Accordion.Item>
          </Accordion.Root>
        </div>
      </div>
      <div className="option-row" style={{ marginBottom: '-20px', display: 'flex', justifyContent: 'space-between', padding: '5px 0 0 0' }}>
        <small>Created by <a href="https://www.convertiv.com/" target="_blank">Convertiv</a></small>
        <small>version {__HANDOFF_PLUGIN_VERSION__}</small>
      </div>
    </div>
  );
};

export default HelpView;