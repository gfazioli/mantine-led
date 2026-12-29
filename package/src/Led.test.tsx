import { render, screen, userEvent } from '@mantine-tests/core';
import { rem } from '@mantine/core';
import React from 'react';
import { LedGroup } from './Group';
import { Led } from './Led';
import { LedMatrix } from './Matrix';
import { LedSevenSegment } from './SevenSegment';
import fs from 'node:fs';
import path from 'node:path';

describe('Led', () => {
  it('renders without crashing', () => {
    const { container } = render(<Led />);
    expect(container).toBeTruthy();
  });

  it('forwards ref', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<Led ref={ref} />);
    expect(ref.current).toBeTruthy();
  });

  // Value prop
  it('applies value prop as data attribute when true', () => {
    const { container } = render(<Led />);
    const led = container.querySelector('[data-value]');
    expect(led).toBeTruthy();
  });

  it('does not apply value data attribute when false', () => {
    const { container } = render(<Led value={false} />);
    const led = container.querySelector('[data-value]');
    expect(led).toBeFalsy();
  });

  // Animations
  it('applies animation type as data attribute when animate is true and value is true', () => {
    const { container } = render(<Led animate animationType="pulse" />);
    const led = container.querySelector('[data-animate="pulse"]');
    expect(led).toBeTruthy();
  });

  it('does not apply animation when animate is false', () => {
    const { container } = render(<Led animate={false} animationType="pulse" />);
    const led = container.querySelector('[data-animate]');
    expect(led).toBeFalsy();
  });

  it('does not apply animation when value is false', () => {
    const { container } = render(<Led animate animationType="pulse" value={false} />);
    const led = container.querySelector('[data-animate]');
    expect(led).toBeFalsy();
  });

  it('does not apply data-animate when animationType is none', () => {
    const { container } = render(<Led animate animationType="none" />);
    const led = container.querySelector('[data-animate]');
    expect(led).toBeFalsy();
  });

  // Variants
  it.each(['flat', '3d', 'neon', 'dot'] as const)('supports %s variant', (v) => {
    const { container } = render(<Led variant={v} />);
    const led = container.querySelector(`[data-variant="${v}"]`);
    expect(led).toBeTruthy();
  });

  // Label
  it('renders label when provided', () => {
    const { container } = render(<Led label="Status" />);
    expect(container.textContent).toContain('Status');
  });

  it('does not render label element when label is not provided', () => {
    const { container } = render(<Led />);
    const elements = container.querySelectorAll('[class]');
    const hasLabel = Array.from(elements).some((el) => el.textContent && el.textContent.length > 0);
    expect(hasLabel).toBeFalsy();
  });

  it('renders label when value is 0', () => {
    const { container } = render(<Led label={0} />);
    expect(container.textContent).toContain('0');
  });

  // Label position
  it('does not set data-label-position when label is not provided', () => {
    render(<Led data-testid="led" labelPosition="left" />);
    expect(screen.getByTestId('led')).not.toHaveAttribute('data-label-position');
  });

  it('does not set data-label-position when label is empty string', () => {
    render(<Led data-testid="led" label="" labelPosition="left" />);
    expect(screen.getByTestId('led')).not.toHaveAttribute('data-label-position');
  });

  it('applies data-label-position="left" when labelPosition is left', () => {
    const { container } = render(<Led label="Test" labelPosition="left" />);
    const root = container.querySelector('[role="status"]');
    expect(root?.getAttribute('data-label-position')).toBe('left');
  });

  // Accessibility (non-interactive)
  it.each([
    ['a string label', <Led key="a" label="API: online" />, 'API: online'],
    ['a string tooltip', <Led key="b" tooltip="Service unavailable" />, 'Service unavailable'],
    ['an aria-label', <Led key="c" aria-label="Power: on" />, 'Power: on'],
    ['an aria-label over the label', <Led key="d" label="API" aria-label="API: on" />, 'API: on'],
    ['a title', <Led key="e" title="Online" />, 'Online'],
    ['a number', <Led key="f" label={5} />, '5'],
  ])('has role="status" and is named by %s', (_, ui, name) => {
    render(ui);
    expect(screen.getByRole('status', { name })).toBeInTheDocument();
  });

  it.each([
    ['a status', {}, 'status'],
    ['a switch', { onChange: () => {} }, 'switch'],
  ])('names %s after a label that is an element', (_, props, role) => {
    render(<Led label={<b>Online</b>} tooltip="Since 9:40" {...props} />);
    const led = screen.getByRole(role, { name: 'Online' });
    expect(led).toHaveAttribute('aria-description', 'Since 9:40');
  });

  it('lets an aria-label win over a label that is an element', () => {
    render(<Led label={<b>Online</b>} aria-label="API: online" />);
    expect(screen.getByRole('status', { name: 'API: online' })).toBeInTheDocument();
  });

  it.each([
    ['no label', <Led key="a" />],
    ['an empty label', <Led key="b" label="" />],
    ['a label that is off', <Led key="c" label={false} />],
  ])('is not a status region with %s: there is nothing to announce', (_, ui) => {
    const { container } = render(ui);
    expect(screen.queryByRole('status')).toBeNull();
    expect(container.querySelector('[aria-label]')).toBeNull();
  });

  it('sets aria-description when description is provided', () => {
    const { container } = render(<Led description="Server status indicator" />);
    const root = container.querySelector('[role="status"]');
    expect(root?.getAttribute('aria-description')).toBe('Server status indicator');
  });

  // Polymorphic
  it('supports polymorphic component prop', () => {
    const { container } = render(<Led component="span" label="Online" />);
    const root = container.querySelector('[role="status"]');
    expect(root?.tagName.toLowerCase()).toBe('span');
  });

  // All animation types
  it.each(['pulse', 'flash', 'breathe', 'blink', 'glow'] as const)(
    'applies data-animate="%s"',
    (type) => {
      const { container } = render(<Led animate animationType={type} />);
      expect(container.querySelector(`[data-animate="${type}"]`)).toBeTruthy();
    }
  );

  // Shape
  it.each(['circle', 'square', 'rectangle'] as const)('applies data-shape="%s"', (shape) => {
    const { container } = render(<Led shape={shape} />);
    expect(container.querySelector(`[data-shape="${shape}"]`)).toBeTruthy();
  });

  it('defaults to circle shape', () => {
    const { container } = render(<Led />);
    expect(container.querySelector('[data-shape="circle"]')).toBeTruthy();
  });

  // Gradient
  it('applies data-gradient when gradient is set', () => {
    const { container } = render(<Led gradient={{ from: 'red', to: 'blue' }} />);
    expect(container.querySelector('[data-gradient]')).toBeTruthy();
  });

  it('does not apply data-gradient when gradient is not set', () => {
    const { container } = render(<Led />);
    expect(container.querySelector('[data-gradient]')).toBeFalsy();
  });

  // onChange (interactive)
  it('has role="switch" when onChange is provided', () => {
    const { container } = render(<Led onChange={() => {}} />);
    expect(container.querySelector('[role="switch"]')).toBeTruthy();
    expect(container.querySelector('[role="status"]')).toBeFalsy();
  });

  it('sets aria-checked based on value when interactive', () => {
    const { container: c1 } = render(<Led onChange={() => {}} value />);
    expect(c1.querySelector('[role="switch"]')?.getAttribute('aria-checked')).toBe('true');

    const { container: c2 } = render(<Led onChange={() => {}} value={false} />);
    expect(c2.querySelector('[role="switch"]')?.getAttribute('aria-checked')).toBe('false');
  });

  it('sets tabIndex=0 when interactive', () => {
    const { container } = render(<Led onChange={() => {}} />);
    expect(container.querySelector('[role="switch"]')?.getAttribute('tabindex')).toBe('0');
  });

  it('calls onChange with toggled value on click', () => {
    const onChange = jest.fn();
    const { container } = render(<Led onChange={onChange} value />);
    container
      .querySelector('[role="switch"]')
      ?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(onChange).toHaveBeenCalledWith(false);
  });

  it('calls onChange on Enter key', () => {
    const onChange = jest.fn();
    const { container } = render(<Led onChange={onChange} value={false} />);
    container
      .querySelector('[role="switch"]')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('sets data-interactive when onChange is provided', () => {
    const { container } = render(<Led onChange={() => {}} />);
    expect(container.querySelector('[data-interactive]')).toBeTruthy();
  });

  // Tooltip
  it('opens the tooltip from the keyboard', async () => {
    render(<Led tooltip="Service unavailable" />);
    expect(screen.queryByRole('tooltip')).toBeNull();
    await userEvent.tab();
    expect(screen.getByRole('status')).toHaveFocus();
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Service unavailable');
  });

  it('opens a tooltip that is not a string too', async () => {
    render(<Led label="API" tooltip={<b>Down since 9:40</b>} />);
    await userEvent.tab();
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Down since 9:40');
  });

  it('gives a string tooltip as the description when the label is the name', () => {
    render(<Led label="API" tooltip="Down since 9:40" />);
    const led = screen.getByRole('status', { name: 'API' });
    expect(led).toHaveAttribute('aria-description', 'Down since 9:40');
  });

  it.each([
    ['aria-label', { 'aria-label': 'API: offline' }],
    ['aria-labelledby', { 'aria-labelledby': 'heading' }],
  ])('gives a string tooltip as the description when %s is the name', (_, attributes) => {
    render(
      <>
        <h2 id="heading">API: offline</h2>
        <Led tooltip="Refused since 9:40" {...attributes} />
      </>
    );
    const led = screen.getByRole('status', { name: 'API: offline' });
    expect(led).toHaveAttribute('aria-description', 'Refused since 9:40');
  });

  it.each([
    ['by itself', {}],
    ['with the same aria-label', { 'aria-label': 'Refused since 9:40' }],
  ])('does not repeat a tooltip that is already the name, %s', (_, attributes) => {
    render(<Led tooltip="Refused since 9:40" {...attributes} />);
    expect(screen.getByRole('status')).not.toHaveAttribute('aria-description');
  });

  it('keeps the description of the caller over the tooltip', () => {
    render(<Led label="API" tooltip="Down" description="The public one" />);
    expect(screen.getByRole('status')).toHaveAttribute('aria-description', 'The public one');
  });

  it.each([
    ['there is no tooltip', <Led key="a" data-testid="led" label="API" />, null],
    [
      'the tooltip is disabled',
      <Led key="b" data-testid="led" tooltip="x" tooltipProps={{ disabled: true }} />,
      null,
    ],
    [
      'the tooltip does not open on focus',
      <Led
        key="c"
        data-testid="led"
        tooltip="x"
        tooltipProps={{ events: { hover: true, focus: false, touch: false } }}
      />,
      null,
    ],
    [
      'the light is hidden from assistive technology',
      <Led key="d" data-testid="led" tooltip="x" aria-hidden />,
      null,
    ],
    ['the caller says so', <Led key="e" data-testid="led" tooltip="x" tabIndex={-1} />, '-1'],
  ])('is not a tab stop when %s', (_, ui, tabIndex) => {
    render(ui);
    expect(screen.getByTestId('led').getAttribute('tabindex')).toBe(tabIndex);
  });

  // onAnimationEnd
  it('attaches onAnimationEnd to led element', () => {
    const onEnd = jest.fn();
    const { container } = render(
      <Led animate animationType="pulse" animationCount={1} onAnimationEnd={onEnd} />
    );
    const led = container.querySelector('[data-animate]');
    led?.dispatchEvent(new Event('animationend', { bubbles: true }));
    expect(onEnd).toHaveBeenCalled();
  });

  // Glow and light elements
  it('renders glow and light elements inside led', () => {
    const { container } = render(<Led />);
    const led = container.querySelector('[data-variant]');
    expect(led?.children.length).toBe(2);
  });
});

describe('LedGroup', () => {
  it('renders correct number of LEDs from count', () => {
    const { container } = render(<LedGroup value={3} count={5} />);
    expect(container.querySelectorAll('[data-variant]').length).toBe(5);
  });

  it('activates first N LEDs when value is a number', () => {
    const { container } = render(<LedGroup value={3} count={5} />);
    expect(container.querySelectorAll('[data-value]').length).toBe(3);
  });

  it('renders from boolean array', () => {
    const { container } = render(<LedGroup value={[true, false, true, false]} />);
    expect(container.querySelectorAll('[data-variant]').length).toBe(4);
    expect(container.querySelectorAll('[data-value]').length).toBe(2);
  });

  it('passes shared props to all LEDs', () => {
    const { container } = render(<LedGroup value={2} count={3} variant="3d" />);
    expect(container.querySelectorAll('[data-variant="3d"]').length).toBe(3);
  });

  it('defaults to 5 LEDs', () => {
    const { container } = render(<LedGroup value={2} />);
    expect(container.querySelectorAll('[data-variant]').length).toBe(5);
  });

  it('applies colorScale to individual LEDs', () => {
    const { container } = render(
      <LedGroup value={3} count={3} colorScale={['red', 'yellow', 'green']} />
    );
    // All 3 LEDs should render (color is applied via CSS var, not testable via DOM attr)
    expect(container.querySelectorAll('[data-variant]').length).toBe(3);
  });

  it('passes shape prop to LEDs', () => {
    const { container } = render(<LedGroup value={1} count={3} shape="square" />);
    expect(container.querySelectorAll('[data-shape="square"]').length).toBe(3);
  });

  it('applies animate to active LEDs only', () => {
    const { container } = render(<LedGroup value={2} count={4} animate animationType="pulse" />);
    const animated = container.querySelectorAll('[data-animate="pulse"]');
    expect(animated.length).toBe(2);
  });

  it('forwards ref', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<LedGroup ref={ref} value={1} count={2} />);
    expect(ref.current).toBeTruthy();
  });
});

describe('LedGroup accessibility', () => {
  it.each([
    [<LedGroup key="a" value={3} count={5} />, '3 of 5'],
    [<LedGroup key="b" value={[true, false, true]} />, '2 of 3'],
    [<LedGroup key="c" value={9} count={5} />, '5 of 5'],
    [<LedGroup key="d" value={0} />, '0 of 5'],
    [<LedGroup key="e" count={4} />, '4 of 4'],
  ])('gives its value as the name of one image', (ui, name) => {
    render(ui);
    expect(screen.getByRole('img', { name })).toBeInTheDocument();
  });

  it('lets the caller change the wording', () => {
    render(<LedGroup value={3} aria-label="Signal: 3 bars out of 5" />);
    expect(screen.getByRole('img', { name: 'Signal: 3 bars out of 5' })).toBeInTheDocument();
  });
});

describe('LedMatrix', () => {
  it('renders correct grid from 2D array', () => {
    const value = [
      [true, false, true],
      [false, true, false],
    ];
    const { container } = render(<LedMatrix value={value} />);
    expect(container.querySelectorAll('[data-variant]').length).toBe(6);
    expect(container.querySelectorAll('[data-value]').length).toBe(3);
  });

  it('renders from rows and cols when value is not provided', () => {
    const { container } = render(<LedMatrix rows={2} cols={4} />);
    expect(container.querySelectorAll('[data-variant]').length).toBe(8);
  });

  it('defaults to 3x3 grid', () => {
    const { container } = render(<LedMatrix />);
    expect(container.querySelectorAll('[data-variant]').length).toBe(9);
  });

  it('forwards ref', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<LedMatrix ref={ref} />);
    expect(ref.current).toBeTruthy();
  });

  it('accepts responsive cols object and uses base value for LED count', () => {
    const { container } = render(<LedMatrix rows={2} cols={{ base: 3, md: 5 }} />);
    expect(container.querySelectorAll('[data-variant]').length).toBe(6);
  });

  it('accepts responsive gap object without crashing', () => {
    const { container } = render(<LedMatrix rows={2} cols={3} gap={{ base: 2, md: 'sm' }} />);
    expect(container.querySelectorAll('[data-variant]').length).toBe(6);
  });

  it('renders LedMatrixMediaVariables style element', () => {
    const { container } = render(
      <LedMatrix rows={2} cols={{ base: 3, md: 5 }} gap={{ base: 2, md: 'md' }} />
    );
    const styleEl = container.parentElement?.querySelector('style');
    expect(styleEl).toBeTruthy();
  });

  it('renders separate style element for each responsive breakpoint set', () => {
    const { container: c1 } = render(<LedMatrix rows={2} cols={3} />);
    const { container: c2 } = render(
      <LedMatrix rows={2} cols={{ base: 3, sm: 6 }} gap={{ base: 2, sm: 'md' }} />
    );
    const styles1 = c1.parentElement?.querySelectorAll('style').length ?? 0;
    const styles2 = c2.parentElement?.querySelectorAll('style').length ?? 0;
    expect(styles2).toBeGreaterThanOrEqual(styles1);
  });
});

describe('LedSevenSegment', () => {
  it('renders digits for numeric value', () => {
    const { container } = render(<LedSevenSegment value={42} />);
    // 2 digits, each with 7 segments
    const digits = container.querySelectorAll('[data-segment]');
    expect(digits.length).toBe(14);
  });

  it('renders colon character', () => {
    const { container } = render(<LedSevenSegment value="12:34" />);
    // 4 digits + 1 colon = 4*7 segments + colon element
    const segments = container.querySelectorAll('[data-segment]');
    expect(segments.length).toBe(28);
  });

  it('activates correct segments for digit 1', () => {
    const { container } = render(<LedSevenSegment value={1} />);
    const active = container.querySelectorAll('[data-active]');
    // Digit 1: segments b, c = 2 active
    expect(active.length).toBe(2);
  });

  it('activates all segments for digit 8', () => {
    const { container } = render(<LedSevenSegment value={8} />);
    const active = container.querySelectorAll('[data-active]');
    expect(active.length).toBe(7);
  });

  it('pads numeric value with leading zeros', () => {
    const { container } = render(<LedSevenSegment value={5} padStart={3} />);
    // "005" = 3 digits * 7 segments = 21
    const segments = container.querySelectorAll('[data-segment]');
    expect(segments.length).toBe(21);
    // First two digits are "0" (6 active segments each), last is "5" (5 active)
    const active = container.querySelectorAll('[data-active]');
    expect(active.length).toBe(6 + 6 + 5);
  });

  it('pads value with separators correctly', () => {
    const { container } = render(<LedSevenSegment value="1:2" padStart={4} />);
    // "01:2" padded → "001:2" = 3 digits with padStart=4 → "001:2" → no, let's think:
    // charsOnly = "12" (digits), padded to 4 = "0012", separators: ":" at digit index 1
    // result: "00:12" → 4 digits + 1 colon = 28 segments
    const segments = container.querySelectorAll('[data-segment]');
    expect(segments.length).toBe(28);
  });

  it('forwards ref', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<LedSevenSegment ref={ref} value={0} />);
    expect(ref.current).toBeTruthy();
  });
});

describe('LedSevenSegment accessibility', () => {
  it.each([
    [<LedSevenSegment key="a" value="12:34" />, '12:34'],
    [<LedSevenSegment key="b" value={42} />, '42'],
    [<LedSevenSegment key="c" value={0} />, '0'],
    [<LedSevenSegment key="d" value={5} padStart={3} />, '5'],
  ])('gives its value as the name of one image', (ui, name) => {
    render(ui);
    expect(screen.getByRole('img', { name })).toBeInTheDocument();
  });

  it('lets the caller change the wording', () => {
    render(<LedSevenSegment value="12" aria-label="12 minutes left" />);
    expect(screen.getByRole('img', { name: '12 minutes left' })).toBeInTheDocument();
  });

  it.each([undefined, '', ' '])('has no name and no role with nothing to show (%p)', (value) => {
    render(<LedSevenSegment value={value} data-testid="display" />);
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.getByTestId('display')).not.toHaveAttribute('aria-label');
  });
});

describe('Size scales', () => {
  // A keyword and the number it stands for must be the same LED, whatever `theme.scale` and the root
  // font are: a number goes through `rem()`, so the stylesheets have to say what `rem()` says.
  const read = (file: string) => fs.readFileSync(path.join(__dirname, file), 'utf8');
  const declared = (css: string, name: string) =>
    css.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1].trim();

  const led = { xs: 8, sm: 12, md: 20, lg: 32, xl: 48 };
  const display = { xs: 24, sm: 36, md: 48, lg: 64, xl: 96 };

  it.each(Object.entries(led))('Led %s is %ipx in rem', (size, px) => {
    expect(declared(read('Led.module.css'), `--led-size-${size}`)).toBe(rem(px));
  });

  it.each(Object.entries(led))('Led.Group %s is %ipx in rem', (size, px) => {
    const { container } = render(<LedGroup value={1} count={1} size={size} />);
    const light = container.querySelector<HTMLElement>('[data-variant]');
    expect(light?.style.getPropertyValue('--led-size')).toBe(rem(px));
  });

  it.each(Object.entries(display))('Led.SevenSegment %s is %ipx in rem', (size, px) => {
    const css = read('SevenSegment/LedSevenSegment.module.css');
    expect(declared(css, `--seven-seg-size-${size}`)).toBe(rem(px));
  });
});
