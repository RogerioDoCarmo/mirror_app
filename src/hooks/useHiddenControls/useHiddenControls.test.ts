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

  it('says it again each time the buttons are hidden', () => {
    storeWith(true);
    const { result } = setup();
    advance(RESTORE_HINT_DURATION_MS);
    expect(result.current.hintVisible).toBe(false);

    act(() => {
      result.current.hide();
    });

    expect(result.current.hintVisible).toBe(true);
  });

  it('gives the message its full time again after the buttons were briefly shown', () => {
    storeWith(true);
    const { result, rerender } = setup();
    advance(3000);

    // Shown again with the message still up, then hidden once more.
    storeWith(false);
    rerender({ ready: true });
    act(() => {
      result.current.hide();
    });
    storeWith(true);
    rerender({ ready: true });

    // The first timer would have fired here had it not been cancelled.
    advance(4999);
    expect(result.current.hintVisible).toBe(true);
    advance(1);
    expect(result.current.hintVisible).toBe(false);
  });
});
