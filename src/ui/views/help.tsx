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
                  <p><strong>Handoff is an open-source project</strong> and a Figma plugin that allows teams to automate their component token handoff and token management.</p>
                  <p>Handoff is an open-source project and a Figma plugin that allows teams to automate their component token handoff and token management.</p>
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
                  <p>Yes.</p>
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
                  <p>Yes.</p>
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
                  <p>Screenshot, component set requirement and description.</p>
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
                  <p>Each component can have a unique naming token structure. When inside a component view, open the <span><SettingsSliderThreeIcon/>Options</span> tab.</p>
                  <code>--button-primary-hover</code>
                  <p>You can have Handoff export a different naming structure.</p>
                  <code>--button-hover-primary</code>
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
                  <p>Yes. It adheres to the WAI-ARIA design pattern.</p>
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
                  <p>Yes. It adheres to the WAI-ARIA design pattern.</p>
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
                  <p>Yes MIT</p>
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
                  <p>Skill / knowledge required, github link to repo</p>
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
                  <p>Three sections... link to docs, report a bug on github, convertiv com lander for extra</p>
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
                  <p>Convertiv info</p>
                </div>
              </Accordion.Content>
            </Accordion.Item>
          </Accordion.Root>
        </div>
      </div>
      <div className="option-row" style={{ marginBottom: '-20px', display: 'flex', justifyContent: 'space-between', padding: '5px 0 0 0' }}>
        <small>Created by Convertiv LLC</small>
        <small>version 0.9.1</small>
      </div>
    </div>
  );
};

export default HelpView;