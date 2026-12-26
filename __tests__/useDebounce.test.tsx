import { Text } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { useDebounce } from '@/hooks/useDebounce';

function Probe({ value }: { value: string }) {
  return <Text>{useDebounce(value, 400)}</Text>;
}

const shown = (tree: ReactTestRenderer) => String(tree.root.findByType(Text).props.children);

describe('useDebounce', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('ne change qu’après le délai sans nouvelle saisie', () => {
    let tree!: ReactTestRenderer;
    act(() => {
      tree = create(<Probe value="a" />);
    });
    expect(shown(tree)).toBe('a');

    act(() => tree.update(<Probe value="ab" />));
    act(() => {
      jest.advanceTimersByTime(399);
    });
    expect(shown(tree)).toBe('a');
    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(shown(tree)).toBe('ab');
  });

  it('chaque frappe repart de zéro : seule la dernière valeur est retenue', () => {
    let tree!: ReactTestRenderer;
    act(() => {
      tree = create(<Probe value="" />);
    });
    for (const typed of ['t', 'th', 'tho']) {
      act(() => tree.update(<Probe value={typed} />));
      act(() => {
        jest.advanceTimersByTime(300);
      });
      expect(shown(tree)).toBe('');
    }
    act(() => {
      jest.advanceTimersByTime(100);
    });
    expect(shown(tree)).toBe('tho');
  });

  it('nettoie son minuteur au démontage', () => {
    let tree!: ReactTestRenderer;
    act(() => {
      tree = create(<Probe value="x" />);
    });
    act(() => tree.update(<Probe value="y" />));
    act(() => {
      tree.unmount();
    });
    expect(jest.getTimerCount()).toBe(0);
  });
});
