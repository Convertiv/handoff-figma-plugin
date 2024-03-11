import '@radix-ui/themes/styles.css';
import '../styles/ui.scss';

import React from 'react';
// import logo from '../assets/logo.svg';
import { Theme, Text, Tabs, Box } from '@radix-ui/themes';
import * as Accordion from '@radix-ui/react-accordion';
import { AccordionContent, AccordionTrigger } from './elements/accordion';

const App: React.FunctionComponent = () => {
  // const textbox = React.useRef<HTMLInputElement>(undefined);

  // const countRef = React.useCallback((element: HTMLInputElement) => {
  //   if (element) element.value = '5';
  //   textbox.current = element;
  // }, []);

  // const onCreate = () => {
  //   const count = parseInt(textbox.current.value, 10);
  //   parent.postMessage({ pluginMessage: { type: 'create-rectangles', count } }, '*');
  // };

  // const onCancel = () => {
  //   parent.postMessage({ pluginMessage: { type: 'cancel' } }, '*');
  // };

  React.useEffect(() => {
    // This is how we read messages sent from the plugin controller
    window.onmessage = (event) => {
      const { type, message } = event.data.pluginMessage;
      if (type === 'create-rectangles') {
        console.log(`Figma Says: ${message}`);
      }
    };
  }, []);

  return (
    <Theme>
      <Tabs.Root defaultValue="account">
        <Tabs.List>
          <Tabs.Trigger value="account">Account</Tabs.Trigger>
          <Tabs.Trigger value="documents">Documents</Tabs.Trigger>
          <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
        </Tabs.List>

        <Box px="4" pt="3" pb="2">
          <Tabs.Content value="account">
            <Accordion.Root className="AccordionRoot" type="single" defaultValue="item-1" collapsible>
              <Accordion.Item className="AccordionItem" value="item-1">
                <AccordionTrigger>Is it accessible?</AccordionTrigger>
                <AccordionContent>Yes. It adheres to the WAI-ARIA design pattern.</AccordionContent>
              </Accordion.Item>

              <Accordion.Item className="AccordionItem" value="item-2">
                <AccordionTrigger>Is it unstyled?</AccordionTrigger>
                <AccordionContent>
                  Yes. It's unstyled by default, giving you freedom over the look and feel.
                </AccordionContent>
              </Accordion.Item>

              <Accordion.Item className="AccordionItem" value="item-3">
                <AccordionTrigger>Can it be animated?</AccordionTrigger>
                <Accordion.Content className="AccordionContent">
                  <div className="AccordionContentText">Yes! You can animate the Accordion with CSS or JavaScript.</div>
                </Accordion.Content>
              </Accordion.Item>
            </Accordion.Root>
          </Tabs.Content>

          <Tabs.Content value="documents">
            <Text size="2">Access and update your documents.</Text>
          </Tabs.Content>

          <Tabs.Content value="settings">
            <Accordion.Root className="AccordionRoot" type="single" defaultValue="item-1" collapsible>
              <Accordion.Item className="AccordionItem" value="item-1">
                <AccordionTrigger>Is it accessible?</AccordionTrigger>
                <AccordionContent>Yes. It adheres to the WAI-ARIA design pattern.</AccordionContent>
              </Accordion.Item>

              <Accordion.Item className="AccordionItem" value="item-2">
                <AccordionTrigger>Is it unstyled?</AccordionTrigger>
                <AccordionContent>
                  Yes. It's unstyled by default, giving you freedom over the look and feel.
                </AccordionContent>
              </Accordion.Item>
            </Accordion.Root>
          </Tabs.Content>
        </Box>
      </Tabs.Root>
    </Theme>
    // <div>
    //   <img src={logo} />
    //   <h2>Rectangle Creator</h2>
    //   <p>
    //     Count: <input ref={countRef} />
    //   </p>
    //   <button id="create" onClick={onCreate}>
    //     Create
    //   </button>
    //   <button onClick={onCancel}>Cancel</button>
    // </div>
  );
};

export default App;
