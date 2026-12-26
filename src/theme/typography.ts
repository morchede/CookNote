export type TextVariant = 'title' | 'subtitle' | 'body' | 'label' | 'caption';

export type TextStyleSpec = {
  fontSize: number;
  lineHeight: number;
  fontWeight: '400' | '600' | '700';
};

export const typography: Record<TextVariant, TextStyleSpec> = {
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700' },
  subtitle: { fontSize: 20, lineHeight: 26, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 22, fontWeight: '400' },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '400' },
};
