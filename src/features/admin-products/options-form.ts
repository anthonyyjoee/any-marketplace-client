import { z } from 'zod';

import { requiredText } from '@/features/admin-shell';

import { OPTION_NAME_MAX_LENGTH } from './admin-products.constants';
import { newOptionKey } from './option-keys';
import type { AdminProduct } from './products.api';

const label = requiredText(OPTION_NAME_MAX_LENGTH);
const localizedLabel = z.object({ id: label, en: label });

/** Options and their values. Keys are empty for ones added in the form; saving names them. */
export const optionsFormSchema = z.object({
  options: z.array(
    z.object({
      key: z.string(),
      name: localizedLabel,
      values: z
        .array(z.object({ key: z.string(), label: localizedLabel }))
        .superRefine((values, context) => {
          // Two values with the same name would look like one in the store.
          const seen = new Set<string>();
          values.forEach((value, index) => {
            const name = value.label.id.toLocaleLowerCase('id');
            if (seen.has(name)) {
              context.addIssue({
                code: 'custom',
                message: 'duplicate',
                path: [index, 'label', 'id'],
              });
            }
            seen.add(name);
          });
        }),
      // Kept as it is here; false makes the values share one stock.
      splitsStock: z.boolean().default(true),
    }),
  ),
});

export type OptionsFormValues = z.input<typeof optionsFormSchema>;
type OptionsFormOutput = z.output<typeof optionsFormSchema>;
export type OptionsBody = AdminProduct['options'];

export const emptyValue = () => ({ key: '', label: { id: '', en: '' } });
export const emptyOption = () => ({
  key: '',
  name: { id: '', en: '' },
  values: [emptyValue()],
  splitsStock: true,
});

export function toOptionsFormValues(product: AdminProduct): OptionsFormValues {
  return {
    options: product.options.map((option) => ({
      key: option.key,
      name: { ...option.name },
      values: option.values.map((value) => ({ key: value.key, label: { ...value.label } })),
      splitsStock: option.splitsStock,
    })),
  };
}

/** How many variants the options make: one per combination of values. */
export function combinationCount(options: readonly { values: readonly unknown[] }[]): number {
  return options.reduce((count, option) => count * option.values.length, 1);
}

/** The body of `PUT …/options`, naming new options and values after their Indonesian labels. */
export function toOptionsBody({ options }: OptionsFormOutput): OptionsBody {
  const optionKeys = new Set(options.map(({ key }) => key).filter(Boolean));
  return options.map((option) => {
    const key = option.key || newOptionKey(option.name.id, optionKeys, 'option');
    optionKeys.add(key);
    const valueKeys = new Set(option.values.map((value) => value.key).filter(Boolean));
    const values = option.values.map((value) => {
      const valueKey = value.key || newOptionKey(value.label.id, valueKeys, 'value');
      valueKeys.add(valueKey);
      return { key: valueKey, label: value.label };
    });
    return { key, name: option.name, values, splitsStock: option.splitsStock };
  });
}
