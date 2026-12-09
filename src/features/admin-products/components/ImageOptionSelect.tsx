'use client';

import { useTranslations } from 'next-intl';

import { FormAlert } from '@/components/ui/form-alert';
import { NativeSelect } from '@/components/ui/native-select';
import { errorMessageKey } from '@/lib/api/error-messages';

import { useUpdateImageOption } from '../hooks/useImageMutations';
import type { AdminProductImage } from '../media.api';
import type { AdminProduct } from '../products.api';

type ImageOptionSelectProps = {
  productId: string;
  image: AdminProductImage;
  position: number;
  options: AdminProduct['options'];
};

// A value as one select value: option key and value key, which never hold a newline.
const SEPARATOR = '\n';
const encode = ({ key, value }: { key: string; value: string }) => `${key}${SEPARATOR}${value}`;

function decode(text: string): AdminProductImage['option'] {
  const [key, value] = text.split(SEPARATOR);
  return key && value ? { key, value } : null;
}

/**
 * Which option value the image shows, e.g. the dark roast's bag: the store's gallery moves to it
 * when a buyer picks that value. Saved as soon as it is chosen.
 */
export function ImageOptionSelect({ productId, image, position, options }: ImageOptionSelectProps) {
  const t = useTranslations('admin.products.images');
  const messages = useTranslations();
  const save = useUpdateImageOption(productId);
  const id = `image-${image.id}-option`;

  return (
    <div className="flex flex-col gap-1 text-sm">
      {save.error ? <FormAlert>{messages(errorMessageKey(save.error))}</FormAlert> : null}
      <label htmlFor={id} className="font-medium">
        {t('option', { position })}
      </label>
      <NativeSelect
        id={id}
        aria-describedby={`${id}-hint`}
        value={image.option ? encode(image.option) : ''}
        disabled={save.isPending}
        onChange={(event) => save.mutate({ imageId: image.id, option: decode(event.target.value) })}
      >
        <option value="">{t('anyOption')}</option>
        {options.map((option) => (
          <optgroup key={option.key} label={option.name.id}>
            {option.values.map((value) => (
              <option key={value.key} value={encode({ key: option.key, value: value.key })}>
                {value.label.id}
              </option>
            ))}
          </optgroup>
        ))}
      </NativeSelect>
      <p id={`${id}-hint`} className="text-xs text-muted-foreground">
        {t('optionHint')}
      </p>
    </div>
  );
}
