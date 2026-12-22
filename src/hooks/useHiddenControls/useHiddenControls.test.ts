import { act, renderHook } from '@testing-library/react-native';
import { useViewStore } from '@/application/providers/ViewStoreProvider';
import { RESTORE_HINT_DURATION_MS, useHiddenControls } from './useHiddenControls';

jest.mock('@/application/providers/ViewStoreProvider', () => ({
  useViewStore: jest.fn(),
}));

const mockUseViewStore = jest.mocked(useViewStore);
const mockSetControlsHidden = jest.fn();

const storeWith = (controlsHidden: boolean) =>
  mockUseViewStore.mockReturnValue({
    flipped: { front: false, back: false },
    toggleFlipped: jest.fn(),
    controlsHidden,
    setControlsHidden: mockSetControlsHidden,
  });

const setup = (ready = true) =>
  renderHook((props: { ready: boolean }) => useHiddenControls(props.ready), {
    initialProps: { ready },
  });

const advance = (ms: number) => {
  act(() => {
    jest.advanceTimersByTime(ms);
  });
};

describe('useHiddenControls', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    storeWith(false);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('shows the buttons, and no message, to someone who never hid them', () => {
    const { result } = setup();

    expect(result.current.hidden).toBe(false);
    expect(result.current.hintVisible).toBe(false);
  });

  it('asks the store to hide and to show', () => {
    const { result } = setup();

    act(() => {
      result.current.hide();
    });
    act(() => {
      result.current.show();
    });

    expect(mockSetControlsHidden.mock.calls).toEqual([[true], [false]]);
  });

  it('says how to get hidden buttons back for five seconds', () => {
    storeWith(true);
    const { result } = setup();
    expect(RESTORE_HINT_DURATION_MS).toBe(5000);
    expect(result.current.hidden).toBe(true);
    expect(result.current.hintVisible).toBe(true);

    advance(4999);
    expect(result.current.hintVisible).toBe(true);

    advance(1);
    expect(result.current.hintVisible).toBe(false);
  });

  it('waits for the camera before showing the message', () => {
    storeWith(true);
    const { result, rerender } = setup(false);
    advance(RESTORE_HINT_DURATION_MS);
    expect(result.current.hintVisible).toBe(false);

    rerender({ ready: true });

    expect(result.current.hintVisible).toBe(true);
  });

  it('gives the message its full time if the camera went away meanwhile', () => {
    storeWith(true);
    const { result, rerender } = setup();
    advance(3000);

    rerender({ ready: false });
    rerender({ ready: true });

    // The first timer would have fired here had it not been cancelled.
    advance(4999);
    expect(result.current.hintVisible).toBe(true);
    advance(1);
    expect(result.current.hintVisible).toBe(false);
  });

  /** Hides or shows through the hook, then lets the store catch up. */
  const press = ({ result, rerender }: ReturnType<typeof setup>, action: 'hide' | 'show') => {
    act(() => {
      result.current[action]();
    });
    storeWith(action === 'hide');
    rerender({ ready: true });
  };

  it('says it the first time the buttons are hidden', () => {
    const utils = setup();

    press(utils, 'hide');

    expect(utils.result.current.hintVisible).toBe(true);
  });

  it('does not say it again when the buttons are hidden a second time', () => {
    const utils = setup();
    press(utils, 'hide');
    advance(RESTORE_HINT_DURATION_MS);
    press(utils, 'show');

    press(utils, 'hide');

    expect(utils.result.current.hidden).toBe(true);
    expect(utils.result.current.hintVisible).toBe(false);
  });

  it('counts a message cut short by bringing the buttons back as said', () => {
    const utils = setup();
    press(utils, 'hide');
    advance(1000);
    press(utils, 'show');

    press(utils, 'hide');

    expect(utils.result.current.hintVisible).toBe(false);
  });

  it('does not say it again after saying it at launch', () => {
    storeWith(true);
    const utils = setup();
    press(utils, 'show');

    press(utils, 'hide');

    expect(utils.result.current.hintVisible).toBe(false);
  });
});
