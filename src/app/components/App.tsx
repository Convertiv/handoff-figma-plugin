import '@radix-ui/themes/styles.css';

import React from 'react';
// import logo from '../assets/logo.svg';
import circleQuestionmarkIcon from '../assets/icons/circle-questionmark.svg';
import circleQuestionmarkFilledIcon from '../assets/icons/circle-questionmark-filled.svg';
import cubeIcon from '../assets/icons/cube.svg';
import cubeFilledIcon from '../assets/icons/cube-filled.svg';
import gridIcon from '../assets/icons/grid.svg';
import gridFilledIcon from '../assets/icons/grid-filled.svg';
import settingsSliderIcon from '../assets/icons/settings-slider.svg';
import { Theme, Text, Tabs, Box } from '@radix-ui/themes';
import * as Accordion from '@radix-ui/react-accordion';
import { AccordionContent, AccordionTrigger } from './elements/accordion';
import { CheckIcon } from '@radix-ui/react-icons';
import * as Checkbox from '@radix-ui/react-checkbox';
import * as Separator from '@radix-ui/react-separator';

import '../styles/ui.scss';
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
      <Tabs.Root defaultValue="components" className="main-wrapper">
        <Tabs.List className="main-nav">
          <div>
            <Tabs.Trigger value="components"><img src={cubeIcon} /><img className="icon-active" src={cubeFilledIcon} />Components</Tabs.Trigger>
            <Tabs.Trigger value="foundations"><img src={gridIcon} /><img className="icon-active" src={gridFilledIcon} />Foundations</Tabs.Trigger>
          </div>
          <div>
						<Tabs.Trigger value="help"><img src={circleQuestionmarkIcon} /><img className="icon-active" src={circleQuestionmarkFilledIcon} />Help</Tabs.Trigger>
						<Tabs.Trigger value="settings"><img src={settingsSliderIcon} />Settings</Tabs.Trigger>
          </div>
        </Tabs.List>

        <Box>
          <Tabs.Content value="components">
						<Tabs.Root orientation="vertical" className="main-content" defaultValue="alerts">
							<Tabs.List className="side-nav">
								<Tabs.Trigger value="alerts">Alerts</Tabs.Trigger>
								<Tabs.Trigger value="badges">Badges</Tabs.Trigger>
								<Tabs.Trigger value="buttons">Buttons</Tabs.Trigger>
								<Tabs.Trigger value="checkbox">Checkbox</Tabs.Trigger>
								<Tabs.Trigger value="modal">Modal</Tabs.Trigger>
								<Tabs.Trigger value="input-fields">Input Field</Tabs.Trigger>
								<Tabs.Trigger value="select">Select</Tabs.Trigger>
								<div className="side-nav__bottom">
									<p>All components inside the current Figma project.</p>
									<a href="#">Add Component</a>
								</div>
							</Tabs.List>
							<div>
								<Tabs.Content value="alerts">
									<h2>Alerts</h2>
									<p>Used to communicate a state that affects a system, feature or page.</p>
									<Separator.Root className="SeparatorRoot" style={{ margin: '18px 0' }} />
									<div className="content-split">
										<div>
											<p style={{ marginBottom: '12px' }}>Parts</p>
											<Accordion.Root className="AccordionRoot" type="single" defaultValue="item-1" collapsible>
												<Accordion.Item className="AccordionItem" value="item-1">
													<AccordionTrigger>
														Label
													</AccordionTrigger>
													<AccordionContent>
														<div className="checkbox-grid">
															<div className="checkbox-wrapper">
																<Checkbox.Root className="CheckboxRoot" defaultChecked id="background">
																	<Checkbox.Indicator className="CheckboxIndicator">
																		<CheckIcon />
																	</Checkbox.Indicator>
																</Checkbox.Root>
																<label className="Label" htmlFor="background">
																	Background
																</label>
															</div>
															<div className="checkbox-wrapper">
																<Checkbox.Root className="CheckboxRoot" defaultChecked id="border">
																	<Checkbox.Indicator className="CheckboxIndicator">
																		<CheckIcon />
																	</Checkbox.Indicator>
																</Checkbox.Root>
																<label className="Label" htmlFor="border">
																	Border
																</label>
															</div>
															<div className="checkbox-wrapper">
																<Checkbox.Root className="CheckboxRoot" defaultChecked id="border">
																	<Checkbox.Indicator className="CheckboxIndicator">
																		<CheckIcon />
																	</Checkbox.Indicator>
																</Checkbox.Root>
																<label className="Label" htmlFor="border">
																	Typography
																</label>
															</div>
															<div className="checkbox-wrapper">
																<Checkbox.Root className="CheckboxRoot" defaultChecked id="border">
																	<Checkbox.Indicator className="CheckboxIndicator">
																		<CheckIcon />
																	</Checkbox.Indicator>
																</Checkbox.Root>
																<label className="Label" htmlFor="border">
																	Spacing
																</label>
															</div>
															<div className="checkbox-wrapper">
																<Checkbox.Root className="CheckboxRoot" defaultChecked id="border">
																	<Checkbox.Indicator className="CheckboxIndicator">
																		<CheckIcon />
																	</Checkbox.Indicator>
																</Checkbox.Root>
																<label className="Label" htmlFor="border">
																	Fill
																</label>
															</div>
															<div className="checkbox-wrapper">
																<Checkbox.Root className="CheckboxRoot" defaultChecked id="border">
																	<Checkbox.Indicator className="CheckboxIndicator">
																		<CheckIcon />
																	</Checkbox.Indicator>
																</Checkbox.Root>
																<label className="Label" htmlFor="border">
																	Effect
																</label>
															</div>
															<div className="checkbox-wrapper">
																<Checkbox.Root className="CheckboxRoot" defaultChecked id="border">
																	<Checkbox.Indicator className="CheckboxIndicator">
																		<CheckIcon />
																	</Checkbox.Indicator>
																</Checkbox.Root>
																<label className="Label" htmlFor="border">
																	Opacity
																</label>
															</div>
															<div className="checkbox-wrapper">
																<Checkbox.Root className="CheckboxRoot" defaultChecked id="border">
																	<Checkbox.Indicator className="CheckboxIndicator">
																		<CheckIcon />
																	</Checkbox.Indicator>
																</Checkbox.Root>
																<label className="Label" htmlFor="border">
																	Size
																</label>
															</div>
														</div>
													</AccordionContent>
												</Accordion.Item>
												<Accordion.Item className="AccordionItem" value="item-2">
													<AccordionTrigger>Background</AccordionTrigger>
													<AccordionContent>
														<div className="checkbox-grid">
															<div className="checkbox-wrapper">
																<Checkbox.Root className="CheckboxRoot" defaultChecked id="background">
																	<Checkbox.Indicator className="CheckboxIndicator">
																		<CheckIcon />
																	</Checkbox.Indicator>
																</Checkbox.Root>
																<label className="Label" htmlFor="background">
																	Background
																</label>
															</div>
															<div className="checkbox-wrapper">
																<Checkbox.Root className="CheckboxRoot" defaultChecked id="border">
																	<Checkbox.Indicator className="CheckboxIndicator">
																		<CheckIcon />
																	</Checkbox.Indicator>
																</Checkbox.Root>
																<label className="Label" htmlFor="border">
																	Border
																</label>
															</div>
														</div>
													</AccordionContent>
												</Accordion.Item>
												<Accordion.Item className="AccordionItem" value="item-3">
													<AccordionTrigger>Link</AccordionTrigger>
													<AccordionContent>
														<div className="checkbox-grid">
															<div className="checkbox-wrapper">
																<Checkbox.Root className="CheckboxRoot" defaultChecked id="background">
																	<Checkbox.Indicator className="CheckboxIndicator">
																		<CheckIcon />
																	</Checkbox.Indicator>
																</Checkbox.Root>
																<label className="Label" htmlFor="background">
																	Background
																</label>
															</div>
															<div className="checkbox-wrapper">
																<Checkbox.Root className="CheckboxRoot" defaultChecked id="border">
																	<Checkbox.Indicator className="CheckboxIndicator">
																		<CheckIcon />
																	</Checkbox.Indicator>
																</Checkbox.Root>
																<label className="Label" htmlFor="border">
																	Border
																</label>
															</div>
														</div>
													</AccordionContent>
												</Accordion.Item>
											</Accordion.Root>
										</div>

										<div>
											<p style={{ marginBottom: '12px' }}>Token Structure</p>
											<div className="drag-and-drop">
												<ul>
													<li>
														<div className="checkbox-wrapper">
															<Checkbox.Root className="CheckboxRoot" defaultChecked id="component">
																<Checkbox.Indicator className="CheckboxIndicator">
																	<CheckIcon />
																</Checkbox.Indicator>
															</Checkbox.Root>
															<label className="Label" htmlFor="component">
																component
															</label>
															<span className="drag-handle"></span>
														</div>
													</li>
													<li>
														<div className="checkbox-wrapper">
															<Checkbox.Root className="CheckboxRoot" defaultChecked id="type">
																<Checkbox.Indicator className="CheckboxIndicator">
																	<CheckIcon />
																</Checkbox.Indicator>
															</Checkbox.Root>
															<label className="Label" htmlFor="type">
																type
															</label>
															<span className="drag-handle"></span>
														</div>
													</li>
													<li>
														<div className="checkbox-wrapper">
															<Checkbox.Root className="CheckboxRoot" defaultChecked id="part">
																<Checkbox.Indicator className="CheckboxIndicator">
																	<CheckIcon />
																</Checkbox.Indicator>
															</Checkbox.Root>
															<label className="Label" htmlFor="part">
																part
															</label>
															<span className="drag-handle"></span>
														</div>
													</li>
													<li>
														<div className="checkbox-wrapper">
															<Checkbox.Root className="CheckboxRoot" defaultChecked id="state">
																<Checkbox.Indicator className="CheckboxIndicator">
																	<CheckIcon />
																</Checkbox.Indicator>
															</Checkbox.Root>
															<label className="Label" htmlFor="state">
																state
															</label>
															<span className="drag-handle"></span>
														</div>
													</li>
												</ul>
											</div>
										</div>

									</div>
								</Tabs.Content>
								<Tabs.Content value="badges">
									<h2>Badges</h2>
									<p>Used to communicate a state that affects a system, feature or page.</p>
									<Separator.Root className="SeparatorRoot" style={{ margin: '18px 0' }} />
								</Tabs.Content>
								<Tabs.Content value="buttons">
									<h2>Buttons</h2>
									<p>Buttons allow users to take actions and make choices, with a single click.</p>
									<Separator.Root className="SeparatorRoot" style={{ margin: '18px 0' }} />
								</Tabs.Content>
								<Tabs.Content value="checkbox">
									<h2>Checkbox</h2>
									<p>Checkboxes create an on/off boolean switch that can be built into array.</p>
									<Separator.Root className="SeparatorRoot" style={{ margin: '18px 0' }} />
								</Tabs.Content>
							</div>
						</Tabs.Root>
          </Tabs.Content>

          <Tabs.Content value="foundations">
						<Tabs.Root orientation="vertical" className="main-content" defaultValue="border-radius">
							<Tabs.List className="side-nav">
								<Tabs.Trigger value="border-radius">Border Radius</Tabs.Trigger>
								<Tabs.Trigger value="colors">Colors</Tabs.Trigger>
								<Tabs.Trigger value="shadows">Shadows</Tabs.Trigger>
								<Tabs.Trigger value="typography">Typography</Tabs.Trigger>
								<div className="side-nav__bottom">
									<p>All styles defined inside the current Figma project.</p>
								</div>
							</Tabs.List>
							<div>
								<Tabs.Content value="border-radius">
									<h2>Border Radius</h2>
									<p>System of colors built out of main brand colors and adjusted for web.</p>
									<Separator.Root className="SeparatorRoot" style={{ margin: '18px 0' }} />
									<p>TODO:
									<ul>
										<li>Display border categories</li>
										<li>Display border</li>
										<li>Display border CSS variables</li>
									</ul></p>
								</Tabs.Content>
								<Tabs.Content value="colors">
									<h2>Colors</h2>
									<p>System of colors built out of main brand colors and adjusted for web.</p>
									<Separator.Root className="SeparatorRoot" style={{ margin: '18px 0' }} />
									<p>TODO:
									<ul>
										<li>Display color categories</li>
										<li>Display colors</li>
										<li>Display color CSS variables</li>
									</ul></p>
									<span className="content-glow"></span>
								</Tabs.Content>
								<Tabs.Content value="shadows">
									<h2>Shadows</h2>
									<p>System of colors built out of main brand colors and adjusted for web.</p>
									<Separator.Root className="SeparatorRoot" style={{ margin: '18px 0' }} />
									<p>TODO:
									<ul>
										<li>Display shadow categories</li>
										<li>Display shadows</li>
										<li>Display shadow CSS variables</li>
									</ul></p>
								</Tabs.Content>
								<Tabs.Content value="typography">
									<h2>Typography</h2>
									<p>Typographic system establishes scale, sizes and weight of text.</p>
									<Separator.Root className="SeparatorRoot" style={{ margin: '18px 0' }} />
									<p>TODO:
									<ul>
										<li>Display text categories</li>
										<li>Display text values</li>
										<li>Display text CSS variables</li>
									</ul></p>
								</Tabs.Content>
								<Tabs.Content value="buttons">Buttons content</Tabs.Content>
							</div>
						</Tabs.Root>
          </Tabs.Content>

          <Tabs.Content value="help">
						<Text size="2">Handoff Help</Text>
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

          <Tabs.Content value="settings">
            <Text size="2">Future settings will go here.</Text>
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
